package com.yokai.clan.member;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.files.FileService;
import com.yokai.clan.skill.SkillCatalog;

@RestController
public class MemberController {
    private final MemberService members;
    private final CurrentUser current;
    private final JdbcClient db;
    private final SkillCatalog catalog;
    private final FileService files;

    public MemberController(MemberService members, CurrentUser current, JdbcClient db, SkillCatalog catalog, FileService files) {
        this.members = members;
        this.current = current;
        this.db = db;
        this.catalog = catalog;
        this.files = files;
    }

    /** 문파원 명부 (공개) */
    @GetMapping("/api/members")
    public List<Map<String, Object>> list() {
        return members.activeMembers();
    }

    /** 문파원 상세 (문파원만) */
    @GetMapping("/api/members/{id}")
    public Map<String, Object> detail(@PathVariable long id) {
        Account me = current.requireActive();
        Map<String, Object> m = members.member(id);
        if (m == null) throw ApiException.notFound("문파원을 찾을 수 없습니다.");
        Map<String, Object> out = new LinkedHashMap<>(m);
        Long cid = db.sql("SELECT character_id FROM account WHERE id = ?").param(id).query(Long.class).optional().orElse(null);
        out.put("history", cid == null ? List.of() : members.powerHistory(cid));
        out.put("nicknames", db.sql(
                "SELECT old_nickname, new_nickname, changed_at, by_self FROM nickname_history WHERE character_id = ? OR account_id = ? ORDER BY changed_at DESC")
                .params(cid == null ? -1L : cid, id).query((rs, i) -> Map.<String, Object>of("old", rs.getString(1), "new", rs.getString(2),
                        "at", rs.getObject(3, java.time.OffsetDateTime.class).toInstant(), "self", rs.getBoolean(4))).list());
        out.put("firstSeenAt", cid == null ? null : db.sql("SELECT first_seen_at FROM game_character WHERE id = ?").param(cid)
                .query((rs, i) -> rs.getObject(1, java.time.OffsetDateTime.class).toInstant()).optional().orElse(null));
        out.put("styles", members.styleLevels(id));
        out.put("skillLevel", members.skillLevel(id));
        out.put("skills", members.skills(id));
        out.put("skillsSavedAt", members.skillsSavedAt(id));
        out.put("isMe", me.id() == id);
        List<Map<String, Object>> all = members.activeMembers();
        for (int i = 0; i < all.size(); i++) {
            if (((Number) all.get(i).get("id")).longValue() == id) { out.put("powerRank", i + 1); break; }
        }
        out.put("memberCount", all.size());
        return out;
    }

    public record NicknameRequest(String nickname) {}

    /** 본인 닉네임 수정: 게임 안 닉네임과 같게. 다음 전투력 동기화부터 이 이름으로 맞춘다. */
    @PutMapping("/api/me/nickname")
    @Transactional
    public Map<String, Object> nickname(@RequestBody NicknameRequest req) {
        Account me = current.requireActive();
        String nick = req.nickname() == null ? "" : req.nickname().trim();
        if (nick.isEmpty()) throw ApiException.bad("닉네임을 입력해 주세요.");
        if (nick.length() > 12) throw ApiException.bad("닉네임은 12자까지 적을 수 있습니다.");
        if (!nick.matches("[^\\s<>]+")) throw ApiException.bad("닉네임에 띄어쓰기나 < > 는 넣을 수 없습니다.");
        var cur = db.sql("SELECT a.character_id, COALESCE(c.nickname, a.nickname, a.discord_name) FROM account a LEFT JOIN game_character c ON c.id = a.character_id WHERE a.id = ?")
                .param(me.id()).query((rs, i) -> new Object[]{rs.getObject(1) == null ? null : rs.getLong(1), rs.getString(2)}).single();
        Long cid = (Long) cur[0];
        String old = (String) cur[1];
        if (nick.equals(old)) throw ApiException.bad("지금 닉네임과 같습니다.");
        long taken = db.sql("""
                SELECT count(*) FROM account a LEFT JOIN game_character c ON c.id = a.character_id
                WHERE a.status IN ('ACTIVE', 'UNREG') AND a.id <> ? AND lower(COALESCE(c.nickname, a.nickname, '')) = lower(?)
                """).params(me.id(), nick).query(Long.class).single();
        if (taken > 0) throw ApiException.conflict("이미 다른 문파원이 쓰는 닉네임입니다.");
        db.sql("UPDATE account SET nickname = ? WHERE id = ?").params(nick, me.id()).update();
        if (cid != null) db.sql("UPDATE game_character SET nickname = ? WHERE id = ?").params(nick, cid).update();
        db.sql("INSERT INTO nickname_history (character_id, account_id, old_nickname, new_nickname, by_self) VALUES (?, ?, ?, ?, TRUE)")
                .params(cid, me.id(), old, nick).update();
        return Map.of("nickname", nick, "previous", old);
    }

