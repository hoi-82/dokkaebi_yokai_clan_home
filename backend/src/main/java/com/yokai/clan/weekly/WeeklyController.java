package com.yokai.clan.weekly;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.Week;

@RestController
public class WeeklyController {
    private final WeeklyService weekly;
    private final CurrentUser current;

    public WeeklyController(WeeklyService weekly, CurrentUser current) {
        this.weekly = weekly;
        this.current = current;
    }

    /** 기본은 방금 끝난 주(정산 대상) */
    @GetMapping("/api/admin/weekly")
    public Map<String, Object> view(@RequestParam(required = false) LocalDate weekStart) {
        current.requireAdmin();
        LocalDate ws = weekStart != null ? weekStart : Week.startOf(Instant.now()).minusDays(7);
        return weekly.view(ws);
    }

    public record Absence(long accountId, String content, boolean absent) {}

    @PutMapping("/api/admin/weekly/{weekStart}/absence")
    public Map<String, Object> absence(@PathVariable LocalDate weekStart, @RequestBody Absence req) {
        current.requireAdmin();
        weekly.setAbsent(weekStart, req.accountId(), req.content(), req.absent());
        return weekly.view(weekStart);
    }

    @PostMapping("/api/admin/weekly/{weekStart}/reset/{content}")
    public Map<String, Object> reset(@PathVariable LocalDate weekStart, @PathVariable String content) {
        current.requireAdmin();
        weekly.resetContent(weekStart, content);
        return weekly.view(weekStart);
    }

    @PostMapping("/api/admin/weekly/{weekStart}/confirm")
    public Map<String, Object> confirm(@PathVariable LocalDate weekStart) {
        Account me = current.requireAdmin();
        weekly.confirm(weekStart, me.id());
        return weekly.view(weekStart);
    }
}
