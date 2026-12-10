package com.yokai.clan.weekly;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.common.Roles;
import com.yokai.clan.common.Week;
import com.yokai.clan.member.MemberService;
import com.yokai.clan.point.PointService;

/**
 * 주간 포인트 적립 (수요일 05:00 ~ 다음 수요일 05:00)
 * - 전투력 순위: 1~10위 10P, 11~20위 8P, 21~30위 6P, 31~40위 4P, 41~50위 2P
 * - 콘텐츠 참여: 요신토별령 3P, 결계지방어 3P, 신기쟁탈전 1P, 미혹의정원 1P (기본 참여, 미참여만 표시)
 * - 버스 운행 포인트는 완료 때 이미 지급되므로, 확정 시에는 전투력 + 콘텐츠만 지급하고 합계(MVP)에만 더한다.
 */
@Service
public class WeeklyService {
    public record Content(String key, String name, int points) {}

    public static final List<Content> CONTENTS = List.of(
            new Content("YOSIN", "요신토별령", 3), new Content("GYEOLGYE", "결계지방어", 3),
            new Content("SINGI", "신기쟁탈전", 1), new Content("MIHOK", "미혹의정원", 1));
    public static final int[][] TIERS = {{1, 10, 10}, {11, 20, 8}, {21, 30, 6}, {31, 40, 4}, {41, 50, 2}};

    private final JdbcClient db;
    private final PointService points;

    public WeeklyService(JdbcClient db, PointService points) {
        this.db = db;
        this.points = points;
    }

    public static int tierPoints(int place) {
        for (int[] t : TIERS) if (place >= t[0] && place <= t[1]) return t[2];
        return 0;
    }

    public static Content content(String key) {
        return CONTENTS.stream().filter(c -> c.key().equals(key)).findFirst().orElseThrow(() -> ApiException.bad("없는 콘텐츠: " + key));
    }

    record Settlement(long id, LocalDate weekStart, String status, Instant confirmedAt) {}

    Optional<Settlement> settlement(LocalDate weekStart) {
        return db.sql("SELECT * FROM weekly_settlement WHERE week_start = ?").param(weekStart)
                .query((rs, i) -> new Settlement(rs.getLong("id"), rs.getObject("week_start", LocalDate.class), rs.getString("status"),
                        Fmt.instant(rs.getObject("confirmed_at", OffsetDateTime.class)))).optional();
    }

    long ensure(LocalDate weekStart) {
        db.sql("INSERT INTO weekly_settlement (week_start) VALUES (?) ON CONFLICT (week_start) DO NOTHING").param(weekStart).update();
        return settlement(weekStart).orElseThrow().id();
    }

    public static LocalDate check(LocalDate weekStart) {
        if (!Week.isWednesday(weekStart)) throw ApiException.bad("주간 시작일은 수요일이어야 합니다.");
        return weekStart;
    }

    record Member(long id, String name, String role, long power, Map<String, Object> charImage) {}

    /** 그 주가 끝나기 전 마지막 기록 기준 전투력 (기록 없으면 신청 전투력) */
    List<Member> membersAt(Instant end) {
        return db.sql("""
                SELECT a.id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.role, c.game_rank,
                       COALESCE((SELECT p.power FROM power_record p WHERE p.character_id = a.character_id AND p.recorded_at < ?
                                 ORDER BY p.recorded_at DESC LIMIT 1), c.power, a.declared_power, 0) AS power,
                       a.char_image_id, a.char_nw, a.char_nh, a.char_s, a.char_x, a.char_y
                FROM account a LEFT JOIN game_character c ON c.id = a.character_id
                WHERE a.status = 'ACTIVE' AND (a.joined_at IS NULL OR a.joined_at < ?)
                """).params(Fmt.ts(end), Fmt.ts(end)).query((rs, i) -> {
                    long fid = rs.getLong("char_image_id");
                    Map<String, Object> img = rs.wasNull() ? null : MemberService.charImage(fid, (Integer) rs.getObject("char_nw"),
                            (Integer) rs.getObject("char_nh"), (Double) rs.getObject("char_s"), (Double) rs.getObject("char_x"), (Double) rs.getObject("char_y"));
                    return new Member(rs.getLong("id"), rs.getString("name"), Roles.publicRole(rs.getString("role"), rs.getString("game_rank")), rs.getLong("power"), img);
                }).list().stream()
                .sorted(Comparator.comparingLong(Member::power).reversed().thenComparingLong(Member::id)).toList();
    }

    Map<Long, Integer> busPoints(Instant begin, Instant end) {
        Map<Long, Integer> m = new HashMap<>();
        db.sql("SELECT account_id, sum(amount) FROM point_tx WHERE type = 'BUS_DRIVE' AND created_at >= ? AND created_at < ? GROUP BY account_id")
                .params(Fmt.ts(begin), Fmt.ts(end)).query((rs, i) -> m.put(rs.getLong(1), rs.getInt(2))).list();
        return m;
    }

