package com.yokai.clan.weekly;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.Week;

@RestController
public class WeeklyController {
    private final WeeklyService weekly;
    private final ParticipationService participation;
    private final CurrentUser current;

    public WeeklyController(WeeklyService weekly, ParticipationService participation, CurrentUser current) {
        this.weekly = weekly;
        this.participation = participation;
        this.current = current;
    }

    /** 콘텐츠 참여 관리: 확정된 최근 4주 */
    @GetMapping("/api/admin/participation")
    public Map<String, Object> participation() {
        current.requireAdmin();
        return participation.view();
    }

    /** 기본은 방금 끝난 주(정산 대상) */
    @GetMapping("/api/admin/weekly")
    public Map<String, Object> view(@RequestParam(required = false) LocalDate weekStart) {
        current.requireAdmin();
        LocalDate ws = weekStart != null ? weekStart : Week.startOf(Instant.now()); // 기본은 이번 주
        return weekly.view(ws);
    }

    public record Attempts(String content, int attempts) {}

    @PutMapping("/api/admin/weekly/{weekStart}/attempts")
    public Map<String, Object> attempts(@PathVariable LocalDate weekStart, @RequestBody Attempts req) {
        current.requireAdmin();
        weekly.setAttempts(weekStart, req.content(), req.attempts());
        return weekly.view(weekStart);
    }

    public record Absence(long accountId, String content, Integer attempt, boolean absent) {}

    @PutMapping("/api/admin/weekly/{weekStart}/absence")
    public Map<String, Object> absence(@PathVariable LocalDate weekStart, @RequestBody Absence req) {
        current.requireAdmin();
        weekly.setMark(weekStart, req.accountId(), req.content(), req.attempt() == null ? 1 : req.attempt(), req.absent());
        return weekly.view(weekStart);
    }

    /** 결과 캡처 한 장 읽기: 콘텐츠별 이름을 맞춰 돌려준다 (아직 넣지 않음) */
    @PostMapping(value = "/api/admin/weekly/{weekStart}/capture/read", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, Object> readCapture(@PathVariable LocalDate weekStart, @RequestParam MultipartFile image) {
        Account me = current.requireAdmin();
        return weekly.readCapture(weekStart, image, me.id());
    }

    /** 읽은 캡처를 1회차에 넣기 */
    @PostMapping("/api/admin/weekly/{weekStart}/capture/apply")
    public Map<String, Object> applyCapture(@PathVariable LocalDate weekStart, @RequestBody WeeklyService.CaptureApply req) {
        current.requireAdmin();
        weekly.applyCapture(weekStart, req);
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
