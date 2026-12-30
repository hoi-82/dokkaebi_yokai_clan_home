package com.yokai.clan.weekly;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

import com.yokai.clan.common.Roles;
import com.yokai.clan.weekly.WeeklyService.Content;

/**
 * 콘텐츠 참여 관리: 확정된 최근 4주의 콘텐츠별 참여 기록.
 * 칸 하나는 한 주의 한 콘텐츠다. o 참여 · x 미참 · - 기록 없음(그 주에 결과 캡처가 하나도 없음) · 공백 가입 전(그 주 정산에 없었거나 처음 들어온 주).
 * 결과 캡처가 올라온 회차 중 한 번이라도 참여했으면 참여, 모두 미참여 · 분신이면 미참이다.
 * 가장 최근 주부터 거꾸로 세어 미참이 2주 이상 이어지면(기록 없는 주는 건너뜀) 알린다.
 */
@Service
public class ParticipationService {
    public static final int WEEKS = 4;
    public static final int FLAG_STREAK = 2;
    private static final DateTimeFormatter MD = DateTimeFormatter.ofPattern("MM.dd");

    private final JdbcClient db;
    private final WeeklyService weekly;

    public ParticipationService(JdbcClient db, WeeklyService weekly) {
        this.db = db;
        this.weekly = weekly;
    }

    record Week(long id, LocalDate start) {}

    record Person(long id, String name, String role, boolean unreg) {}

    /** 미참이 이어진 주 수. 최근 주부터 세고, 기록 없는 주(-)는 건너뛴다. */
    public static int streak(String weeks) {
        int n = 0;
        for (int i = weeks.length() - 1; i >= 0; i--) {
            char c = weeks.charAt(i);
            if (c == '-') continue;
            if (c == 'x') n++;
            else break;
        }
        return n;
    }

    public Map<String, Object> view() {
        List<Week> weeks = new ArrayList<>(db.sql("SELECT id, week_start FROM weekly_settlement WHERE status = 'CONFIRMED' ORDER BY week_start DESC LIMIT ?")
                .param(WEEKS).query((rs, i) -> new Week(rs.getLong(1), rs.getObject(2, LocalDate.class))).list());
        Collections.reverse(weeks);

        List<Person> people = db.sql("""
                SELECT a.id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.role, c.game_rank, a.status
                FROM account a LEFT JOIN game_character c ON c.id = a.character_id
                WHERE a.status IN ('ACTIVE', 'UNREG')
                """).query((rs, i) -> new Person(rs.getLong("id"), rs.getString("name"),
                        Roles.publicRole(rs.getString("role"), rs.getString("game_rank")), "UNREG".equals(rs.getString("status")))).list();

        // 처음 정산에 들어온 주 (그 주는 세지 않는다)
        Map<Long, LocalDate> first = new HashMap<>();
        db.sql("""
                SELECT r.account_id, min(s.week_start) FROM weekly_result r JOIN weekly_settlement s ON s.id = r.settlement_id
                WHERE s.status = 'CONFIRMED' GROUP BY r.account_id
                """).query((rs, i) -> first.put(rs.getLong(1), rs.getObject(2, LocalDate.class))).list();

        Map<Long, Map<String, StringBuilder>> cells = new HashMap<>();
        for (Person p : people) {
            Map<String, StringBuilder> m = new LinkedHashMap<>();
            for (Content c : WeeklyService.CONTENTS) m.put(c.key(), new StringBuilder());
            cells.put(p.id(), m);
        }
        for (Week w : weeks) {
            Set<Long> in = new HashSet<>(db.sql("SELECT account_id FROM weekly_result WHERE settlement_id = ?").param(w.id())
                    .query((rs, i) -> rs.getLong(1)).list());
            WeeklyService.Board bd = weekly.board(w.id());
            for (Content c : WeeklyService.CONTENTS) {
                int n = bd.n(c);
                boolean any = false;
                for (int no = 1; no <= n; no++) any |= bd.captured(c, no);
                for (Person p : people) {
                    char ch;
                    if (!in.contains(p.id()) || w.start().equals(first.get(p.id()))) ch = ' ';
                    else if (!any) ch = '-';
                    else {
                        boolean came = false;
                        for (int no = 1; no <= n; no++) if (bd.captured(c, no) && "in".equals(bd.mark(c, no, p.id()))) came = true;
                        ch = came ? 'o' : 'x';
                    }
                    cells.get(p.id()).get(c.key()).append(ch);
                }
            }
        }

        List<Map<String, Object>> rows = new ArrayList<>();
        for (Person p : people) {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("accountId", p.id());
            r.put("name", p.name());
            r.put("unreg", p.unreg());
            r.put("role", p.role());
            r.put("roleLabel", Roles.label(p.role()));
            Map<String, String> ws = new LinkedHashMap<>();
            Map<String, Integer> st = new LinkedHashMap<>();
            List<String> flagged = new ArrayList<>();
            cells.get(p.id()).forEach((k, sb) -> {
                ws.put(k, sb.toString());
                int s = streak(sb.toString());
                st.put(k, s);
                if (s >= FLAG_STREAK) flagged.add(k);
            });
            r.put("weeks", ws);
            r.put("streaks", st);
            r.put("flagged", flagged);
            rows.add(r);
        }
        rows.sort(Comparator.<Map<String, Object>>comparingInt(r -> ((List<?>) r.get("flagged")).isEmpty() ? 1 : 0)
                .thenComparing(r -> String.valueOf(r.get("name"))));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("weeks", weeks.stream().map(w -> Map.of("weekStart", w.start(), "label", w.start().format(MD))).toList());
        out.put("basis", weeks.isEmpty() ? null : weeks.get(weeks.size() - 1).start().format(MD) + " 주간("
                + weeks.get(weeks.size() - 1).start().plusDays(7).format(MD) + " 05:00 마감)까지 확정된 기록 기준");
        out.put("contents", WeeklyService.CONTENTS.stream().map(c -> Map.of("key", c.key(), "name", c.name())).toList());
        out.put("rows", rows);
        out.put("flaggedCount", rows.stream().filter(r -> !((List<?>) r.get("flagged")).isEmpty()).count());
        return out;
    }

    /** 2주 연속 미참이 있는 문파원 수 (관리 메뉴 알림) */
    public int flaggedCount() {
        return ((Number) view().get("flaggedCount")).intValue();
    }
}
