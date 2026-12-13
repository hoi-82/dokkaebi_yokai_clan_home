package com.yokai.clan.bus;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.common.Roles;
import com.yokai.clan.files.FileService;
import com.yokai.clan.point.PointService;

/**
 * 레이드 버스. 상태는 저장값(DONE/CANCELLED)과 출발 시각으로 계산한다.
 * 모집 중 / 만석 → 출발 후 인증 대기 → 보상 이미지 업로드 시 완료
 */
@RestController
public class BusController {
    public static final int RIDE_COST = 10;
    public static final int DRIVER_REWARD = 1;

    private final JdbcClient db;
    private final CurrentUser current;
    private final PointService points;
    private final FileService files;

    public BusController(JdbcClient db, CurrentUser current, PointService points, FileService files) {
        this.db = db;
        this.current = current;
        this.points = points;
        this.files = files;
    }

    record Bus(long id, String raid, Instant departAt, int seats, String memo, String status, Long rewardFileId, Long createdBy) {}

    private static Bus mapBus(java.sql.ResultSet rs, int i) throws java.sql.SQLException {
        long rf = rs.getLong("reward_file_id");
        Long reward = rs.wasNull() ? null : rf;
        long cb = rs.getLong("created_by");
        Long created = rs.wasNull() ? null : cb;
        return new Bus(rs.getLong("id"), rs.getString("title"), Fmt.instant(rs.getObject("depart_at", OffsetDateTime.class)),
                rs.getInt("seats"), rs.getString("memo"), rs.getString("status"), reward, created);
    }

    private Optional<Bus> find(long id) {
        return db.sql("SELECT * FROM bus WHERE id = ?").param(id).query(BusController::mapBus).optional();
    }

    private static final String NAME = "COALESCE(c.nickname, a.nickname, a.discord_name)";

    private List<Map<String, Object>> drivers(long busId) {
        return db.sql("SELECT a.id, " + NAME + " AS name FROM bus_driver d JOIN account a ON a.id = d.account_id " +
                        "LEFT JOIN game_character c ON c.id = a.character_id WHERE d.bus_id = ? ORDER BY a.id")
                .param(busId).query((rs, i) -> Map.<String, Object>of("id", rs.getLong("id"), "name", rs.getString("name"))).list();
    }

