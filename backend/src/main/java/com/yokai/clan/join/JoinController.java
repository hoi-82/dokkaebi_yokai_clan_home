package com.yokai.clan.join;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.common.Roles;
import com.yokai.clan.member.UnregAccounts;

@RestController
public class JoinController {
    private final JdbcClient db;
    private final CurrentUser current;
    private final UnregAccounts unreg;

    public JoinController(JdbcClient db, CurrentUser current, UnregAccounts unreg) {
        this.unreg = unreg;
        this.db = db;
        this.current = current;
    }

    private Map<String, Object> row(java.sql.ResultSet rs) throws java.sql.SQLException {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", rs.getLong("id"));
        m.put("accountId", rs.getLong("account_id"));
        m.put("nickname", rs.getString("nickname"));
        m.put("power", rs.getObject("power"));
        m.put("referrer", rs.getString("referrer"));
        String t = rs.getString("play_time");
        m.put("times", t == null || t.isBlank() ? List.of() : List.of(t.split(",")));
        m.put("message", rs.getString("message"));
        m.put("status", rs.getString("status"));
        m.put("createdAt", Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
        m.put("decidedAt", Fmt.instant(rs.getObject("decided_at", OffsetDateTime.class)));
        m.put("discordName", rs.getString("discord_name"));
        m.put("discordId", rs.getString("discord_id"));
        String av = rs.getString("discord_avatar");
        m.put("avatarUrl", av == null || av.isBlank() ? null : "https://cdn.discordapp.com/avatars/" + rs.getString("discord_id") + "/" + av + ".png?size=64");
        return m;
    }

    private static final String APP_SELECT = """
            SELECT j.*, a.discord_name, a.discord_id, a.discord_avatar FROM join_application j JOIN account a ON a.id = j.account_id
            """;

    @GetMapping("/api/join/me")
    public Map<String, Object> mine() {
        Account me = current.require();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("status", me.status());
        m.put("application", db.sql(APP_SELECT + " WHERE j.account_id = ? AND j.status = 'PENDING' ORDER BY j.id DESC LIMIT 1")
                .param(me.id()).query((rs, i) -> row(rs)).optional().orElse(null));
        return m;
    }

    public record Apply(@NotBlank @Size(max = 40) String nickname, @NotNull @Positive Long power,
                        @Size(max = 40) String referrer, List<String> times, @Size(max = 2000) String message,
                        boolean agree) {}

    private static final List<String> TIMES = List.of("평일 낮", "평일 저녁", "평일 심야", "주말 낮", "주말 저녁");

    /** 신청서 제출(이미 낸 신청서가 있으면 수정) */
    @PostMapping("/api/join")
    @Transactional
    public Map<String, Object> apply(@Valid @RequestBody Apply req) {
        Account me = current.require();
        if (me.active()) throw ApiException.conflict("이미 문파원입니다.");
        if (!req.agree()) throw ApiException.bad("문파 규칙에 동의해 주세요.");
        List<String> times = req.times() == null ? List.of() : req.times().stream().filter(TIMES::contains).distinct().toList();
        String t = String.join(",", times);
        int n = db.sql("""
                UPDATE join_application SET nickname = ?, power = ?, referrer = ?, play_time = ?, message = ?
                WHERE account_id = ? AND status = 'PENDING'
                """).params(req.nickname().trim(), req.power(), blank(req.referrer()), t, blank(req.message()), me.id()).update();
        if (n == 0) {
            db.sql("INSERT INTO join_application (account_id, nickname, power, referrer, play_time, message) VALUES (?, ?, ?, ?, ?, ?)")
                    .params(me.id(), req.nickname().trim(), req.power(), blank(req.referrer()), t, blank(req.message())).update();
        }
        db.sql("UPDATE account SET status = 'PENDING' WHERE id = ?").param(me.id()).update();
        return mine();
    }

    @DeleteMapping("/api/join/me")
    @Transactional
    public Map<String, Object> cancel() {
        Account me = current.require();
        if (me.active()) throw ApiException.conflict("이미 문파원입니다.");
        db.sql("UPDATE join_application SET status = 'CANCELLED', decided_at = now() WHERE account_id = ? AND status = 'PENDING'")
                .param(me.id()).update();
        db.sql("UPDATE account SET status = 'GUEST' WHERE id = ?").param(me.id()).update();
        return mine();
    }

    // ── 운영진 ──

    @GetMapping("/api/admin/applications")
    public List<Map<String, Object>> list() {
        current.requireAdmin();
        return db.sql(APP_SELECT + " WHERE j.status = 'PENDING' OR j.decided_at > now() - interval '14 days' ORDER BY j.status = 'PENDING' DESC, j.id DESC")
                .query((rs, i) -> {
                    Map<String, Object> m = row(rs);
                    m.put("discordName", rs.getString("discord_name"));
                    String av = rs.getString("discord_avatar");
                    m.put("avatarUrl", av == null || av.isBlank() ? null : "https://cdn.discordapp.com/avatars/" + rs.getString("discord_id") + "/" + av + ".png?size=64");
                    return m;
                }).list();
    }

    /** 승인: 문파원으로 바꾸고, 같은 닉네임의 미연결 기록이 있으면 바로 연결한다. */
    @PostMapping("/api/admin/applications/{id}/approve")
    @Transactional
    public Map<String, Object> approve(@PathVariable long id) {
        Account admin = current.requireAdmin();
        var app = db.sql("SELECT account_id, nickname, power FROM join_application WHERE id = ? AND status = 'PENDING'").param(id)
                .query((rs, i) -> new Object[]{rs.getLong(1), rs.getString(2), rs.getLong(3)}).optional()
                .orElseThrow(() -> ApiException.notFound("대기 중인 신청서가 없습니다."));
        long accountId = (Long) app[0];
        String nick = (String) app[1];
        Long charId = db.sql("""
                SELECT c.id FROM game_character c
                WHERE c.nickname = ? AND c.merged_into IS NULL
                  AND NOT EXISTS (SELECT 1 FROM account a WHERE a.character_id = c.id AND a.id <> ? AND a.discord_id IS NOT NULL)
                ORDER BY c.active DESC, c.last_seen_at DESC LIMIT 1
                """).params(nick, accountId).query(Long.class).optional().orElse(null);
        // 미가입으로 쌓인 포인트 · 기록을 이 계정으로 옮긴다
        if (charId != null) unreg.absorbInto(charId, accountId);
        db.sql("""
                UPDATE account SET status = 'ACTIVE', role = CASE WHEN role = 'SUPER' THEN role ELSE 'MEMBER' END,
                    nickname = ?, declared_power = ?, joined_at = now(), character_id = COALESCE(?, character_id)
                WHERE id = ?
                """).params(nick, app[2], charId, accountId).update();
        if (charId != null) {
            String rank = db.sql("SELECT game_rank FROM game_character WHERE id = ?").param(charId).query(String.class).single();
            String role = db.sql("SELECT role FROM account WHERE id = ?").param(accountId).query(String.class).single();
            db.sql("UPDATE account SET role = ? WHERE id = ?").params(Roles.fromGameRank(rank, role), accountId).update();
        }
        db.sql("UPDATE join_application SET status = 'APPROVED', decided_by = ?, decided_at = now() WHERE id = ?")
                .params(admin.id(), id).update();
        return Map.of("ok", true, "linked", charId != null);
    }

    @PostMapping("/api/admin/applications/{id}/reject")
    @Transactional
    public Map<String, Object> reject(@PathVariable long id) {
        Account admin = current.requireAdmin();
        Long accountId = db.sql("SELECT account_id FROM join_application WHERE id = ? AND status = 'PENDING'").param(id)
                .query(Long.class).optional().orElseThrow(() -> ApiException.notFound("대기 중인 신청서가 없습니다."));
        db.sql("UPDATE join_application SET status = 'REJECTED', decided_by = ?, decided_at = now() WHERE id = ?").params(admin.id(), id).update();
        db.sql("UPDATE account SET status = 'GUEST' WHERE id = ? AND status = 'PENDING'").param(accountId).update();
        return Map.of("ok", true);
    }

    private static String blank(String s) { return s == null || s.isBlank() ? null : s.trim(); }
}
