package com.yokai.clan.admin;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;

/** 도술 필터 저장 조건 (운영진 공용). 같은 이름으로 저장하면 덮어쓴다. */
@RestController
public class SkillFilterController {
    private final JdbcClient db;
    private final CurrentUser current;
    private final ObjectMapper om;

    public SkillFilterController(JdbcClient db, CurrentUser current, ObjectMapper om) {
        this.db = db;
        this.current = current;
        this.om = om;
    }

    @GetMapping("/api/admin/skill-filters")
    public List<Map<String, Object>> list() {
        current.requireAdmin();
        return db.sql("SELECT id, name, mode, conds_json, updated_at FROM skill_filter ORDER BY updated_at DESC, id DESC")
                .query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("name", rs.getString("name"));
                    m.put("mode", rs.getString("mode"));
                    try { m.put("conds", om.readTree(rs.getString("conds_json"))); } catch (Exception e) { m.put("conds", List.of()); }
                    m.put("updatedAt", Fmt.instant(rs.getObject("updated_at", OffsetDateTime.class)));
                    return m;
                }).list();
    }

    public record FilterRequest(String name, String mode, JsonNode conds) {}

    @PostMapping("/api/admin/skill-filters")
    public List<Map<String, Object>> save(@RequestBody FilterRequest req) {
        Account me = current.requireAdmin();
        String name = req.name() == null ? "" : req.name().trim();
        if (name.isEmpty() || name.length() > 40) throw ApiException.bad("조건 이름은 1~40자로 적어 주세요.");
        String mode = "ANY".equals(req.mode()) ? "ANY" : "ALL";
        if (req.conds() == null || !req.conds().isArray() || req.conds().isEmpty() || req.conds().size() > 20)
            throw ApiException.bad("조건은 1~20개까지 저장할 수 있습니다.");
        String json;
        try { json = om.writeValueAsString(req.conds()); } catch (Exception e) { throw ApiException.bad("조건을 읽을 수 없습니다."); }
        if (json.length() > 8000) throw ApiException.bad("조건이 너무 깁니다.");
        db.sql("""
                INSERT INTO skill_filter (name, mode, conds_json, created_by) VALUES (?, ?, ?, ?)
                ON CONFLICT (name) DO UPDATE SET mode = EXCLUDED.mode, conds_json = EXCLUDED.conds_json, updated_at = now()
                """).params(name, mode, json, me.id()).update();
        return list();
    }

    @DeleteMapping("/api/admin/skill-filters/{id}")
    public List<Map<String, Object>> delete(@PathVariable long id) {
        current.requireAdmin();
        db.sql("DELETE FROM skill_filter WHERE id = ?").param(id).update();
        return list();
    }
}