    private List<Map<String, Object>> riders(long busId, boolean withProof) {
        return db.sql("SELECT r.id AS ride_id, a.id, " + NAME + " AS name, r.proof_file_id FROM bus_ride r JOIN account a ON a.id = r.account_id " +
                        "LEFT JOIN game_character c ON c.id = a.character_id WHERE r.bus_id = ? AND r.cancelled_at IS NULL ORDER BY r.created_at")
                .param(busId).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("name", rs.getString("name"));
                    long pf = rs.getLong("proof_file_id");
                    if (withProof && !rs.wasNull()) m.put("proof", "/api/files/" + pf);
                    return m;
                }).list();
    }

    private Map<String, Object> view(Bus b, Account me) {
        List<Map<String, Object>> drv = drivers(b.id());
        boolean amDriver = me != null && drv.stream().anyMatch(d -> ((Long) d.get("id")) == me.id());
        boolean seeProof = me != null && (me.admin() || amDriver);
        List<Map<String, Object>> rid = riders(b.id(), seeProof);
        boolean mine = me != null && rid.stream().anyMatch(r -> ((Long) r.get("id")) == me.id());
        Instant now = Instant.now();
        String status;
        if ("CANCELLED".equals(b.status())) status = "CANCELLED";
        else if ("DONE".equals(b.status())) status = "DONE";
        else if (now.isBefore(b.departAt())) status = rid.size() >= b.seats() ? "FULL" : "OPEN";
        else status = "AWAITING";
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", b.id());
        m.put("raid", b.raid());
        m.put("departAt", b.departAt());
        m.put("seats", b.seats());
        m.put("taken", rid.size());
        m.put("memo", b.memo());
        m.put("status", status);
        m.put("drivers", drv);
        m.put("riders", rid);
        m.put("mine", mine);
        m.put("amDriver", amDriver);
        m.put("canComplete", me != null && "AWAITING".equals(status) && (me.admin() || (amDriver && me.canBus())));
        m.put("canCancel", me != null && ("OPEN".equals(status) || "FULL".equals(status))
                && (me.admin() || (b.createdBy() != null && b.createdBy() == me.id())));
        if (b.rewardFileId() != null && seeProof) m.put("reward", "/api/files/" + b.rewardFileId());
        return m;
    }

    /** 운행표: 다가오는 버스와 최근 14일 운행 */
    @GetMapping("/api/buses")
    public List<Map<String, Object>> list() {
        Account me = current.get().orElse(null);
        Instant from = Instant.now().minus(14, ChronoUnit.DAYS);
        List<Bus> buses = db.sql("""
                SELECT * FROM bus WHERE (status IS NULL OR status <> 'CANCELLED') AND depart_at >= ?
                ORDER BY CASE WHEN status IS NULL AND depart_at >= now() THEN 0 WHEN status IS NULL THEN 1 ELSE 2 END,
                         CASE WHEN depart_at >= now() THEN depart_at END ASC, depart_at DESC
                """).param(Fmt.ts(from)).query(BusController::mapBus).list();
        List<Map<String, Object>> out = new ArrayList<>();
        for (Bus b : buses) out.add(view(b, me));
        return out;
    }

    /** 개설 화면에서 고를 수 있는 기사 (기사 · 부문주 · 문주 · 관리자) */
    @GetMapping("/api/buses/driver-options")
    public List<Map<String, Object>> driverOptions() {
        current.requireBus();
        return db.sql("SELECT a.id, " + NAME + " AS name, a.role, c.game_rank FROM account a LEFT JOIN game_character c ON c.id = a.character_id " +
                        "WHERE a.status = 'ACTIVE' AND a.role IN ('SUPER','MASTER','VICE_MASTER','DRIVER') ORDER BY a.role, name")
                .query((rs, i) -> Map.<String, Object>of("id", rs.getLong("id"), "name", rs.getString("name"),
                        "roleLabel", Roles.publicLabel(rs.getString("role"), rs.getString("game_rank")))).list();
    }

    @GetMapping("/api/buses/raids")
    public List<String> raidNames() {
        return db.sql("SELECT title FROM bus GROUP BY title ORDER BY max(created_at) DESC LIMIT 20").query(String.class).list();
    }

    public record Create(@NotBlank @Size(max = 100) String raid, @NotNull Instant departAt,
                         @NotNull @Min(1) @Max(30) Integer seats, @Size(max = 500) String memo,
                         @NotEmpty @Size(max = 3) List<Long> driverIds) {}

    @PostMapping("/api/buses")
    @Transactional
    public Map<String, Object> create(@Valid @RequestBody Create req) {
        Account me = current.requireBus();
        if (!req.departAt().isAfter(Instant.now())) throw ApiException.bad("출발 시간은 지금 이후여야 합니다.");
        var ids = new LinkedHashSet<>(req.driverIds());
        for (Long d : ids) {
            String role = db.sql("SELECT role FROM account WHERE id = ? AND status = 'ACTIVE'").param(d).query(String.class).optional()
                    .orElseThrow(() -> ApiException.bad("기사를 찾을 수 없습니다."));
            if (!Roles.canBus(role)) throw ApiException.bad("기사 권한이 없는 문파원은 기사로 지정할 수 없습니다.");
        }
        long id = db.sql("INSERT INTO bus (title, depart_at, seats, memo, created_by) VALUES (?, ?, ?, ?, ?) RETURNING id")
                .params(req.raid().trim(), Fmt.ts(req.departAt()), req.seats(), req.memo() == null || req.memo().isBlank() ? null : req.memo().trim(), me.id())
                .query(Long.class).single();
        for (Long d : ids) db.sql("INSERT INTO bus_driver (bus_id, account_id) VALUES (?, ?)").params(id, d).update();
        return view(find(id).orElseThrow(), me);
    }

    /** 탑승 신청: 남은 횟수 인증 이미지 필수, 10P 차감 */
    @PostMapping("/api/buses/{id}/ride")
    @Transactional
    public Map<String, Object> ride(@PathVariable long id, @RequestPart("file") MultipartFile file) {
        Account me = current.requireActive();
        // 같은 버스에 동시에 들어오는 신청을 줄 세운다
        Bus b = db.sql("SELECT * FROM bus WHERE id = ? FOR UPDATE").param(id).query(BusController::mapBus).optional()
                .orElseThrow(() -> ApiException.notFound("버스를 찾을 수 없습니다."));
        if (b.status() != null || !Instant.now().isBefore(b.departAt())) throw ApiException.bad("모집이 끝난 버스입니다.");
        if (db.sql("SELECT count(*) FROM bus_driver WHERE bus_id = ? AND account_id = ?").params(id, me.id()).query(Long.class).single() > 0)
            throw ApiException.bad("기사는 자기 버스에 탈 수 없습니다.");
        if (db.sql("SELECT count(*) FROM bus_ride WHERE bus_id = ? AND account_id = ? AND cancelled_at IS NULL").params(id, me.id()).query(Long.class).single() > 0)
            throw ApiException.conflict("이미 탑승 신청한 버스입니다.");
        long taken = db.sql("SELECT count(*) FROM bus_ride WHERE bus_id = ? AND cancelled_at IS NULL").param(id).query(Long.class).single();
        if (taken >= b.seats()) throw ApiException.bad("만석입니다.");
        if (me.points().compareTo(java.math.BigDecimal.valueOf(RIDE_COST)) < 0) throw ApiException.bad("포인트가 부족합니다. (10P 필요)");
        var f = files.storeImage(file, FileService.PROOF, me.id(), id);
        db.sql("INSERT INTO bus_ride (bus_id, account_id, proof_file_id) VALUES (?, ?, ?)").params(id, me.id(), f.id()).update();
        points.add(me.id(), -RIDE_COST, PointService.BUS_RIDE, "버스 탑승 " + b.raid(), id, null, false);
        return view(b, current.require());
    }

    /** 탑승 취소: 출발 전까지, 10P 돌려줌 */
    @DeleteMapping("/api/buses/{id}/ride")
    @Transactional
    public Map<String, Object> cancelRide(@PathVariable long id) {
        Account me = current.requireActive();
        Bus b = find(id).orElseThrow(() -> ApiException.notFound("버스를 찾을 수 없습니다."));
        if (b.status() != null || !Instant.now().isBefore(b.departAt())) throw ApiException.bad("출발한 버스는 취소할 수 없습니다.");
        Long fileId = db.sql("UPDATE bus_ride SET cancelled_at = now() WHERE bus_id = ? AND account_id = ? AND cancelled_at IS NULL RETURNING proof_file_id")
                .params(id, me.id()).query(Long.class).optional().orElseThrow(() -> ApiException.bad("탑승 신청한 버스가 아닙니다."));
        points.add(me.id(), RIDE_COST, PointService.BUS_REFUND, "버스 탑승 취소 " + b.raid(), id, null, false);
        if (fileId != null) files.delete(fileId);
        return view(b, current.require());
    }

    /** 운행 완료: 보상 이미지 필수, 기사마다 +1P */
    @PostMapping("/api/buses/{id}/complete")
    @Transactional
    public Map<String, Object> complete(@PathVariable long id, @RequestPart("file") MultipartFile file) {
        Account me = current.requireBus();
        Bus b = db.sql("SELECT * FROM bus WHERE id = ? FOR UPDATE").param(id).query(BusController::mapBus).optional()
                .orElseThrow(() -> ApiException.notFound("버스를 찾을 수 없습니다."));
        if (b.status() != null) throw ApiException.bad("이미 처리된 버스입니다.");
        if (Instant.now().isBefore(b.departAt())) throw ApiException.bad("출발 시간 이후에 완료할 수 있습니다.");
        List<Map<String, Object>> drv = drivers(id);
        boolean amDriver = drv.stream().anyMatch(d -> ((Long) d.get("id")) == me.id());
        if (!me.admin() && !amDriver) throw ApiException.forbidden("이 버스의 기사 또는 운영진만 완료할 수 있습니다.");
        var f = files.storeImage(file, FileService.REWARD, me.id(), id);
        db.sql("UPDATE bus SET status = 'DONE', reward_file_id = ?, completed_at = now() WHERE id = ?").params(f.id(), id).update();
        for (var d : drv) {
            points.add((Long) d.get("id"), DRIVER_REWARD, PointService.BUS_DRIVE, "버스 운행 완료 " + b.raid(), id, null, false);
        }
        return view(find(id).orElseThrow(), current.require());
    }

    /** 버스 취소(출발 전): 탑승객에게 10P 돌려줌 */
    @DeleteMapping("/api/buses/{id}")
    @Transactional
    public Map<String, Object> cancelBus(@PathVariable long id) {
        Account me = current.requireBus();
        Bus b = find(id).orElseThrow(() -> ApiException.notFound("버스를 찾을 수 없습니다."));
        if (!me.admin() && (b.createdBy() == null || b.createdBy() != me.id())) throw ApiException.forbidden("개설한 기사 또는 운영진만 취소할 수 있습니다.");
        if (b.status() != null || !Instant.now().isBefore(b.departAt())) throw ApiException.bad("출발한 버스는 취소할 수 없습니다.");
        var rides = db.sql("UPDATE bus_ride SET cancelled_at = now() WHERE bus_id = ? AND cancelled_at IS NULL RETURNING account_id, proof_file_id")
                .param(id).query((rs, i) -> new long[]{rs.getLong(1), rs.getLong(2)}).list();
        for (long[] r : rides) {
            points.add(r[0], RIDE_COST, PointService.BUS_REFUND, "버스 취소 환불 " + b.raid(), id, me.id(), false);
            if (r[1] > 0) files.delete(r[1]);
        }
        db.sql("UPDATE bus SET status = 'CANCELLED' WHERE id = ?").param(id).update();
        return Map.of("ok", true);
    }
}
