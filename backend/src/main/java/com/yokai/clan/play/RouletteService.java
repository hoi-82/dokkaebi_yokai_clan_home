package com.yokai.clan.play;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.point.PointService;

/**
 * 도깨비불 룰렛 회차 진행.
 * 접수 마감 때 참가자 순서를 고정하고 레이스 번호(시드)를 뽑아 서버가 끝까지 계산해 당첨자와 결과 지문을 저장한다.
 * 화면은 추첨 시각 조금 전에 같은 시드를 받아 똑같이 계산해 서버 시각에 맞춰 재생한다.
 * 서버가 잠들어 있어도 회차 화면을 여는 순간 밀린 마감 · 계산을 먼저 처리한다.
 * 무료 DB(Neon)는 5분간 요청이 없어야 잠들어 사용 시간을 아낀다. 그래서 주기 확인은 메모리에 기억한 다음 마감 시각만 보고,
 * 그 시각이 됐을 때만 DB에 묻는다. 회차가 없으면 DB를 깨우지 않는다.
 */
@Service
public class RouletteService {
    private static final Logger log = LoggerFactory.getLogger(RouletteService.class);
    public static final String ROULETTE = "ROULETTE", ROULETTE_REFUND = "ROULETTE_REFUND";
    /** 추첨 몇 초 전부터 시드를 알려 줘 화면이 미리 계산하게 한다 */
    public static final int REVEAL_BEFORE_SEC = 30;

    private final JdbcClient db;
    private final PointService points;
    private final ObjectMapper om;
    private final TransactionTemplate tx;
    private final SecureRandom random = new SecureRandom();
    /** 다음에 DB를 확인할 시각 (접수 마감 또는 재생 끝). 처음에는 서버가 켜지자마자 한 번 확인한다 */
    private volatile Instant nextCheck = Instant.EPOCH;
    private static final Instant NEVER = Instant.parse("9999-12-31T00:00:00Z");

    public RouletteService(JdbcClient db, PointService points, ObjectMapper om, TransactionTemplate tx) {
        this.db = db;
        this.points = points;
        this.om = om;
        this.tx = tx;
    }

    public record Round(long id, int no, String name, String prizeName, String prizeDesc, Long prizeFileId, Instant drawAt, int closeMin, int minPeople,
                        String rule, int winN, List<String> skills, BigDecimal every, String status, Integer seed, String entrantsJson,
                        Long winnerId, String winnerName, Integer winIndex, BigDecimal winTime, String fingerprint, Integer marbleCount,
                        String cancelReason, Instant paidAt, Instant createdAt) {
        public Instant closeAt() { return drawAt.minusSeconds(closeMin * 60L); }
    }

