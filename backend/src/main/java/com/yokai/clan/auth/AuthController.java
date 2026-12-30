package com.yokai.clan.auth;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.AppProperties;
import com.yokai.clan.common.Roles;
import com.yokai.clan.weekly.ParticipationService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final CurrentUser current;
    private final AccountRepository accounts;
    private final AppProperties props;
    private final SecurityContextRepository repo;
    private final JdbcClient db;
    private final ParticipationService participation;

    public AuthController(CurrentUser current, AccountRepository accounts, AppProperties props,
                          SecurityContextRepository repo, JdbcClient db, ParticipationService participation) {
        this.participation = participation;
        this.current = current;
        this.accounts = accounts;
        this.props = props;
        this.repo = repo;
        this.db = db;
    }

    /** 로그인 상태. 비로그인이면 loggedIn=false */
    @GetMapping("/me")
    public Map<String, Object> me() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("devLogin", props.devLogin());
        var acc = current.get();
        if (acc.isEmpty()) {
            m.put("loggedIn", false);
            return m;
        }
        Account a = acc.get();
        m.put("loggedIn", true);
        m.put("id", a.id());
        m.put("discordName", a.discordName());
        m.put("discordId", a.discordId());
        m.put("avatarUrl", a.avatarUrl());
        m.put("status", a.status());
        m.put("role", a.role());
        m.put("roleLabel", a.active() ? Roles.label(a.role()) : (Roles.PENDING.equals(a.status()) ? "승인 대기" : "비회원"));
        m.put("nickname", a.nickname());
        m.put("points", a.points());
        m.put("isAdmin", a.admin());
        m.put("canBus", a.canBus());
        if (a.admin()) {
            // 관리 메뉴 옆 알림 숫자: 2주 연속 미참이 있는 문파원 수
            int n = 0;
            try { n = participation.flaggedCount(); } catch (RuntimeException ignored) { }
            m.put("participationAlert", n);
        }
        return m;
    }

    public record DevLoginRequest(String discordId, String name, String role, String status) {}

    /** 개발용: 디스코드 없이 로그인한다. app.dev-login=true 일 때만 열린다. */
    @PostMapping("/dev-login")
    public Map<String, Object> devLogin(@RequestBody DevLoginRequest req, HttpServletRequest request, HttpServletResponse response) {
        if (!props.devLogin()) throw ApiException.notFound("없는 주소입니다.");
        if (req.discordId() == null || req.discordId().isBlank()) throw ApiException.bad("discordId가 필요합니다.");
        String name = req.name() == null || req.name().isBlank() ? "dev-" + req.discordId() : req.name();
        Account a = accounts.upsertFromDiscord(req.discordId(), name, null, props.bootstrapIds().contains(req.discordId()));
        if (req.role() != null || req.status() != null) {
            String role = req.role() == null ? a.role() : req.role();
            String status = req.status() == null ? a.status() : req.status();
            if (!List.of("SUPER", "MASTER", "VICE_MASTER", "DRIVER", "MEMBER").contains(role)) throw ApiException.bad("role 값 오류");
            if (!List.of("GUEST", "PENDING", "ACTIVE").contains(status)) throw ApiException.bad("status 값 오류");
            db.sql("UPDATE account SET role = ?, status = ?, nickname = COALESCE(nickname, ?), joined_at = CASE WHEN ? = 'ACTIVE' THEN COALESCE(joined_at, now()) ELSE joined_at END WHERE id = ?")
                    .params(role, status, name, status, a.id()).update();
        }
        var token = UsernamePasswordAuthenticationToken.authenticated(req.discordId(), null, List.of());
        SecurityContext ctx = SecurityContextHolder.createEmptyContext();
        ctx.setAuthentication(token);
        SecurityContextHolder.setContext(ctx);
        repo.saveContext(ctx, request, response);
        return me();
    }
}
