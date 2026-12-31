package com.yokai.clan.admin;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import com.yokai.clan.files.FileService;
import com.yokai.clan.member.UnregAccounts;
import com.yokai.clan.sync.OcrService;
import com.yokai.clan.sync.SyncService;

/** 관리 화면: 전투력 동기화 · 기록 매칭 · 도술 현황 · 문파원 권한 */
@RestController
public class AdminController {
    private final JdbcClient db;
    private final CurrentUser current;
    private final SyncService sync;
    private final AppProperties props;
    private final FileService files;
    private final UnregAccounts unreg;
    private final com.yokai.clan.member.MemberService members;

    public AdminController(JdbcClient db, CurrentUser current, SyncService sync, AppProperties props, FileService files, UnregAccounts unreg,
                           com.yokai.clan.member.MemberService members) {
        this.members = members;
        this.unreg = unreg;
        this.files = files;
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
                WHERE c.merged_into IS NULL AND NOT EXISTS (SELECT 1 FROM account a WHERE a.character_id = c.id AND a.discord_id IS NOT NULL)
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
        var linkedNames = db.sql("SELECT c.nickname FROM account a JOIN game_character c ON c.id = a.character_id WHERE a.discord_id IS NOT NULL").query(String.class).list();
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
                LEFT JOIN account a ON a.character_id = c.id AND a.discord_id IS NOT NULL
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
        if (unreg.hasRealAccount(req.characterId()))
            throw ApiException.conflict("이미 다른 계정과 연결된 기록입니다.");
        var c = db.sql("SELECT nickname, game_rank FROM game_character WHERE id = ? AND merged_into IS NULL").param(req.characterId())
                .query((rs, i) -> new String[]{rs.getString(1), rs.getString(2)}).optional()
                .orElseThrow(() -> ApiException.notFound("기록을 찾을 수 없습니다."));
        String role = db.sql("SELECT role FROM account WHERE id = ? AND status = 'ACTIVE'").param(req.accountId()).query(String.class).optional()
                .orElseThrow(() -> ApiException.notFound("계정을 찾을 수 없습니다."));
        // 미가입일 때 쌓인 포인트 · 기록을 가입 계정으로 옮긴다
        unreg.absorbInto(req.characterId(), req.accountId());
        db.sql("UPDATE account SET character_id = ?, nickname = ?, role = ? WHERE id = ?")
                .params(req.characterId(), c[0], Roles.fromGameRank(c[1], role), req.accountId()).update();
        return Map.of("ok", true);
    }

    @PostMapping("/api/admin/matching/unlink/{accountId}")
    public Map<String, Object> unlink(@PathVariable long accountId) {
        current.requireAdmin();
        Long cid = db.sql("SELECT character_id FROM account WHERE id = ? AND discord_id IS NOT NULL").param(accountId).query(Long.class).optional().orElse(null);
        db.sql("UPDATE account SET character_id = NULL WHERE id = ? AND discord_id IS NOT NULL").param(accountId).update();
        // 연결을 끊은 캐릭터는 다시 미가입이 된다 (포인트는 가입 계정에 남는다)
        if (cid != null) unreg.ensure(cid);
        return Map.of("ok", true);
    }

    public record MergeRequest(long fromId, long intoId) {}

