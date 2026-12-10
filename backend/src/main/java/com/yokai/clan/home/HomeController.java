package com.yokai.clan.home;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yokai.clan.common.AppProperties;
import com.yokai.clan.member.MemberService;
import com.yokai.clan.schedule.EventController;
import com.yokai.clan.weekly.WeeklyService;

/** 메인 화면에 필요한 것을 한 번에 */
@RestController
public class HomeController {
    private final MemberService members;
    private final WeeklyService weekly;
    private final EventController events;
    private final AppProperties props;
    private final JdbcClient db;

    public HomeController(MemberService members, WeeklyService weekly, EventController events,
                          AppProperties props, JdbcClient db) {
        this.members = members;
        this.weekly = weekly;
        this.events = events;
        this.props = props;
        this.db = db;
    }

    @GetMapping("/api/home")
    public Map<String, Object> home() {
        List<Map<String, Object>> all = members.activeMembers();
        Map<String, Object> m = new LinkedHashMap<>();
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("memberCount", all.size());
        stats.put("topPower", all.stream().mapToLong(x -> ((Number) x.get("power")).longValue()).max().orElse(0));
        stats.put("foundedAt", props.foundedAt() == null || props.foundedAt().isBlank() ? null : props.foundedAt());
        stats.put("master", all.stream().filter(x -> "MASTER".equals(x.get("role"))).map(x -> x.get("nickname")).findFirst().orElse(null));
        m.put("stats", stats);
        m.put("mvp", weekly.mvp());
        m.put("notices", db.sql("""
                SELECT id, title, category, pinned, created_at FROM post WHERE category = '공지' OR pinned
                ORDER BY pinned DESC, id DESC LIMIT 5
                """).query((rs, i) -> {
                    Map<String, Object> n = new LinkedHashMap<>();
                    n.put("id", rs.getLong("id"));
                    n.put("title", rs.getString("title"));
                    n.put("tag", rs.getBoolean("pinned") ? "필독" : rs.getString("category"));
                    n.put("createdAt", rs.getObject("created_at", java.time.OffsetDateTime.class).toInstant());
                    return n;
                }).list());
        m.put("events", events.upcoming(3));
        m.put("members", all.subList(0, Math.min(8, all.size())));
        return m;
    }
}
