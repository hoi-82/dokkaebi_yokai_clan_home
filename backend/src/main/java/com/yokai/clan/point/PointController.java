package com.yokai.clan.point;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;

@RestController
public class PointController {
    private final PointService points;
    private final CurrentUser current;
    private final JdbcClient db;

    public PointController(PointService points, CurrentUser current, JdbcClient db) {
        this.points = points;
        this.current = current;
        this.db = db;
    }

    @GetMapping("/api/me/points")
    public Map<String, Object> mine() {
        Account me = current.requireActive();
        return Map.of("points", me.points(), "log", points.log(me.id(), 30));
    }

    @GetMapping("/api/admin/points")
    public List<Map<String, Object>> log() {
        current.requireAdmin();
        return points.log(null, 100);
    }

    public record Adjust(@NotNull Long accountId, @NotNull BigDecimal amount, @NotBlank @Size(max = 200) String reason) {}

    /** 운영진 수동 지급 · 차감 (사유 필수) */
    @PostMapping("/api/admin/points")
    public Map<String, Object> adjust(@Valid @RequestBody Adjust req) {
        Account me = current.requireAdmin();
        if (req.amount().signum() == 0) throw ApiException.bad("0P는 지급할 수 없습니다.");
        if (req.amount().scale() > 2) throw ApiException.bad("포인트는 소수점 둘째 자리까지 적을 수 있습니다.");
        long n = db.sql("SELECT count(*) FROM account WHERE id = ? AND status IN ('ACTIVE', 'UNREG')").param(req.accountId()).query(Long.class).single();
        if (n == 0) throw ApiException.notFound("문파원을 찾을 수 없습니다.");
        points.add(req.accountId(), req.amount(), PointService.MANUAL, req.reason().trim(), null, me.id(), true);
        return Map.of("ok", true);
    }
}