    static Round map(java.sql.ResultSet rs, int i) throws java.sql.SQLException {
        long pf = rs.getLong("prize_file_id");
        Long prize = rs.wasNull() ? null : pf;
        long w = rs.getLong("winner_account_id");
        Long winner = rs.wasNull() ? null : w;
        OffsetDateTime paid = rs.getObject("paid_at", OffsetDateTime.class);
        String sk = rs.getString("skills");
        return new Round(rs.getLong("id"), rs.getInt("no"), rs.getString("name"), rs.getString("prize_name"), rs.getString("prize_desc"), prize,
                Fmt.instant(rs.getObject("draw_at", OffsetDateTime.class)), rs.getInt("close_min"), rs.getInt("min_people"),
                rs.getString("win_rule"), rs.getInt("win_n"), sk == null || sk.isBlank() ? List.of() : Arrays.asList(sk.split(",")),
                rs.getBigDecimal("skill_every"), rs.getString("status"), (Integer) rs.getObject("seed"), rs.getString("entrants_json"),
                winner, rs.getString("winner_name"), (Integer) rs.getObject("win_index"), rs.getBigDecimal("win_time"), rs.getString("fingerprint"),
                (Integer) rs.getObject("marble_count"), rs.getString("cancel_reason"), paid == null ? null : Fmt.instant(paid),
                Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
    }

    public Round find(long id) {
        return db.sql("SELECT * FROM roulette_round WHERE id = ?").param(id).query(RouletteService::map).optional()
                .orElseThrow(() -> ApiException.notFound("회차를 찾을 수 없습니다."));
    }

    Round lock(long id) {
        return db.sql("SELECT * FROM roulette_round WHERE id = ? FOR UPDATE").param(id).query(RouletteService::map).optional()
                .orElseThrow(() -> ApiException.notFound("회차를 찾을 수 없습니다."));
    }

    public record Entrant(long id, String name, int orbs) {}

    List<Entrant> snapshot(Round r) {
        if (r.entrantsJson() == null) return null;
        try { return om.readValue(r.entrantsJson(), new TypeReference<List<Entrant>>() {}); }
        catch (Exception e) { throw new IllegalStateException(e); }
    }

    /** 지금 참가자 (처음 넣은 순서 → 계정 순서). 이 순서가 레이스의 구슬 주인 번호가 된다 */
    List<Entrant> liveEntrants(long roundId) {
        return db.sql("""
                SELECT e.account_id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, e.orbs
                FROM roulette_entry e JOIN account a ON a.id = e.account_id LEFT JOIN game_character c ON c.id = a.character_id
                WHERE e.round_id = ? ORDER BY e.first_at, e.account_id
                """).param(roundId).query((rs, i) -> new Entrant(rs.getLong(1), rs.getString(2), rs.getInt(3))).list();
    }

    // ── 진행 ──

    /** 15초마다 메모리만 본다. 확인할 시각이 됐을 때만 DB에 묻는다 */
    @Scheduled(fixedDelay = 15000, initialDelay = 5000)
    public void tick() {
        if (Instant.now().isBefore(nextCheck)) return;
        try { process(); } catch (Exception e) {
            // DB가 막혀 있으면 5분 뒤에 다시 (15초마다 두드리지 않게)
            nextCheck = Instant.now().plusSeconds(300);
            log.warn("룰렛 진행 처리 실패", e);
        }
    }

    /** 회차를 만들거나 마감 · 추첨 시각을 바꾼 뒤: 다음 주기 확인 때 다시 계산한다 */
    public void checkSoon() { nextCheck = Instant.EPOCH; }

    /** 마감 시각이 지난 회차를 마감 · 계산하고, 재생이 끝난 회차를 종료로 바꾼다. 끝나면 다음 확인 시각을 다시 정한다 */
    public synchronized void process() {
        Instant now = Instant.now();
        List<Long> due = db.sql("SELECT id FROM roulette_round WHERE status = 'OPEN' AND draw_at - make_interval(mins => close_min) <= ?")
                .param(Fmt.ts(now)).query(Long.class).list();
        for (Long id : due) tx.executeWithoutResult(s -> close(id));
        db.sql("UPDATE roulette_round SET status = 'DONE' WHERE status = 'CLOSED' AND draw_at + make_interval(secs => COALESCE(win_time, 0) + 5) <= ?")
                .param(Fmt.ts(now)).update();
        OffsetDateTime next = db.sql("""
                SELECT min(t) FROM (
                  SELECT draw_at - make_interval(mins => close_min) AS t FROM roulette_round WHERE status = 'OPEN'
                  UNION ALL
                  SELECT draw_at + make_interval(secs => COALESCE(win_time, 0) + 5) FROM roulette_round WHERE status = 'CLOSED'
                ) x
                """).query((rs, i) -> rs.getObject(1, OffsetDateTime.class)).optional().orElse(null);
        nextCheck = next == null ? NEVER : next.toInstant();
    }

    private void close(long id) {
        Round r = lock(id);
        if (!"OPEN".equals(r.status()) || Instant.now().isBefore(r.closeAt())) return;
        List<Entrant> es = liveEntrants(id);
        if (es.size() < r.minPeople()) {
            refundAll(r, "최소 인원 미달");
            return;
        }
        int seed = random.nextInt(Integer.MAX_VALUE);
        int[] counts = es.stream().mapToInt(Entrant::orbs).toArray();
        long t0 = System.currentTimeMillis();
        RaceSim.Result res = new RaceSim(seed, counts, r.skills(), r.every().doubleValue(), r.rule(), r.winN()).run();
        log.info("룰렛 {} 계산: 구슬 {}개, 당첨 {}번째 골인, {}ms", r.name(), res.marbleCount(), res.winIdx() + 1, System.currentTimeMillis() - t0);
        Entrant w = es.get(res.winner());
        String json;
        try { json = om.writeValueAsString(es); } catch (Exception e) { throw new IllegalStateException(e); }
        db.sql("""
                UPDATE roulette_round SET status = 'CLOSED', seed = ?, entrants_json = ?, winner_account_id = ?, winner_name = ?, win_index = ?,
                       win_time = ?, fingerprint = ?, marble_count = ?, closed_at = now() WHERE id = ?
                """).params(seed, json, w.id(), w.name(), res.winIdx(), BigDecimal.valueOf(res.winT()).setScale(3, java.math.RoundingMode.HALF_UP),
                res.fingerprint(), res.marbleCount(), id).update();
    }

    /** 넣은 포인트를 모두 돌려주고 회차를 취소한다 (호출하는 쪽에서 회차 행을 잠근다) */
    void refundAll(Round r, String reason) {
        for (Entrant e : liveEntrants(r.id())) {
            points.add(e.id(), BigDecimal.valueOf(e.orbs()), ROULETTE_REFUND, r.name() + " 취소 환불", r.id(), null, false);
        }
        db.sql("UPDATE roulette_round SET status = 'CANCELLED', cancel_reason = ?, closed_at = now() WHERE id = ?").params(reason, r.id()).update();
    }

    // ── 화면용 ──

    public static String ruleText(String rule, int n) {
        return switch (rule) { case "nth" -> n + "번째 골인"; case "last" -> "마지막 골인"; default -> "첫 번째 골인"; };
    }

    /** 문파원에게 보이는 상태 이름 */
    public static String statusLabel(Round r, Instant now) {
        return switch (r.status()) {
            case "DRAFT" -> "임시 저장";
            case "OPEN" -> now.isBefore(r.closeAt()) ? "참가 접수 중" : "접수 마감";
            case "CLOSED" -> now.isBefore(r.drawAt()) ? "접수 마감" : "추첨 중";
            case "DONE" -> "종료";
            default -> "취소";
        };
    }

    boolean revealSeed(Round r, Instant now) {
        return ("CLOSED".equals(r.status()) || "DONE".equals(r.status())) && !now.isBefore(r.drawAt().minusSeconds(REVEAL_BEFORE_SEC));
    }

    boolean revealResult(Round r, Instant now) {
        if ("DONE".equals(r.status())) return true;
        if (!"CLOSED".equals(r.status()) || r.winTime() == null) return false;
        return !now.isBefore(r.drawAt().plusMillis((long) (r.winTime().doubleValue() * 1000) + 1500));
    }

    Map<String, Object> summary(Round r, Instant now) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", r.id());
        m.put("no", r.no());
        m.put("name", r.name());
        m.put("prizeName", r.prizeName());
        m.put("prizeDesc", r.prizeDesc());
        m.put("prizeImg", r.prizeFileId() == null ? null : "/api/files/" + r.prizeFileId());
        m.put("drawAt", r.drawAt());
        m.put("closeAt", r.closeAt());
        m.put("closeMin", r.closeMin());
        m.put("minPeople", r.minPeople());
        m.put("rule", r.rule());
        m.put("n", r.winN());
        m.put("ruleText", ruleText(r.rule(), r.winN()));
        m.put("skills", r.skills());
        m.put("every", r.every());
        m.put("status", r.status());
        m.put("statusLabel", statusLabel(r, now));
        m.put("open", "OPEN".equals(r.status()) && now.isBefore(r.closeAt()));
        m.put("cancelReason", r.cancelReason());
        return m;
    }

    List<Map<String, Object>> entrantRows(Round r, Long me) {
        List<Entrant> es = r.entrantsJson() != null ? snapshot(r) : liveEntrants(r.id());
        List<Map<String, Object>> out = new ArrayList<>();
        for (int i = 0; i < es.size(); i++) {
            Entrant e = es.get(i);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("idx", i);
            m.put("name", e.name());
            m.put("orbs", e.orbs());
            m.put("me", me != null && me == e.id());
            out.add(m);
        }
        return out;
    }
}
