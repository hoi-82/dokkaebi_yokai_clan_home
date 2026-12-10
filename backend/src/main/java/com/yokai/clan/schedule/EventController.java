package com.yokai.clan.schedule;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.YearMonth;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.common.Week;

/** 일정: 레이드 · 문파전 · 친목은 직접 등록, 레이드 버스는 운행표에서 자동으로 들어온다. */
@RestController
public class EventController {
    public static final List<String> CATEGORIES = List.of("레이드", "문파전", "친목");

    private final JdbcClient db;
    private final CurrentUser current;

    public EventController(JdbcClient db, CurrentUser current) {
        this.db = db;
        this.current = current;
    }

    record Ev(long id, String title, String category, Instant startsAt, String memo, boolean weekly) {}

    private List<Ev> stored() {
        return db.sql("SELECT * FROM event ORDER BY starts_at").query((rs, i) -> new Ev(rs.getLong("id"), rs.getString("title"),
                rs.getString("category"), Fmt.instant(rs.getObject("starts_at", OffsetDateTime.class)), rs.getString("memo"),
                rs.getBoolean("weekly"))).list();
    }

    /** from 이상 to 미만 기간의 일정 (매주 반복 일정 펼침 + 버스) */
    public List<Map<String, Object>> between(Instant from, Instant to) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Ev e : stored()) {
            if (!e.weekly()) {
                if (!e.startsAt().isBefore(from) && e.startsAt().isBefore(to)) out.add(item(e, e.startsAt()));
                continue;
            }
            ZonedDateTime t = e.startsAt().atZone(Week.KST);
            while (t.toInstant().isBefore(from)) t = t.plusWeeks(1);
            for (; t.toInstant().isBefore(to); t = t.plusWeeks(1)) out.add(item(e, t.toInstant()));
        }
        db.sql("""
                SELECT b.id, b.title, b.depart_at, b.seats,
                  (SELECT string_agg(COALESCE(c.nickname, a.nickname, a.discord_name), ', ' ORDER BY a.id)
                     FROM bus_driver d JOIN account a ON a.id = d.account_id LEFT JOIN game_character c ON c.id = a.character_id WHERE d.bus_id = b.id) AS drivers
                FROM bus b WHERE (b.status IS NULL OR b.status <> 'CANCELLED') AND b.depart_at >= ? AND b.depart_at < ?
                """).params(Fmt.ts(from), Fmt.ts(to)).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", "bus-" + rs.getLong("id"));
                    m.put("busId", rs.getLong("id"));
                    m.put("category", "레이드 버스");
                    m.put("title", rs.getString("title") + " 버스");
                    m.put("at", Fmt.instant(rs.getObject("depart_at", OffsetDateTime.class)));
                    m.put("memo", "기사 " + (rs.getString("drivers") == null ? "-" : rs.getString("drivers")));
                    m.put("weekly", false);
                    return out.add(m);
                }).list();
        out.sort(Comparator.comparing(m -> (Instant) m.get("at")));
        return out;
    }

    private Map<String, Object> item(Ev e, Instant at) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", "ev-" + e.id() + "-" + at.getEpochSecond());
        m.put("eventId", e.id());
        m.put("category", e.category());
        m.put("title", e.title());
        m.put("at", at);
        m.put("memo", e.memo());
        m.put("weekly", e.weekly());
        return m;
    }

    @GetMapping("/api/events")
    public List<Map<String, Object>> month(@RequestParam(required = false) String month) {
        YearMonth ym = month == null ? YearMonth.now(Week.KST) : YearMonth.parse(month);
        Instant from = ym.atDay(1).atStartOfDay(Week.KST).toInstant();
        Instant to = ym.plusMonths(1).atDay(1).atStartOfDay(Week.KST).toInstant();
        return between(from, to);
    }

    @GetMapping("/api/events/upcoming")
    public List<Map<String, Object>> upcoming(@RequestParam(defaultValue = "3") int limit) {
        Instant now = Instant.now();
        var all = between(now, LocalDate.now(Week.KST).plusDays(45).atStartOfDay(Week.KST).toInstant());
        return all.subList(0, Math.min(Math.max(1, limit), all.size()));
    }

    public record EventRequest(@NotBlank @Size(max = 100) String title, @NotBlank String category,
                               @NotNull Instant startsAt, @Size(max = 200) String memo, boolean weekly) {}

    @PostMapping("/api/events")
    public Map<String, Object> create(@Valid @RequestBody EventRequest req) {
        Account me = current.requireAdmin();
        if (!CATEGORIES.contains(req.category())) throw ApiException.bad("없는 분류입니다.");
        long id = db.sql("INSERT INTO event (title, category, starts_at, memo, weekly, created_by) VALUES (?, ?, ?, ?, ?, ?) RETURNING id")
                .params(req.title().trim(), req.category(), Fmt.ts(req.startsAt()), req.memo(), req.weekly(), me.id()).query(Long.class).single();
        return Map.of("id", id);
    }

    @PutMapping("/api/events/{id}")
    public Map<String, Object> update(@PathVariable long id, @Valid @RequestBody EventRequest req) {
        current.requireAdmin();
        if (!CATEGORIES.contains(req.category())) throw ApiException.bad("없는 분류입니다.");
        int n = db.sql("UPDATE event SET title = ?, category = ?, starts_at = ?, memo = ?, weekly = ? WHERE id = ?")
                .params(req.title().trim(), req.category(), Fmt.ts(req.startsAt()), req.memo(), req.weekly(), id).update();
        if (n == 0) throw ApiException.notFound("일정을 찾을 수 없습니다.");
        return Map.of("id", id);
    }

    @DeleteMapping("/api/events/{id}")
    public Map<String, Object> delete(@PathVariable long id) {
        current.requireAdmin();
        db.sql("DELETE FROM event WHERE id = ?").param(id).update();
        return Map.of("ok", true);
    }
}
