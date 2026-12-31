package com.yokai.clan.skill;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/** 도술 목록(계열 12개 · 도술 106개). 키는 "계열|도술" */
@Component
@RestController
public class SkillCatalog {
    public static final int ULT_UNLOCK = 3;

    public record Skill(String key, String style, String name, String icon, boolean ultimate) {}
    public record Style(String name, String group, String tagline, String desc, String glyph, String glyphDark,
                        List<Skill> skills, Skill ultimate) {}

    private final JsonNode raw;
    private final List<Style> styles = new ArrayList<>();
    private final Set<String> regularKeys = new HashSet<>();
    /** 이 시각부터 12계열 도술 강화가 하나(도술 강화 레벨)로 합쳐진다 */
    private final java.time.Instant unifyAt;

    public SkillCatalog(ObjectMapper om, @Value("${SKILL_UNIFY_AT:2027-01-06T10:00:00+09:00}") String unifyAt) throws IOException {
        this.unifyAt = java.time.OffsetDateTime.parse(unifyAt).toInstant();
        try (InputStream in = new ClassPathResource("skills/skills.json").getInputStream()) {
            raw = om.readTree(in);
        }
        for (JsonNode s : raw.get("styles")) {
            String sn = s.get("name").asText();
            List<Skill> regular = new ArrayList<>();
            Skill ult = null;
            for (JsonNode k : s.get("skills")) {
                Skill sk = new Skill(sn + "|" + k.get("name").asText(), sn, k.get("name").asText(), k.get("icon").asText(), k.get("ultimate").asBoolean());
                if (sk.ultimate()) ult = sk; else { regular.add(sk); regularKeys.add(sk.key()); }
            }
            styles.add(new Style(sn, s.get("group").asText(), s.get("tagline").asText(), s.get("desc").asText(),
                    s.get("glyph").asText(), s.get("glyphDark").asText(), regular, ult));
        }
    }

    public List<Style> styles() { return styles; }

    public java.time.Instant unifyAt() { return unifyAt; }

    /** 도술 강화가 하나로 합쳐졌는지 */
    public boolean unified() { return !java.time.Instant.now().isBefore(unifyAt); }

    public boolean isStyle(String name) { return styles.stream().anyMatch(s -> s.name().equals(name)); }

    /** 궁극기는 저장하지 않는다(계산). 일반 도술만 저장 가능 */
    public boolean isRegularSkill(String key) { return regularKeys.contains(key); }

    @GetMapping("/api/skills/catalog")
    public Map<String, Object> catalog() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("source", raw.get("source"));
        m.put("ultimateUnlock", ULT_UNLOCK);
        m.put("styles", styles);
        m.put("unifyAt", unifyAt);
        return m;
    }
}
