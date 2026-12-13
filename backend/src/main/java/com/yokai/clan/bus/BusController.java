package com.yokai.clan.bus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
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
 * 레이드 버스.
 * 1) 문파원이 남은 횟수 인증과 함께 탑승 신청 → 신청 목록(WAITING)
 * 2) 기사가 같은 레이드 신청에서 최대 3명을 뽑고 기사(1~3명)를 정해 출발 → 운행 중(bus.status NULL)
 * 3) 기사가 보상 화면을 올리고 실제로 탄 사람을 골라 정산 → 탑승 −10P, 기사 +1P. 안 탄 사람은 신청 목록으로 돌아감
 * 출발 취소: 뽑힌 신청이 그대로 신청 목록으로 돌아감(포인트 변화 없음)
 */
@RestController
public class BusController {
    public static final int RIDE_COST = 10;
    public static final int DRIVER_REWARD = 1;
    public static final int PARTY = 4;
    public static final int MIN_LEFT = 7;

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

    private static final String NAME = "COALESCE(c.nickname, a.nickname, a.discord_name)";

    record Bus(long id, String raid, Instant departAt, String memo, String status, Long rewardFileId, Instant completedAt) {}

    private static Bus mapBus(java.sql.ResultSet rs, int i) throws java.sql.SQLException {
        long rf = rs.getLong("reward_file_id");
        Long reward = rs.wasNull() ? null : rf;
        OffsetDateTime done = rs.getObject("completed_at", OffsetDateTime.class);
        return new Bus(rs.getLong("id"), rs.getString("title"), Fmt.instant(rs.getObject("depart_at", OffsetDateTime.class)),
                rs.getString("memo"), rs.getString("status"), reward, done == null ? null : Fmt.instant(done));
    }

    private Bus lockBus(long id) {
        return db.sql("SELECT * FROM bus WHERE id = ? FOR UPDATE").param(id).query(BusController::mapBus).optional()
                .orElseThrow(() -> ApiException.notFound("버스를 찾을 수 없습니다."));
    }

    private List<Map<String, Object>> drivers(long busId) {
        return db.sql("SELECT a.id, " + NAME + " AS name FROM bus_driver d JOIN account a ON a.id = d.account_id " +
                        "LEFT JOIN game_character c ON c.id = a.character_id WHERE d.bus_id = ? ORDER BY a.id")
                .param(busId).query((rs, i) -> Map.<String, Object>of("id", rs.getLong("id"), "name", rs.getString("name"))).list();
    }

    record Ride(long id, long accountId, String name, Long requestId, boolean prepaid, boolean absent, Long proofFileId) {}

    private List<Ride> rides(long busId) {
        return db.sql("SELECT r.id, r.account_id, " + NAME + " AS name, r.request_id, r.prepaid, r.absent, r.proof_file_id " +
                        "FROM bus_ride r JOIN account a ON a.id = r.account_id LEFT JOIN game_character c ON c.id = a.character_id " +
                        "WHERE r.bus_id = ? AND r.cancelled_at IS NULL ORDER BY r.created_at, r.id")
                .param(busId).query((rs, i) -> {
                    long req = rs.getLong("request_id");
                    Long reqId = rs.wasNull() ? null : req;
                    long pf = rs.getLong("proof_file_id");
                    Long proof = rs.wasNull() ? null : pf;
                    return new Ride(rs.getLong("id"), rs.getLong("account_id"), rs.getString("name"), reqId,
                            rs.getBoolean("prepaid"), rs.getBoolean("absent"), proof);
                }).list();
    }

    private static boolean isDriver(List<Map<String, Object>> drv, Account me) {
        return me != null && drv.stream().anyMatch(d -> ((Long) d.get("id")) == me.id());
    }

    private static String leftText(Integer left) {
        if (left == null) return "기타";
        return left >= 10 ? "10회 이상" : left + "회";
    }

    // ── 조회 ──