    Map<String, Set<Long>> absences(long settlementId) {
        Map<String, Set<Long>> m = new HashMap<>();
        CONTENTS.forEach(c -> m.put(c.key(), new HashSet<>()));
        db.sql("SELECT content_key, account_id FROM weekly_absence WHERE settlement_id = ?").param(settlementId)
                .query((rs, i) -> m.computeIfAbsent(rs.getString(1), k -> new HashSet<>()).add(rs.getLong(2))).list();
        return m;
    }

    /** 집계 화면 데이터. 확정된 주는 저장된 결과를 보여준다. */
    public Map<String, Object> view(LocalDate weekStart) {
        check(weekStart);
        Instant begin = Week.begin(weekStart), end = Week.end(weekStart);
        var st = settlement(weekStart);
        boolean confirmed = st.isPresent() && "CONFIRMED".equals(st.get().status());
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("weekStart", weekStart);
        out.put("begin", begin);
        out.put("end", end);
        out.put("ended", !Instant.now().isBefore(end));
        out.put("confirmed", confirmed);
        out.put("confirmedAt", st.map(Settlement::confirmedAt).orElse(null));
        out.put("contents", CONTENTS);
        out.put("tiers", TIERS);
        List<Map<String, Object>> rows = new ArrayList<>();
        if (confirmed) {
            Map<String, Set<Long>> abs = absences(st.get().id());
            db.sql("""
                    SELECT r.*, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.role, c.game_rank,
                        COALESCE((SELECT p.power FROM power_record p WHERE p.character_id = a.character_id AND p.recorded_at < ?
                                  ORDER BY p.recorded_at DESC LIMIT 1), c.power, a.declared_power, 0) AS power
                    FROM weekly_result r JOIN account a ON a.id = r.account_id LEFT JOIN game_character c ON c.id = a.character_id
                    WHERE r.settlement_id = ? ORDER BY r.power_rank NULLS LAST
                    """).params(Fmt.ts(end), st.get().id()).query((rs, i) -> {
                        long id = rs.getLong("account_id");
                        Map<String, Object> m = new LinkedHashMap<>();
                        m.put("accountId", id);
                        m.put("name", rs.getString("name"));
                        String role = Roles.publicRole(rs.getString("role"), rs.getString("game_rank"));
                        m.put("role", role);
                        m.put("roleLabel", Roles.label(role));
                        m.put("power", rs.getLong("power"));
                        m.put("place", rs.getInt("power_rank"));
                        m.put("powerPoints", rs.getInt("power_points"));
                        Map<String, Boolean> att = new LinkedHashMap<>();
                        CONTENTS.forEach(c -> att.put(c.key(), !abs.get(c.key()).contains(id)));
                        m.put("attend", att);
                        m.put("busPoints", rs.getInt("bus_points"));
                        m.put("total", rs.getInt("total_points"));
                        return rows.add(m);
                    }).list();
        } else {
            Map<String, Set<Long>> abs = st.map(s -> absences(s.id())).orElseGet(() -> {
                Map<String, Set<Long>> m = new HashMap<>();
                CONTENTS.forEach(c -> m.put(c.key(), new HashSet<>()));
                return m;
            });
            Map<Long, Integer> bus = busPoints(begin, end);
            List<Member> ms = membersAt(end);
            for (int i = 0; i < ms.size(); i++) {
                Member mb = ms.get(i);
                int place = i + 1;
                int pp = mb.power() > 0 ? tierPoints(place) : 0;
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("accountId", mb.id());
                m.put("name", mb.name());
                m.put("role", mb.role());
                m.put("roleLabel", Roles.label(mb.role()));
                m.put("power", mb.power());
                m.put("place", place);
                m.put("powerPoints", pp);
                Map<String, Boolean> att = new LinkedHashMap<>();
                int cp = 0;
                for (Content c : CONTENTS) {
                    boolean in = !abs.get(c.key()).contains(mb.id());
                    att.put(c.key(), in);
                    if (in) cp += c.points();
                }
                m.put("attend", att);
                int bp = bus.getOrDefault(mb.id(), 0);
                m.put("busPoints", bp);
                m.put("total", pp + cp + bp);
                rows.add(m);
            }
        }
        out.put("rows", rows);
        return out;
    }

    @Transactional
    public void setAbsent(LocalDate weekStart, long accountId, String contentKey, boolean absent) {
        check(weekStart);
        content(contentKey);
        var st = settlement(weekStart);
        if (st.isPresent() && "CONFIRMED".equals(st.get().status())) throw ApiException.bad("이미 확정된 주입니다.");
        long sid = ensure(weekStart);
        if (absent) {
            db.sql("INSERT INTO weekly_absence (settlement_id, account_id, content_key) VALUES (?, ?, ?) ON CONFLICT DO NOTHING")
                    .params(sid, accountId, contentKey).update();
        } else {
            db.sql("DELETE FROM weekly_absence WHERE settlement_id = ? AND account_id = ? AND content_key = ?")
                    .params(sid, accountId, contentKey).update();
        }
    }

