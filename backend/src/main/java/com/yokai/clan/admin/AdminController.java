package com.yokai.clan.admin;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.AppProperties;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.common.Roles;
import com.yokai.clan.sync.OcrService;
import com.yokai.clan.sync.SyncService;

/** 관리 화면: 전투력 동기화 · 기록 매칭 · 도술 현황 · 문파원 권한 */
@RestController
public class AdminController {
    private final JdbcClient db;
    private final CurrentUser current;
    private final SyncService sync;
    private final AppProperties props;

    public AdminController(JdbcClient db, CurrentUser current, SyncService sync, AppProperties props) {
        this.db = db;
        this.current = current;
        this.sync = sync;
        this.props = props;
    }

    // ── 전투력 동기화 ──

    @PostMapping("/api/admin/sync")
    public Map<String, Object> upload(@RequestPart("files") List<MultipartFile> images) {
        Account me = current.requireAdmin();
        return sync.upload(images, me.id());
    }

    /** 검토 중인 초안에 캡처 추가 (한 장씩) */
    @PostMapping("/api/admin/sync/{id}/files")
    public Map<String, Object> append(@PathVariable long id, @RequestPart("files") List<MultipartFile> images) {
        Account me = current.requireAdmin();
        return sync.append(id, images, me.id());
    }

    /** DB 사용량 (무료 1GB를 넘으면 DB가 멈추므로 관리 화면에 표시) */
    @GetMapping("/api/admin/stats")
    public Map<String, Object> stats() {
        current.requireAdmin();
        long bytes = db.sql("SELECT pg_database_size(current_database())").query(Long.class).single();
        long images = db.sql("SELECT COALESCE(sum(size_bytes), 0) FROM stored_file WHERE deleted_at IS NULL").query(Long.class).single();
        int limitMb = props.dbLimitMb() > 0 ? props.dbLimitMb() : 1024;
        return Map.of("dbBytes", bytes, "imageBytes", images, "limitBytes", (long) limitMb * 1024 * 1024);
    }

    @GetMapping("/api/admin/sync")
    public Map<String, Object> latest() {
        current.requireAdmin();
        Map<String, Object> m = new LinkedHashMap<>();
        Long draft = db.sql("SELECT id FROM sync_batch WHERE status = 'DRAFT' ORDER BY id DESC LIMIT 1").query(Long.class).optional().orElse(null);
        m.put("draft", draft == null ? null : sync.draft(draft));
        m.put("history", sync.history());
        return m;
    }

    @GetMapping("/api/admin/sync/{id}")
    public Map<String, Object> draft(@PathVariable long id) {
        current.requireAdmin();
        return sync.draft(id);
    }

    @PostMapping("/api/admin/sync/{id}/confirm")
    public Map<String, Object> confirm(@PathVariable long id, @RequestBody SyncService.ConfirmRequest req) {
        Account me = current.requireAdmin();
        return sync.confirm(id, req, me.id());
    }

    @PostMapping("/api/admin/sync/{id}/discard")
    public Map<String, Object> discard(@PathVariable long id) {
        current.requireAdmin();
        sync.discard(id);
        return Map.of("ok", true);
    }

    // ── 기록 매칭 ──