    public record SkillsRequest(Map<String, Integer> styles, Integer level, @NotNull Map<String, Integer> skills) {}

    /** 내 도술 저장: 보유 도술과 돌파(0~10), 강화 레벨(0~100). 2027.01.06 10:00 전에는 계열별 레벨, 그 뒤에는 하나로 합친 도술 강화 레벨 */
    @PutMapping("/api/me/skills")
    @Transactional
    public Map<String, Object> saveSkills(@Valid @RequestBody SkillsRequest req) {
        Account me = current.requireActive();
        boolean unified = members.ensureUnified();
        // 10시 전에 열어 둔 화면이 계열별 레벨을 보내면 가장 높은 값을 강화 레벨로 받는다
        Integer level = req.level() != null ? req.level()
                : req.styles() != null ? req.styles().values().stream().filter(java.util.Objects::nonNull).max(Integer::compare).orElse(0) : null;
        if (unified && (level == null || level < 0 || level > 100)) throw ApiException.bad("도술 강화 레벨은 0~100입니다.");
        boolean keepStyles = !unified && req.styles() == null;  // 전환 전인데 강화 레벨만 왔다면 계열 레벨은 그대로 둔다
        for (var e : unified || keepStyles ? java.util.Set.<Map.Entry<String, Integer>>of() : req.styles().entrySet()) {
            if (!catalog.isStyle(e.getKey())) throw ApiException.bad("없는 계열: " + e.getKey());
            if (e.getValue() == null || e.getValue() < 0 || e.getValue() > 100) throw ApiException.bad("계열 레벨은 0~100입니다.");
        }
        for (var e : req.skills().entrySet()) {
            if (!catalog.isRegularSkill(e.getKey())) throw ApiException.bad("없는 도술: " + e.getKey());
            if (e.getValue() == null || e.getValue() < 0 || e.getValue() > 10) throw ApiException.bad("돌파는 0~10입니다.");
        }
        if (unified) {
            db.sql("UPDATE account SET skill_level = ? WHERE id = ?").params(level, me.id()).update();
        } else if (!keepStyles) {
            db.sql("DELETE FROM member_style WHERE account_id = ?").param(me.id()).update();
            req.styles().forEach((k, v) -> {
                if (v > 0) db.sql("INSERT INTO member_style (account_id, style, level) VALUES (?, ?, ?)").params(me.id(), k, v).update();
            });
        }
        db.sql("DELETE FROM member_skill WHERE account_id = ?").param(me.id()).update();
        req.skills().forEach((k, v) ->
                db.sql("INSERT INTO member_skill (account_id, skill_key, breakthrough) VALUES (?, ?, ?)").params(me.id(), k, v).update());
        db.sql("UPDATE account SET skills_saved_at = now() WHERE id = ?").param(me.id()).update();
        return Map.of("savedAt", members.skillsSavedAt(me.id()));
    }

    public record Crop(@NotNull @Min(1) Integer nw, @NotNull @Min(1) Integer nh,
                       @NotNull @Min(1) @Max(8) Double s, @NotNull Double x, @NotNull Double y) {}

    /** 캐릭터 이미지 업로드(선택) + 자르기 위치 저장 */
    @PostMapping("/api/me/character-image")
    @Transactional
    public Map<String, Object> saveCharacter(@RequestPart(value = "file", required = false) MultipartFile file,
                                             @RequestParam int nw, @RequestParam int nh,
                                             @RequestParam double s, @RequestParam double x, @RequestParam double y) {
        Account me = current.requireActive();
        if (nw < 1 || nh < 1 || s < 1 || s > 8) throw ApiException.bad("자르기 값이 올바르지 않습니다.");
        Long old = db.sql("SELECT char_image_id FROM account WHERE id = ?").param(me.id()).query(Long.class).optional().orElse(null);
        Long fileId = old;
        if (file != null && !file.isEmpty()) {
            fileId = files.storeImage(file, FileService.CHAR, me.id(), me.id()).id();
        }
        if (fileId == null) throw ApiException.bad("캐릭터 이미지를 올려 주세요.");
        db.sql("UPDATE account SET char_image_id = ?, char_nw = ?, char_nh = ?, char_s = ?, char_x = ?, char_y = ? WHERE id = ?")
                .params(fileId, nw, nh, s, x, y, me.id()).update();
        if (old != null && !old.equals(fileId)) files.delete(old);
        return MemberService.charImage(fileId, nw, nh, s, x, y);
    }
}