    @Transactional
    public void resetContent(LocalDate weekStart, String contentKey) {
        check(weekStart);
        content(contentKey);
        var st = settlement(weekStart);
        if (st.isEmpty()) return;
        if ("CONFIRMED".equals(st.get().status())) throw ApiException.bad("이미 확정된 주입니다.");
        db.sql("DELETE FROM weekly_absence WHERE settlement_id = ? AND content_key = ?").params(st.get().id(), contentKey).update();
    }

    /** 확정: 전투력 + 콘텐츠 포인트를 지급하고 결과를 저장한다. */
    @Transactional
    public void confirm(LocalDate weekStart, long by) {
        check(weekStart);
        if (Instant.now().isBefore(Week.end(weekStart))) throw ApiException.bad("주간이 끝난 뒤(수요일 05:00 이후)에 확정할 수 있습니다.");
        long sid = ensure(weekStart);
        int locked = db.sql("UPDATE weekly_settlement SET status = 'CONFIRMED', confirmed_by = ?, confirmed_at = now() WHERE id = ? AND status = 'OPEN'")
                .params(by, sid).update();
        if (locked == 0) throw ApiException.conflict("이미 확정된 주입니다.");
        // 확정 표시 전에 계산해야 하므로 OPEN 상태 기준으로 다시 집계
        Instant begin = Week.begin(weekStart), end = Week.end(weekStart);
        Map<String, Set<Long>> abs = absences(sid);
        Map<Long, Integer> bus = busPoints(begin, end);
        List<Member> ms = membersAt(end);
        String label = weekStart.getMonthValue() + "." + String.format("%02d", weekStart.getDayOfMonth()) + " 주간 적립";
        for (int i = 0; i < ms.size(); i++) {
            Member mb = ms.get(i);
            int pp = mb.power() > 0 ? tierPoints(i + 1) : 0;
            int cp = 0;
            for (Content c : CONTENTS) if (!abs.get(c.key()).contains(mb.id())) cp += c.points();
            int bp = bus.getOrDefault(mb.id(), 0);
            db.sql("INSERT INTO weekly_result (settlement_id, account_id, power_rank, power_points, content_points, bus_points, total_points) VALUES (?, ?, ?, ?, ?, ?, ?)")
                    .params(sid, mb.id(), i + 1, pp, cp, bp, pp + cp + bp).update();
            if (pp + cp > 0) points.add(mb.id(), pp + cp, PointService.WEEKLY, label, sid, by, false);
        }
    }

    /** 메인 MVP: 가장 최근 확정된 주의 합계 1~3위 (동점이면 전투력 순위가 높은 쪽) */
    public Map<String, Object> mvp() {
        var st = db.sql("SELECT id, week_start FROM weekly_settlement WHERE status = 'CONFIRMED' ORDER BY week_start DESC LIMIT 1")
                .query((rs, i) -> new Object[]{rs.getLong(1), rs.getObject(2, LocalDate.class)}).optional();
        Map<String, Object> out = new LinkedHashMap<>();
        LocalDate current = Week.startOf(Instant.now());
        out.put("nextAt", Week.begin(current.plusDays(7)));
        if (st.isEmpty()) { out.put("top", List.of()); return out; }
        LocalDate ws = (LocalDate) st.get()[1];
        out.put("begin", Week.begin(ws));
        out.put("end", Week.end(ws));
        out.put("top", db.sql("""
                SELECT r.account_id, r.total_points, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.role, c.game_rank,
                       a.char_image_id, a.char_nw, a.char_nh, a.char_s, a.char_x, a.char_y
                FROM weekly_result r JOIN account a ON a.id = r.account_id LEFT JOIN game_character c ON c.id = a.character_id
                WHERE r.settlement_id = ? AND r.total_points > 0
                ORDER BY r.total_points DESC, r.power_rank ASC LIMIT 3
                """).param(st.get()[0]).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("place", i + 1);
                    m.put("accountId", rs.getLong("account_id"));
                    m.put("name", rs.getString("name"));
                    m.put("roleLabel", Roles.publicLabel(rs.getString("role"), rs.getString("game_rank")));
                    m.put("points", rs.getInt("total_points"));
                    long fid = rs.getLong("char_image_id");
                    m.put("charImage", rs.wasNull() ? null : MemberService.charImage(fid, (Integer) rs.getObject("char_nw"),
                            (Integer) rs.getObject("char_nh"), (Double) rs.getObject("char_s"), (Double) rs.getObject("char_x"), (Double) rs.getObject("char_y")));
                    return m;
                }).list());
        return out;
    }
}