    /** 두 기록 합치기: from의 전투력 기록을 into로 옮긴다 (닉네임 변경을 놓친 경우) */
    @PostMapping("/api/admin/matching/merge")
    @Transactional
    public Map<String, Object> merge(@RequestBody MergeRequest req) {
        current.requireAdmin();
        if (req.fromId() == req.intoId()) throw ApiException.bad("같은 기록입니다.");
        if (unreg.hasRealAccount(req.fromId()))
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
        // 합쳐지는 쪽의 미가입 계정(포인트 · 기록)은 남는 쪽 계정으로 옮긴다
        unreg.ensure(req.intoId());
        Long intoAcc = db.sql("SELECT id FROM account WHERE character_id = ? AND status <> 'LEFT' ORDER BY discord_id IS NULL, id LIMIT 1")
                .param(req.intoId()).query(Long.class).optional().orElse(null);
        if (intoAcc != null) unreg.absorbInto(req.fromId(), intoAcc);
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
                SELECT a.id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.discord_name, a.role, a.points, a.status,
                       COALESCE(c.power, a.declared_power, 0) AS power, a.character_id, a.joined_at, c.game_rank, c.first_seen_at, c.memo,
                       (SELECT count(*) FROM power_record p WHERE p.character_id = a.character_id) AS syncs
                FROM account a LEFT JOIN game_character c ON c.id = a.character_id
                WHERE a.status IN ('ACTIVE', 'UNREG') ORDER BY power DESC, a.id
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("name", rs.getString("name"));
                    m.put("discordName", rs.getString("discord_name"));
                    m.put("role", rs.getString("role"));
                    m.put("roleLabel", Roles.label(rs.getString("role")));
                    m.put("points", rs.getBigDecimal("points"));
                    m.put("power", rs.getLong("power"));
                    m.put("linked", rs.getObject("character_id") != null);
                    m.put("joinedAt", Fmt.instant(rs.getObject("joined_at", OffsetDateTime.class)));
                    m.put("syncs", rs.getLong("syncs"));
                    boolean u = UnregAccounts.UNREG.equals(rs.getString("status"));
                    m.put("unreg", u);
                    m.put("gameRank", rs.getString("game_rank"));
                    m.put("firstSeenAt", Fmt.instant(rs.getObject("first_seen_at", OffsetDateTime.class)));
                    m.put("memo", u ? rs.getString("memo") : null);
                    return m;
                }).list();
    }

    public record GameRankRequest(String gameRank) {}

    /** 미가입 캐릭터의 게임 직위 (다음 전투력 동기화 캡처가 다시 덮어쓴다) */
    @PutMapping("/api/admin/members/{id}/game-rank")
    @Transactional
    public Map<String, Object> gameRank(@PathVariable long id, @RequestBody GameRankRequest req) {
        current.requireAdmin();
        String rank = req == null ? null : req.gameRank();
        if (!List.of("문주", "부문주", "문파원").contains(rank)) throw ApiException.bad("문주 · 부문주 · 문파원만 지정할 수 있습니다.");
        Long cid = db.sql("SELECT character_id FROM account WHERE id = ? AND status = 'UNREG'").param(id).query(Long.class).optional()
                .orElseThrow(() -> ApiException.notFound("미가입 캐릭터를 찾을 수 없습니다."));
        db.sql("UPDATE game_character SET game_rank = ? WHERE id = ?").params(rank, cid).update();
        db.sql("UPDATE account SET role = ? WHERE id = ?").params(Roles.fromGameRank(rank, Roles.MEMBER), id).update();
        return Map.of("ok", true);
    }

    public record MemoRequest(String memo) {}

    /** 미가입 캐릭터 메모 (운영진만 본다) */
    @PutMapping("/api/admin/members/{id}/memo")
    public Map<String, Object> memo(@PathVariable long id, @RequestBody MemoRequest req) {
        current.requireAdmin();
        String memo = req == null || req.memo() == null ? "" : req.memo().trim();
        if (memo.length() > 100) throw ApiException.bad("메모는 100자까지 쓸 수 있어요.");
        Long cid = db.sql("SELECT character_id FROM account WHERE id = ? AND status = 'UNREG'").param(id).query(Long.class).optional()
                .orElseThrow(() -> ApiException.notFound("미가입 캐릭터를 찾을 수 없습니다."));
        db.sql("UPDATE game_character SET memo = ? WHERE id = ?").params(memo.isEmpty() ? null : memo, cid).update();
        return Map.of("ok", true, "memo", memo);
    }

    public record DeleteRequest(String confirm) {}

    /**
     * 탈퇴한 문파원의 기록을 모두 지운다: 전투력 기록 · 포인트와 내역 · 주간 적립 · 버스 신청/탑승/운행 · 도술 · 캐릭터 이미지 · 닉네임 이력 · 계정.
     * 문주와 관리자는 지울 수 없다(문주는 먼저 넘긴다). 다른 사람의 기록에 남은 이 사람(처리자 · 작성자)은 비워 둔다.
     */
    @DeleteMapping("/api/admin/members/{id}")
    @Transactional
    public Map<String, Object> deleteMember(@PathVariable long id, @RequestBody DeleteRequest req) {
        Account me = current.requireAdmin();
        if (me.id() == id) throw ApiException.bad("자기 자신은 삭제할 수 없습니다.");
        var t = db.sql("""
                SELECT a.discord_id, a.role, a.character_id, a.char_image_id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.status
                FROM account a LEFT JOIN game_character c ON c.id = a.character_id WHERE a.id = ?
                """).param(id).query((rs, i) -> new Object[]{rs.getString(1), rs.getString(2),
                        rs.getObject(3) == null ? null : rs.getLong(3), rs.getObject(4) == null ? null : rs.getLong(4), rs.getString(5), rs.getString(6)})
                .optional().orElseThrow(() -> ApiException.notFound("문파원을 찾을 수 없습니다."));
        String role = (String) t[1];
        Long cid = (Long) t[2], img = (Long) t[3];
        String name = (String) t[4];
        boolean isUnreg = t[0] == null;
        if (!isUnreg && Roles.MASTER.equals(role)) throw ApiException.bad("문주는 다른 사람에게 문주를 넘긴 뒤에 삭제할 수 있어요.");
        if (Roles.SUPER.equals(role)) throw ApiException.forbidden("관리자는 화면에서 삭제할 수 없습니다.");
        if (req == null || req.confirm() == null || !req.confirm().trim().equals(name)) throw ApiException.bad("닉네임을 그대로 입력해 주세요.");

        long syncs = cid == null ? 0 : db.sql("SELECT count(*) FROM power_record WHERE character_id = ?").param(cid).query(Long.class).single();
        // 이 사람이 올린 탑승 인증 이미지
        db.sql("SELECT proof_file_id FROM bus_ride WHERE account_id = ? AND proof_file_id IS NOT NULL " +
                        "UNION SELECT proof_file_id FROM bus_request WHERE account_id = ? AND proof_file_id IS NOT NULL").params(id, id)
                .query(Long.class).list().forEach(files::delete);
        if (img != null) files.delete(img);
        db.sql("DELETE FROM weekly_absence WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM weekly_result WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM point_tx WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM bus_ride WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM bus_request WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM bus_driver WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM join_application WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM member_style WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM member_skill WHERE account_id = ?").param(id).update();
        db.sql("DELETE FROM nickname_history WHERE account_id = ? OR character_id = ?").params(id, cid == null ? -1L : cid).update();
        for (String[] ref : new String[][]{{"point_tx", "created_by"}, {"bus", "created_by"}, {"sync_batch", "uploaded_by"},
                {"weekly_settlement", "confirmed_by"}, {"post", "author_id"}, {"post_comment", "author_id"}, {"event", "created_by"},
                {"join_application", "decided_by"}}) {
            db.sql("UPDATE " + ref[0] + " SET " + ref[1] + " = NULL WHERE " + ref[1] + " = ?").param(id).update();
        }
        if (!isUnreg) db.sql("DELETE FROM spring_session WHERE principal_name = ?").param((String) t[0]).update();
        db.sql("DELETE FROM account WHERE id = ?").param(id).update();
        if (cid != null) {
            db.sql("DELETE FROM power_record WHERE character_id = ?").param(cid).update();
            db.sql("UPDATE game_character SET merged_into = NULL WHERE merged_into = ?").param(cid).update();
            db.sql("DELETE FROM game_character WHERE id = ?").param(cid).update();
        }
        return Map.of("ok", true, "name", name, "syncs", syncs);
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
        boolean unified = members.ensureUnified();
        Map<Long, Map<String, Object>> rows = new LinkedHashMap<>();
        db.sql("""
                SELECT a.id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, COALESCE(c.power, a.declared_power, 0) AS power, a.skills_saved_at, a.skill_level
                FROM account a LEFT JOIN game_character c ON c.id = a.character_id WHERE a.status = 'ACTIVE' ORDER BY power DESC
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("name", rs.getString("name"));
                    m.put("power", rs.getLong("power"));
                    m.put("savedAt", Fmt.instant(rs.getObject("skills_saved_at", OffsetDateTime.class)));
                    m.put("level", unified ? (Integer) rs.getObject("skill_level") : null);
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
