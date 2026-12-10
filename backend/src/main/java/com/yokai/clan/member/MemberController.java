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
        out.put("nicknames", cid == null ? List.of() : db.sql(
                "SELECT old_nickname, new_nickname, changed_at FROM nickname_history WHERE character_id = ? ORDER BY changed_at DESC")
                .param(cid).query((rs, i) -> Map.<String, Object>of("old", rs.getString(1), "new", rs.getString(2),
                        "at", rs.getObject(3, java.time.OffsetDateTime.class).toInstant())).list());
        out.put("firstSeenAt", cid == null ? null : db.sql("SELECT first_seen_at FROM game_character WHERE id = ?").param(cid)
                .query((rs, i) -> rs.getObject(1, java.time.OffsetDateTime.class).toInstant()).optional().orElse(null));
        out.put("styles", members.styleLevels(id));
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

    public record SkillsRequest(@NotNull Map<String, Integer> styles, @NotNull Map<String, Integer> skills) {}

    /** 내 도술 저장: 계열 레벨(0~50), 보유 도술과 돌파(0~10) */
    @PutMapping("/api/me/skills")
    @Transactional
    public Map<String, Object> saveSkills(@Valid @RequestBody SkillsRequest req) {
        Account me = current.requireActive();
        for (var e : req.styles().entrySet()) {
            if (!catalog.isStyle(e.getKey())) throw ApiException.bad("없는 계열: " + e.getKey());
            if (e.getValue() == null || e.getValue() < 0 || e.getValue() > 50) throw ApiException.bad("계열 레벨은 0~50입니다.");
        }
        for (var e : req.skills().entrySet()) {
            if (!catalog.isRegularSkill(e.getKey())) throw ApiException.bad("없는 도술: " + e.getKey());
            if (e.getValue() == null || e.getValue() < 0 || e.getValue() > 10) throw ApiException.bad("돌파는 0~10입니다.");
        }
        db.sql("DELETE FROM member_style WHERE account_id = ?").param(me.id()).update();
        db.sql("DELETE FROM member_skill WHERE account_id = ?").param(me.id()).update();
        req.styles().forEach((k, v) -> {
            if (v > 0) db.sql("INSERT INTO member_style (account_id, style, level) VALUES (?, ?, ?)").params(me.id(), k, v).update();
        });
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
