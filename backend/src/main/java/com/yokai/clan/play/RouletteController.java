package com.yokai.clan.play;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.files.FileService;
import com.yokai.clan.point.PointService;
import com.yokai.clan.play.RouletteService.Round;

@RestController
public class RouletteController {
    private static final Set<Integer> CLOSE_OPTIONS = Set.of(5, 10, 30, 60);

    private final JdbcClient db;
    private final CurrentUser current;
    private final RouletteService svc;
    private final PointService points;
    private final FileService files;

    public RouletteController(JdbcClient db, CurrentUser current, RouletteService svc, PointService points, FileService files) {
        this.db = db;
        this.current = current;
        this.svc = svc;
        this.points = points;
        this.files = files;
    }

    private Long meId() { return current.get().filter(Account::active).map(Account::id).orElse(null); }

    /** 놀이터 첫 화면에 걸 회차: 진행 중인 가장 이른 회차, 없으면 최근 종료 회차 */
    private Round currentRound() {
        return db.sql("""
                SELECT * FROM roulette_round WHERE status IN ('OPEN', 'CLOSED') ORDER BY draw_at, id LIMIT 1
                """).query(RouletteService::map).optional()
                .or(() -> db.sql("SELECT * FROM roulette_round WHERE status = 'DONE' ORDER BY draw_at DESC LIMIT 1").query(RouletteService::map).optional())
                .orElse(null);
    }

    private Long lastDoneId() {
        return db.sql("SELECT id FROM roulette_round WHERE status = 'DONE' ORDER BY draw_at DESC LIMIT 1").query(Long.class).optional().orElse(null);
    }

    @GetMapping("/api/play")
    public Map<String, Object> play() {
        svc.process();
        Account me = current.get().filter(Account::active).orElse(null);
        Instant now = Instant.now();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("serverNow", now);
        out.put("points", me == null ? null : me.points());
        out.put("canAdmin", me != null && me.admin());
        Round r = currentRound();
        if (r != null) {
            Map<String, Object> c = svc.summary(r, now);
            var es = svc.entrantRows(r, me == null ? null : me.id());
            c.put("people", es.size());
            c.put("orbs", es.stream().mapToInt(e -> (Integer) e.get("orbs")).sum());
            if (svc.revealResult(r, now)) c.put("winnerName", r.winnerName());
            out.put("current", c);
        } else out.put("current", null);
        out.put("lastDoneId", lastDoneId());
        List<Map<String, Object>> history = new ArrayList<>();
        if (me != null) {
            db.sql("SELECT r.*, e.orbs AS my_orbs FROM roulette_entry e JOIN roulette_round r ON r.id = e.round_id WHERE e.account_id = ? ORDER BY r.draw_at DESC LIMIT 30")
                    .param(me.id()).query((rs, i) -> {
                        Round x = RouletteService.map(rs, i);
                        Map<String, Object> h = new LinkedHashMap<>();
                        h.put("id", x.id());
                        h.put("name", x.name());
                        h.put("orbs", rs.getInt("my_orbs"));
                        h.put("drawAt", x.drawAt());
                        h.put("prizeName", x.prizeName());
                        String result;
                        if ("CANCELLED".equals(x.status())) result = "CANCELLED";
                        else if (!svc.revealResult(x, now)) result = "PENDING";
                        else result = x.winnerId() != null && x.winnerId() == me.id() ? "WIN" : "LOSE";
                        h.put("result", result);
                        h.put("winnerName", "WIN".equals(result) || "LOSE".equals(result) ? x.winnerName() : null);
                        return h;
                    }).list().forEach(history::add);
        }
        out.put("history", history);
        return out;
    }