    @GetMapping("/api/buses")
    public Map<String, Object> board() {
        Account me = current.get().orElse(null);
        boolean canBus = me != null && me.canBus();

        List<Map<String, Object>> queue = db.sql("""
                SELECT q.id, q.account_id, q.raid, q.left_count, q.reason, q.available, q.proof_file_id, q.created_at,
                       COALESCE(c.nickname, a.nickname, a.discord_name) AS name, COALESCE(c.power, a.declared_power, 0) AS power
                FROM bus_request q JOIN account a ON a.id = q.account_id LEFT JOIN game_character c ON c.id = a.character_id
                WHERE q.status = 'WAITING' ORDER BY q.created_at, q.id
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    long acc = rs.getLong("account_id");
                    Integer left = (Integer) rs.getObject("left_count");
                    m.put("id", rs.getLong("id"));
                    m.put("accountId", acc);
                    m.put("name", rs.getString("name"));
                    m.put("raid", rs.getString("raid"));
                    m.put("power", rs.getLong("power"));
                    m.put("left", left);
                    m.put("leftText", leftText(left));
                    m.put("reason", rs.getString("reason"));
                    m.put("available", rs.getString("available"));
                    m.put("at", Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
                    m.put("mine", me != null && me.id() == acc);
                    long pf = rs.getLong("proof_file_id");
                    if (!rs.wasNull() && (canBus || (me != null && me.id() == acc))) m.put("proof", "/api/files/" + pf);
                    return m;
                }).list();

        List<Map<String, Object>> runs = new ArrayList<>();
        for (Bus b : db.sql("SELECT * FROM bus WHERE status IS NULL ORDER BY depart_at DESC, id DESC").query(BusController::mapBus).list()) {
            List<Map<String, Object>> drv = drivers(b.id());
            boolean mayAct = me != null && (me.admin() || (me.canBus() && isDriver(drv, me)));
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", b.id());
            m.put("raid", b.raid());
            m.put("departAt", b.departAt());
            m.put("memo", b.memo());
            m.put("drivers", drv);
            m.put("riders", rides(b.id()).stream().map(r -> Map.<String, Object>of("id", r.accountId(), "name", r.name())).toList());
            m.put("canSettle", mayAct);
            runs.add(m);
        }

        List<Map<String, Object>> done = new ArrayList<>();
        Instant from = Instant.now().minus(14, ChronoUnit.DAYS);
        for (Bus b : db.sql("SELECT * FROM bus WHERE status = 'DONE' AND completed_at >= ? ORDER BY completed_at DESC LIMIT 10")
                .param(Fmt.ts(from)).query(BusController::mapBus).list()) {
            List<Ride> rs = rides(b.id());
            long noShow = rs.stream().filter(Ride::absent).count();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", b.id());
            m.put("raid", b.raid());
            m.put("departAt", b.departAt());
            m.put("completedAt", b.completedAt());
            m.put("drivers", drivers(b.id()));
            m.put("rode", rs.size() - noShow);
            m.put("noShow", noShow);
            if (b.rewardFileId() != null && canBus) m.put("reward", "/api/files/" + b.rewardFileId());
            done.add(m);
        }

        Map<String, Object> mine = new LinkedHashMap<>();
        if (me != null) {
            queue.stream().filter(q -> Boolean.TRUE.equals(q.get("mine"))).findFirst().ifPresent(q -> {
                mine.put("request", q);
                long order = queue.stream().filter(x -> x.get("raid").equals(q.get("raid"))).takeWhile(x -> x != q).count() + 1;
                mine.put("order", order);
            });
            for (Map<String, Object> r : runs) {
                @SuppressWarnings("unchecked")
                var riders = (List<Map<String, Object>>) r.get("riders");
                if (riders.stream().anyMatch(x -> ((Long) x.get("id")) == me.id())) { mine.put("riding", r); break; }
            }
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("party", PARTY);
        out.put("seats", PARTY - 1);
        out.put("cost", RIDE_COST);
        out.put("queue", queue);
        out.put("runs", runs);
        out.put("done", done);
        out.put("mine", mine);
        return out;
    }

    /** 출발 화면에서 고를 수 있는 기사 (기사 · 부문주 · 문주 · 관리자) */
    @GetMapping("/api/buses/driver-options")
    public List<Map<String, Object>> driverOptions() {
        current.requireBus();
        return db.sql("SELECT a.id, " + NAME + " AS name, a.role, c.game_rank FROM account a LEFT JOIN game_character c ON c.id = a.character_id " +
                        "WHERE a.status = 'ACTIVE' AND a.role IN ('SUPER','MASTER','VICE_MASTER','DRIVER') ORDER BY a.role, name")
                .query((rs, i) -> Map.<String, Object>of("id", rs.getLong("id"), "name", rs.getString("name"),
                        "roleLabel", Roles.publicLabel(rs.getString("role"), rs.getString("game_rank")))).list();
    }

    /** 신청 화면의 레이드 이름 (최근에 쓴 것부터) */
    @GetMapping("/api/buses/raids")
    public List<String> raidNames() {
        return db.sql("""
                SELECT raid FROM (SELECT title AS raid, created_at FROM bus UNION ALL SELECT raid, created_at FROM bus_request) x
                GROUP BY raid ORDER BY max(created_at) DESC LIMIT 20
                """).query(String.class).list();
    }

    // ── 탑승 신청 ──

    @PostMapping("/api/buses/requests")
    @Transactional
    public Map<String, Object> apply(@RequestParam String raid, @RequestParam String left,
                                     @RequestParam(required = false) String reason, @RequestParam(required = false) String available,
                                     @RequestPart("file") MultipartFile file) {
        Account me = current.requireActive();
        // 같은 사람의 동시 신청을 줄 세운다
        db.sql("SELECT id FROM account WHERE id = ? FOR UPDATE").param(me.id()).query(Long.class).single();
        String r = raid == null ? "" : raid.trim();
        if (r.isEmpty() || r.length() > 100) throw ApiException.bad("레이드를 골라 주세요.");
        Integer leftCount;
        String why = reason == null ? "" : reason.trim();
        if ("etc".equals(left)) {
            leftCount = null;
            if (why.isEmpty()) throw ApiException.bad("기타로 신청하려면 예외 사유를 적어 주세요.");
            if (why.length() > 200) throw ApiException.bad("사유는 200자까지 적을 수 있어요.");
        } else {
            try { leftCount = Integer.parseInt(left); } catch (NumberFormatException e) { throw ApiException.bad("남은 횟수를 골라 주세요."); }
            if (leftCount < MIN_LEFT || leftCount > 10) throw ApiException.bad("남은 레이드 횟수가 7회 이상이어야 탈 수 있어요.");
            why = "";
        }
        String when = available == null ? "" : available.trim();
        if (when.length() > 60) throw ApiException.bad("가능한 시간은 60자까지 적을 수 있어요.");
        if (db.sql("SELECT count(*) FROM bus_request WHERE account_id = ? AND status IN ('WAITING','RIDING')").param(me.id()).query(Long.class).single() > 0)
            throw ApiException.conflict("이미 대기 중이거나 탑승 중인 신청이 있어요.");
        if (db.sql("SELECT count(*) FROM bus_ride r JOIN bus b ON b.id = r.bus_id WHERE r.account_id = ? AND r.cancelled_at IS NULL AND b.status IS NULL")
                .param(me.id()).query(Long.class).single() > 0)
            throw ApiException.conflict("탑승 중인 버스가 있어요.");
        if (me.points().compareTo(BigDecimal.valueOf(RIDE_COST)) < 0) throw ApiException.bad("포인트가 부족합니다. (10P 필요)");
        long id = db.sql("INSERT INTO bus_request (account_id, raid, left_count, reason, available) VALUES (?, ?, ?, ?, ?) RETURNING id")
                .params(me.id(), r, leftCount, why.isEmpty() ? null : why, when.isEmpty() ? null : when).query(Long.class).single();
        var f = files.storeImage(file, FileService.PROOF, me.id(), null);
        db.sql("UPDATE bus_request SET proof_file_id = ? WHERE id = ?").params(f.id(), id).update();
        return board();
    }

    @DeleteMapping("/api/buses/requests/mine")
    @Transactional
    public Map<String, Object> cancelMine() {
        Account me = current.requireActive();
        Long fileId = db.sql("UPDATE bus_request SET status = 'CANCELLED', closed_at = now() WHERE account_id = ? AND status = 'WAITING' RETURNING proof_file_id")
                .param(me.id()).query((rs, i) -> { long v = rs.getLong(1); return rs.wasNull() ? 0L : v; }).optional()
                .orElseThrow(() -> ApiException.bad("대기 중인 신청이 없어요."));
        if (fileId > 0) files.delete(fileId);
        return board();
    }

    // ── 출발 ──

    public record Depart(@NotEmpty @Size(max = 3) List<Long> requestIds, @NotEmpty @Size(max = 3) List<Long> driverIds,
                         @Size(max = 500) String memo) {}

    @PostMapping("/api/buses")
    @Transactional
    public Map<String, Object> depart(@Valid @RequestBody Depart req) {
        Account me = current.requireBus();
        var reqIds = new LinkedHashSet<>(req.requestIds());
        var drvIds = new LinkedHashSet<>(req.driverIds());
        if (reqIds.size() > PARTY - 1) throw ApiException.bad("탑승객은 최대 " + (PARTY - 1) + "명까지 고를 수 있어요.");
        if (reqIds.size() + drvIds.size() > PARTY) throw ApiException.bad("파티는 기사 포함 " + PARTY + "명이에요.");

        record Req(long id, long accountId, String raid, String status, String name, BigDecimal points) {}
        List<Req> picked = new ArrayList<>();
        for (Long rid : reqIds) {
            picked.add(db.sql("SELECT q.id, q.account_id, q.raid, q.status, " + NAME + " AS name, a.points FROM bus_request q " +
                            "JOIN account a ON a.id = q.account_id LEFT JOIN game_character c ON c.id = a.character_id WHERE q.id = ? FOR UPDATE OF q")
                    .param(rid).query((rs, i) -> new Req(rs.getLong("id"), rs.getLong("account_id"), rs.getString("raid"), rs.getString("status"),
                            rs.getString("name"), rs.getBigDecimal("points"))).optional()
                    .orElseThrow(() -> ApiException.notFound("신청을 찾을 수 없습니다.")));
        }
        Set<String> raids = new HashSet<>();
        Set<Long> riders = new HashSet<>();
        for (Req q : picked) {
            if (!"WAITING".equals(q.status())) throw ApiException.conflict(q.name() + " 님의 신청은 이미 처리됐어요. 새로고침해 주세요.");
            if (q.points().compareTo(BigDecimal.valueOf(RIDE_COST)) < 0) throw ApiException.bad(q.name() + " 님의 포인트가 10P보다 적어요.");
            raids.add(q.raid());
            riders.add(q.accountId());
        }
        if (raids.size() != 1) throw ApiException.bad("같은 레이드 신청만 함께 태울 수 있어요.");
        for (Long d : drvIds) {
            if (riders.contains(d)) throw ApiException.bad("탑승객을 기사로 함께 지정할 수 없어요.");
            String role = db.sql("SELECT role FROM account WHERE id = ? AND status = 'ACTIVE'").param(d).query(String.class).optional()
                    .orElseThrow(() -> ApiException.bad("기사를 찾을 수 없습니다."));
            if (!Roles.canBus(role)) throw ApiException.bad("기사 권한이 없는 문파원은 기사로 지정할 수 없습니다.");
        }
        String raid = raids.iterator().next();
        String memo = req.memo() == null || req.memo().isBlank() ? null : req.memo().trim();
        long busId = db.sql("INSERT INTO bus (title, depart_at, seats, memo, created_by) VALUES (?, now(), ?, ?, ?) RETURNING id")
                .params(raid, picked.size(), memo, me.id()).query(Long.class).single();
        for (Long d : drvIds) db.sql("INSERT INTO bus_driver (bus_id, account_id) VALUES (?, ?)").params(busId, d).update();
        for (Req q : picked) {
            db.sql("INSERT INTO bus_ride (bus_id, account_id, request_id) VALUES (?, ?, ?)").params(busId, q.accountId(), q.id()).update();
            db.sql("UPDATE bus_request SET status = 'RIDING', bus_id = ? WHERE id = ?").params(busId, q.id()).update();
        }
        return board();
    }

    private List<Map<String, Object>> requireActor(long busId, Account me) {
        List<Map<String, Object>> drv = drivers(busId);
        if (!me.admin() && !isDriver(drv, me)) throw ApiException.forbidden("이 버스의 기사 또는 운영진만 할 수 있어요.");
        return drv;
    }

    /** 출발 취소: 뽑힌 신청은 그대로 신청 목록으로. 예전 방식으로 미리 낸 10P는 돌려준다 */
    @DeleteMapping("/api/buses/{id}")
    @Transactional
    public Map<String, Object> cancel(@PathVariable long id) {
        Account me = current.requireBus();
        Bus b = lockBus(id);
        if (b.status() != null) throw ApiException.bad("이미 정산했거나 취소한 버스입니다.");
        requireActor(id, me);
        for (Ride r : rides(id)) {
            if (r.requestId() != null) db.sql("UPDATE bus_request SET status = 'WAITING', bus_id = NULL WHERE id = ?").param(r.requestId()).update();
            if (r.prepaid()) {
                points.add(r.accountId(), RIDE_COST, PointService.BUS_REFUND, "버스 출발 취소 환불 " + b.raid(), id, me.id(), false);
                if (r.proofFileId() != null) files.delete(r.proofFileId());
            }
        }
        db.sql("UPDATE bus_ride SET cancelled_at = now() WHERE bus_id = ? AND cancelled_at IS NULL").param(id).update();
        db.sql("UPDATE bus SET status = 'CANCELLED' WHERE id = ?").param(id).update();
        return board();
    }

    /** 정산: 보상 화면 필수. 탄 사람 −10P, 기사 +1P, 안 탄 사람은 차감 없이 신청 목록으로 */
    @PostMapping("/api/buses/{id}/settle")
    @Transactional
    public Map<String, Object> settle(@PathVariable long id, @RequestPart("file") MultipartFile file,
                                      @RequestParam(name = "absent", required = false) List<Long> absent) {
        Account me = current.requireBus();
        Bus b = lockBus(id);
        if (b.status() != null) throw ApiException.bad("이미 정산했거나 취소한 버스입니다.");
        List<Map<String, Object>> drv = requireActor(id, me);
        Set<Long> out = absent == null ? Set.of() : new HashSet<>(absent);
        List<Ride> rs = rides(id);
        for (Long a : out) {
            if (rs.stream().noneMatch(r -> r.accountId() == a)) throw ApiException.bad("이 버스의 탑승객이 아닌 사람이 있어요.");
        }
        var f = files.storeImage(file, FileService.REWARD, me.id(), id);
        for (Ride r : rs) {
            boolean no = out.contains(r.accountId());
            if (no) {
                db.sql("UPDATE bus_ride SET absent = true WHERE id = ?").param(r.id()).update();
                if (r.requestId() != null) db.sql("UPDATE bus_request SET status = 'WAITING', bus_id = NULL WHERE id = ?").param(r.requestId()).update();
                if (r.prepaid()) points.add(r.accountId(), RIDE_COST, PointService.BUS_REFUND, "버스 미탑승 환불 " + b.raid(), id, me.id(), false);
            } else {
                if (r.requestId() != null) db.sql("UPDATE bus_request SET status = 'DONE', closed_at = now() WHERE id = ?").param(r.requestId()).update();
                // 신청 뒤 포인트를 썼더라도 정산은 막지 않는다(잔액이 음수가 될 수 있음)
                if (!r.prepaid()) points.add(r.accountId(), -RIDE_COST, PointService.BUS_RIDE, "버스 탑승 정산 " + b.raid(), id, me.id(), true);
            }
        }
        db.sql("UPDATE bus SET status = 'DONE', reward_file_id = ?, completed_at = now() WHERE id = ?").params(f.id(), id).update();
        for (var d : drv) {
            points.add((Long) d.get("id"), DRIVER_REWARD, PointService.BUS_DRIVE, "버스 운행 정산 · 기사 " + b.raid(), id, null, false);
        }
        return board();
    }
}