    /** 미연결 기록(계정 없는 캐릭터)과 연결 안 된 문파원 계정 */
    @GetMapping("/api/admin/matching")
    public Map<String, Object> matching() {
        current.requireAdmin();
        var chars = db.sql("""
                SELECT c.id, c.nickname, c.game_rank, c.power, c.first_seen_at, c.record_count, c.active
                FROM game_character c
                WHERE c.merged_into IS NULL AND NOT EXISTS (SELECT 1 FROM account a WHERE a.character_id = c.id)
                ORDER BY c.active DESC, c.power DESC
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("nickname", rs.getString("nickname"));
                    m.put("gameRank", rs.getString("game_rank"));
                    m.put("power", rs.getLong("power"));
                    m.put("firstSeenAt", Fmt.instant(rs.getObject("first_seen_at", OffsetDateTime.class)));
                    m.put("recordCount", rs.getInt("record_count"));
                    m.put("active", rs.getBoolean("active"));
                    return m;
                }).list();
        var linkedNames = db.sql("SELECT c.nickname FROM account a JOIN game_character c ON c.id = a.character_id").query(String.class).list();
        var accounts = db.sql("""
                SELECT a.id, a.discord_name, a.nickname, a.joined_at FROM account a
                WHERE a.status = 'ACTIVE' AND a.character_id IS NULL ORDER BY a.joined_at DESC NULLS LAST
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("discordName", rs.getString("discord_name"));
                    String nick = rs.getString("nickname");
                    m.put("nickname", nick);
                    m.put("joinedAt", Fmt.instant(rs.getObject("joined_at", OffsetDateTime.class)));
                    // 비슷한 기록 힌트
                    String hint = null;
                    boolean taken = false;
                    double best = 0;
                    for (var c : chars) {
                        double s = OcrService.similarity(nick == null ? "" : nick, (String) c.get("nickname"));
                        if (s > best && s >= 0.5) { best = s; hint = (String) c.get("nickname"); taken = false; }
                    }
                    for (String n : linkedNames) {
                        double s = OcrService.similarity(nick == null ? "" : nick, n);
                        if (s > best && s >= 0.5) { best = s; hint = n; taken = true; }
                    }
                    m.put("hint", hint);
                    m.put("hintTaken", taken);
                    return m;
                }).list();
        var targets = db.sql("""
                SELECT c.id, c.nickname, c.active, a.id IS NOT NULL AS linked FROM game_character c
                LEFT JOIN account a ON a.character_id = c.id
                WHERE c.merged_into IS NULL ORDER BY c.nickname
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("nickname", rs.getString("nickname"));
                    m.put("active", rs.getBoolean("active"));
                    m.put("linked", rs.getBoolean("linked"));
                    return m;
                }).list();
        return Map.of("characters", chars, "accounts", accounts, "targets", targets);
    }

    public record LinkRequest(long characterId, long accountId) {}

    @PostMapping("/api/admin/matching/link")
    @Transactional
    public Map<String, Object> link(@RequestBody LinkRequest req) {
        current.requireAdmin();
        if (db.sql("SELECT count(*) FROM account WHERE character_id = ?").param(req.characterId()).query(Long.class).single() > 0)
            throw ApiException.conflict("이미 다른 계정과 연결된 기록입니다.");
        var c = db.sql("SELECT nickname, game_rank FROM game_character WHERE id = ? AND merged_into IS NULL").param(req.characterId())
                .query((rs, i) -> new String[]{rs.getString(1), rs.getString(2)}).optional()
                .orElseThrow(() -> ApiException.notFound("기록을 찾을 수 없습니다."));
        String role = db.sql("SELECT role FROM account WHERE id = ? AND status = 'ACTIVE'").param(req.accountId()).query(String.class).optional()
                .orElseThrow(() -> ApiException.notFound("계정을 찾을 수 없습니다."));
        db.sql("UPDATE account SET character_id = ?, nickname = ?, role = ? WHERE id = ?")
                .params(req.characterId(), c[0], Roles.fromGameRank(c[1], role), req.accountId()).update();
        return Map.of("ok", true);
    }

    @PostMapping("/api/admin/matching/unlink/{accountId}")
    public Map<String, Object> unlink(@PathVariable long accountId) {
        current.requireAdmin();
        db.sql("UPDATE account SET character_id = NULL WHERE id = ?").param(accountId).update();
        return Map.of("ok", true);
    }

    public record MergeRequest(long fromId, long intoId) {}

    /** 두 기록 합치기: from의 전투력 기록을 into로 옮긴다 (닉네임 변경을 놓친 경우) */
    @PostMapping("/api/admin/matching/merge")
    @Transactional
    public Map<String, Object> merge(@RequestBody MergeRequest req) {
        current.requireAdmin();
        if (req.fromId() == req.intoId()) throw ApiException.bad("같은 기록입니다.");
        if (db.sql("SELECT count(*) FROM account WHERE character_id = ?").param(req.fromId()).query(Long.class).single() > 0)
            throw ApiException.bad("계정과 연결된 기록은 합칠 수 없습니다. 연결된 쪽으로 합쳐 주세요.");
        record G(String nickname, String gameRank, long power, OffsetDateTime lastSeen, boolean active) {}
        java.util.function.LongFunction<G> load = id -> db.sql(
                        "SELECT nickname, game_rank, power, last_seen_at, active FROM game_character WHERE id = ? AND merged_into IS NULL")
                .param(id).query((rs, i) -> new G(rs.getString(1), rs.getString(2), rs.getLong(3),
                        rs.getObject(4, OffsetDateTime.class), rs.getBoolean(5)))
                .optional().orElseThrow(() -> ApiException.notFound("기록을 찾을 수 없습니다."));
        G from = load.apply(req.fromId());
        G into = load.apply(req.intoId());
        db.sql("UPDATE power_record SET character_id = ? WHERE character_id = ?").params(req.intoId(), req.fromId()).update();
        db.sql("UPDATE game_character SET merged_into = ?, active = FALSE WHERE id = ?").params(req.intoId(), req.fromId()).update();
        if (from.lastSeen().isAfter(into.lastSeen())) {
            // 합쳐지는 쪽이 더 최근 기록: 남는 기록이 최근 닉네임 · 전투력을 이어받는다
            if (!from.nickname().equals(into.nickname()))
                db.sql("INSERT INTO nickname_history (character_id, old_nickname, new_nickname) VALUES (?, ?, ?)")
                        .params(req.intoId(), into.nickname(), from.nickname()).update();
            db.sql("UPDATE game_character SET nickname = ?, game_rank = ?, power = ?, last_seen_at = ?, active = ? WHERE id = ?")
                    .params(from.nickname(), from.gameRank(), from.power(), from.lastSeen(), from.active(), req.intoId()).update();
            db.sql("UPDATE account SET nickname = ? WHERE character_id = ?").params(from.nickname(), req.intoId()).update();
        } else if (!from.nickname().equals(into.nickname())) {
            db.sql("INSERT INTO nickname_history (character_id, old_nickname, new_nickname) VALUES (?, ?, ?)")
                    .params(req.intoId(), from.nickname(), into.nickname()).update();
        }
        db.sql("""
                UPDATE game_character g SET record_count = (SELECT count(*) FROM power_record p WHERE p.character_id = g.id),
                  first_seen_at = LEAST(first_seen_at, COALESCE((SELECT min(recorded_at) FROM power_record p WHERE p.character_id = g.id), first_seen_at))
                WHERE id = ?
                """).param(req.intoId()).update();
        return Map.of("ok", true);
    }

    // ── 문파원 권한 ──

    @GetMapping("/api/admin/members")
    public List<Map<String, Object>> members() {
        current.requireAdmin();
        return db.sql("""
                SELECT a.id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.discord_name, a.role, a.points,
                       COALESCE(c.power, a.declared_power, 0) AS power, a.character_id
                FROM account a LEFT JOIN game_character c ON c.id = a.character_id
                WHERE a.status = 'ACTIVE' ORDER BY power DESC
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("name", rs.getString("name"));
                    m.put("discordName", rs.getString("discord_name"));
                    m.put("role", rs.getString("role"));
                    m.put("roleLabel", Roles.label(rs.getString("role")));
                    m.put("points", rs.getInt("points"));
                    m.put("power", rs.getLong("power"));
                    m.put("linked", rs.getObject("character_id") != null);
                    return m;
                }).list();
    }

    public record RoleRequest(String role) {}

    @PutMapping("/api/admin/members/{id}/role")
    public Map<String, Object> role(@PathVariable long id, @RequestBody RoleRequest req) {
        current.requireAdmin();
        if (!Roles.assignable(req.role())) throw ApiException.bad("문주 · 부문주 · 기사 · 문파원만 지정할 수 있습니다.");
        String cur = db.sql("SELECT role FROM account WHERE id = ? AND status = 'ACTIVE'").param(id).query(String.class).optional()
                .orElseThrow(() -> ApiException.notFound("문파원을 찾을 수 없습니다."));
        if (Roles.SUPER.equals(cur)) throw ApiException.forbidden("관리자 권한은 화면에서 바꿀 수 없습니다.");
        db.sql("UPDATE account SET role = ? WHERE id = ?").params(req.role(), id).update();
        return Map.of("ok", true);
    }

    // ── 도술 현황 ──

    @GetMapping("/api/admin/skills")
    public List<Map<String, Object>> skills() {
        current.requireAdmin();
        Map<Long, Map<String, Object>> rows = new LinkedHashMap<>();
        db.sql("""
                SELECT a.id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, COALESCE(c.power, a.declared_power, 0) AS power, a.skills_saved_at
                FROM account a LEFT JOIN game_character c ON c.id = a.character_id WHERE a.status = 'ACTIVE' ORDER BY power DESC
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("name", rs.getString("name"));
                    m.put("power", rs.getLong("power"));
                    m.put("savedAt", Fmt.instant(rs.getObject("skills_saved_at", OffsetDateTime.class)));
                    m.put("styles", new LinkedHashMap<String, Integer>());
                    m.put("skills", new LinkedHashMap<String, Integer>());
                    return rows.put(rs.getLong("id"), m);
                }).list();
        db.sql("SELECT s.account_id, s.style, s.level FROM member_style s JOIN account a ON a.id = s.account_id WHERE a.status = 'ACTIVE'")
                .query((rs, i) -> put(rows, rs.getLong(1), "styles", rs.getString(2), rs.getInt(3))).list();
        db.sql("SELECT s.account_id, s.skill_key, s.breakthrough FROM member_skill s JOIN account a ON a.id = s.account_id WHERE a.status = 'ACTIVE'")
                .query((rs, i) -> put(rows, rs.getLong(1), "skills", rs.getString(2), rs.getInt(3))).list();
        return List.copyOf(rows.values());
    }

    @SuppressWarnings("unchecked")
    private static Object put(Map<Long, Map<String, Object>> rows, long id, String field, String key, int v) {
        var r = rows.get(id);
        if (r != null) ((Map<String, Integer>) r.get(field)).put(key, v);
        return null;
    }
}