    private Map<String, Object> detail(Round r) {
        Instant now = Instant.now();
        Long me = meId();
        Map<String, Object> m = svc.summary(r, now);
        var es = svc.entrantRows(r, me);
        m.put("entrants", es);
        m.put("total", es.stream().mapToInt(e -> (Integer) e.get("orbs")).sum());
        m.put("myOrbs", es.stream().filter(e -> Boolean.TRUE.equals(e.get("me"))).mapToInt(e -> (Integer) e.get("orbs")).sum());
        m.put("serverNow", now);
        m.put("revealAt", r.drawAt().minusSeconds(RouletteService.REVEAL_BEFORE_SEC));
        if (svc.revealSeed(r, now)) m.put("seed", r.seed());
        if (svc.revealResult(r, now)) {
            Map<String, Object> res = new LinkedHashMap<>();
            res.put("winnerName", r.winnerName());
            res.put("winIndex", r.winIndex());
            res.put("winTime", r.winTime());
            res.put("fingerprint", r.fingerprint());
            res.put("meWon", me != null && r.winnerId() != null && r.winnerId().equals(me));
            m.put("result", res);
        }
        Account a = current.get().filter(Account::active).orElse(null);
        m.put("points", a == null ? null : a.points());
        return m;
    }

    @GetMapping("/api/roulette/current")
    public Map<String, Object> currentDetail() {
        svc.process();
        Round r = currentRound();
        if (r == null) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("none", true);
            m.put("serverNow", Instant.now());
            return m;
        }
        return detail(r);
    }

    @GetMapping("/api/roulette/{id}")
    public Map<String, Object> get(@PathVariable long id) {
        svc.process();
        Round r = svc.find(id);
        if ("DRAFT".equals(r.status()) && !current.get().map(Account::admin).orElse(false)) throw ApiException.notFound("회차를 찾을 수 없습니다.");
        return detail(r);
    }

    public record Enter(@NotNull @Min(1) @Max(100000) Integer orbs) {}

    /** 구슬 넣기: 1P = 구슬 1개, 마감 전까지 몇 번이든, 뺄 수 없음 */
    @PostMapping("/api/roulette/{id}/entries")
    @Transactional
    public Map<String, Object> enter(@PathVariable long id, @Valid @RequestBody Enter req) {
        Account me = current.requireActive();
        Round r = svc.lock(id);
        if (!"OPEN".equals(r.status()) || !Instant.now().isBefore(r.closeAt())) throw ApiException.bad("접수가 끝난 회차입니다.");
        points.add(me.id(), BigDecimal.valueOf(req.orbs()).negate(), RouletteService.ROULETTE, r.name() + " 구슬 " + req.orbs() + "개", r.id(), null, false);
        // 위 차감이 음수 확인을 하므로, 잔액 부족이면 여기 오기 전에 실패한다
        db.sql("""
                INSERT INTO roulette_entry (round_id, account_id, orbs) VALUES (?, ?, ?)
                ON CONFLICT (round_id, account_id) DO UPDATE SET orbs = roulette_entry.orbs + EXCLUDED.orbs, updated_at = now()
                """).params(id, me.id(), req.orbs()).update();
        return detail(svc.find(id));
    }

    // ── 관리 ──

    @GetMapping("/api/admin/roulette")
    public Map<String, Object> adminList() {
        current.requireAdmin();
        svc.process();
        Instant now = Instant.now();
        List<Map<String, Object>> rounds = new ArrayList<>();
        for (Round r : db.sql("SELECT * FROM roulette_round ORDER BY no DESC, id DESC LIMIT 50").query(RouletteService::map).list()) {
            Map<String, Object> m = svc.summary(r, now);
            var es = svc.entrantRows(r, null);
            m.put("people", es.size());
            m.put("orbs", es.stream().mapToInt(e -> (Integer) e.get("orbs")).sum());
            m.put("winnerName", r.winnerName());
            m.put("revealed", svc.revealResult(r, now));
            m.put("paidAt", r.paidAt());
            rounds.add(m);
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("serverNow", now);
        out.put("rounds", rounds);
        out.put("nextNo", db.sql("SELECT COALESCE(max(no), 0) + 1 FROM roulette_round").query(Integer.class).single());
        out.put("lastDrawAt", db.sql("SELECT draw_at FROM roulette_round WHERE status <> 'DRAFT' ORDER BY draw_at DESC LIMIT 1")
                .query((rs, i) -> Fmt.instant(rs.getObject(1, java.time.OffsetDateTime.class))).optional().orElse(null));
        return out;
    }

    public record Save(@NotBlank @Size(max = 60) String name, @NotBlank @Size(max = 100) String prizeName, @Size(max = 500) String prizeDesc,
                       Long prizeFileId, @NotNull Instant drawAt, @NotNull Integer closeMin, @NotNull @Min(2) @Max(100) Integer minPeople,
                       @NotBlank String rule, Integer n, @NotNull List<String> skills, @NotNull BigDecimal every, boolean open) {}

    private void validate(Save q, boolean timeOnly) {
        Instant now = Instant.now();
        if (q.drawAt().isBefore(now.plus(30, ChronoUnit.MINUTES))) throw ApiException.bad("추첨 시각은 지금부터 30분 뒤부터 고를 수 있어요.");
        if (q.drawAt().isAfter(now.plus(15, ChronoUnit.DAYS))) throw ApiException.bad("추첨 시각은 2주 안에서 골라 주세요.");
        if (!CLOSE_OPTIONS.contains(q.closeMin())) throw ApiException.bad("접수 마감 시각을 골라 주세요.");
        if (q.prizeFileId() != null) {
            files.find(q.prizeFileId()).filter(x -> !x.deleted() && FileService.PRIZE.equals(x.kind()))
                    .orElseThrow(() -> ApiException.bad("상품 이미지를 다시 올려 주세요."));
        }
        if (timeOnly) return;
        if (!Set.of("first", "nth", "last").contains(q.rule())) throw ApiException.bad("당첨 방식을 골라 주세요.");
        if ("nth".equals(q.rule()) && (q.n() == null || q.n() < 2 || q.n() > 10000)) throw ApiException.bad("몇 번째 골인인지 2 이상으로 적어 주세요.");
        for (String s : q.skills()) if (!RaceSim.SKILL_KEYS.contains(s)) throw ApiException.bad("없는 스킬입니다.");
        BigDecimal e = q.every();
        if (e.compareTo(new BigDecimal("1.5")) < 0 || e.compareTo(new BigDecimal("5")) > 0 || e.multiply(BigDecimal.valueOf(2)).stripTrailingZeros().scale() > 0)
            throw ApiException.bad("스킬 발동 간격은 1.5초에서 5초 사이, 0.5초 단위예요.");
    }

    private static String skillsCsv(List<String> skills) {
        return String.join(",", RaceSim.SKILL_KEYS.stream().filter(skills::contains).toList());
    }

    @PostMapping("/api/admin/roulette")
    @Transactional
    public Map<String, Object> create(@Valid @RequestBody Save q) {
        Account me = current.requireAdmin();
        validate(q, false);
        int no = db.sql("SELECT COALESCE(max(no), 0) + 1 FROM roulette_round").query(Integer.class).single();
        int n = "nth".equals(q.rule()) ? q.n() : "first".equals(q.rule()) ? 1 : 0;
        long id = db.sql("""
                INSERT INTO roulette_round (no, name, prize_name, prize_desc, prize_file_id, draw_at, close_min, min_people, win_rule, win_n, skills, skill_every, status, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id
                """).params(no, q.name().trim(), q.prizeName().trim(), blank(q.prizeDesc()), q.prizeFileId(), Fmt.ts(q.drawAt()), q.closeMin(), q.minPeople(),
                q.rule(), n, skillsCsv(q.skills()), q.every(), q.open() ? "OPEN" : "DRAFT", me.id()).query(Long.class).single();
        svc.checkSoon();
        return Map.of("id", id);
    }

    /** 임시 저장 회차는 모두, 접수 중 회차는 상품과 추첨 시각만 고칠 수 있다 */
    @PutMapping("/api/admin/roulette/{id}")
    @Transactional
    public Map<String, Object> update(@PathVariable long id, @Valid @RequestBody Save q) {
        current.requireAdmin();
        Round r = svc.lock(id);
        if ("DRAFT".equals(r.status())) {
            validate(q, false);
            int n = "nth".equals(q.rule()) ? q.n() : "first".equals(q.rule()) ? 1 : 0;
            db.sql("""
                    UPDATE roulette_round SET name = ?, prize_name = ?, prize_desc = ?, prize_file_id = ?, draw_at = ?, close_min = ?, min_people = ?,
                           win_rule = ?, win_n = ?, skills = ?, skill_every = ?, status = ? WHERE id = ?
                    """).params(q.name().trim(), q.prizeName().trim(), blank(q.prizeDesc()), q.prizeFileId(), Fmt.ts(q.drawAt()), q.closeMin(), q.minPeople(),
                    q.rule(), n, skillsCsv(q.skills()), q.every(), q.open() ? "OPEN" : "DRAFT", id).update();
        } else if ("OPEN".equals(r.status()) && Instant.now().isBefore(r.closeAt())) {
            validate(q, true);
            db.sql("UPDATE roulette_round SET prize_name = ?, prize_desc = ?, prize_file_id = ?, draw_at = ?, close_min = ? WHERE id = ?")
                    .params(q.prizeName().trim(), blank(q.prizeDesc()), q.prizeFileId(), Fmt.ts(q.drawAt()), q.closeMin(), id).update();
        } else throw ApiException.bad("접수가 끝난 회차는 고칠 수 없어요.");
        if (r.prizeFileId() != null && !r.prizeFileId().equals(q.prizeFileId())) files.delete(r.prizeFileId());
        svc.checkSoon();
        return Map.of("id", id);
    }

    @DeleteMapping("/api/admin/roulette/{id}")
    @Transactional
    public Map<String, Object> deleteDraft(@PathVariable long id) {
        current.requireAdmin();
        Round r = svc.lock(id);
        if (!"DRAFT".equals(r.status())) throw ApiException.bad("임시 저장한 회차만 지울 수 있어요.");
        db.sql("DELETE FROM roulette_round WHERE id = ?").param(id).update();
        if (r.prizeFileId() != null) files.delete(r.prizeFileId());
        return Map.of("ok", true);
    }

    /** 회차 취소 · 환불: 접수 중일 때만 */
    @PostMapping("/api/admin/roulette/{id}/cancel")
    @Transactional
    public Map<String, Object> cancel(@PathVariable long id) {
        current.requireAdmin();
        Round r = svc.lock(id);
        if (!"OPEN".equals(r.status())) throw ApiException.bad("접수 중인 회차만 취소할 수 있어요.");
        svc.refundAll(r, "운영진 취소");
        return Map.of("ok", true);
    }

    @PostMapping("/api/admin/roulette/{id}/paid")
    @Transactional
    public Map<String, Object> paid(@PathVariable long id) {
        current.requireAdmin();
        Round r = svc.lock(id);
        if (!svc.revealResult(r, Instant.now())) throw ApiException.bad("추첨이 끝난 회차만 지급 완료로 표시할 수 있어요.");
        db.sql("UPDATE roulette_round SET paid_at = COALESCE(paid_at, now()) WHERE id = ?").param(id).update();
        return Map.of("ok", true);
    }

    @PostMapping("/api/admin/roulette/prize-image")
    public Map<String, Object> prizeImage(@RequestPart("image") MultipartFile image) {
        Account me = current.requireAdmin();
        var f = files.storeImage(image, FileService.PRIZE, me.id(), null);
        return Map.of("id", f.id(), "url", "/api/files/" + f.id());
    }

    private static String blank(String s) { return s == null || s.isBlank() ? null : s.trim(); }
}
