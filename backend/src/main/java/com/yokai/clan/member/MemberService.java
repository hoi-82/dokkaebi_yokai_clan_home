package com.yokai.clan.member;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

import com.yokai.clan.common.Fmt;
import com.yokai.clan.common.Roles;

@Service
public class MemberService {
    private final JdbcClient db;

    public MemberService(JdbcClient db) { this.db = db; }

    /** 캐릭터 이미지와 자르기 정보 (320 기준 좌표) */
    public static Map<String, Object> charImage(Long fileId, Integer nw, Integer nh, Double s, Double x, Double y) {
        if (fileId == null) return null;
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("src", "/api/files/" + fileId);
        m.put("nw", nw); m.put("nh", nh); m.put("s", s); m.put("x", x); m.put("y", y);
        return m;
    }

    private static final String MEMBER_SELECT = """
            SELECT a.id, a.nickname, a.role, a.points, a.status, a.joined_at, a.discord_name, a.discord_avatar, a.discord_id,
                   a.char_image_id, a.char_nw, a.char_nh, a.char_s, a.char_x, a.char_y, a.character_id,
                   COALESCE(c.power, a.declared_power, 0) AS power, c.nickname AS char_nickname, c.game_rank
            FROM account a LEFT JOIN game_character c ON c.id = a.character_id
            """;

    public Map<String, Object> row(java.sql.ResultSet rs) throws java.sql.SQLException {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", rs.getLong("id"));
        String nick = rs.getString("char_nickname");
        if (nick == null) nick = rs.getString("nickname");
        if (nick == null) nick = rs.getString("discord_name");
        m.put("nickname", nick);
        String role = Roles.publicRole(rs.getString("role"), rs.getString("game_rank"));
        m.put("role", role);
        m.put("roleLabel", Roles.label(role));
        m.put("power", rs.getLong("power"));
        m.put("points", rs.getBigDecimal("points"));
        m.put("joinedAt", Fmt.instant(rs.getObject("joined_at", OffsetDateTime.class)));
        m.put("linked", rs.getObject("character_id") != null);
        m.put("unreg", UnregAccounts.UNREG.equals(rs.getString("status")));
        long fid = rs.getLong("char_image_id");
        m.put("charImage", rs.wasNull() ? null : charImage(fid, (Integer) rs.getObject("char_nw"), (Integer) rs.getObject("char_nh"),
                (Double) rs.getObject("char_s"), (Double) rs.getObject("char_x"), (Double) rs.getObject("char_y")));
        return m;
    }

    public List<Map<String, Object>> activeMembers() {
        return db.sql(MEMBER_SELECT + " WHERE a.status IN ('ACTIVE', 'UNREG') ORDER BY power DESC, a.id").query((rs, i) -> row(rs)).list();
    }

    public Map<String, Object> member(long id) {
        return db.sql(MEMBER_SELECT + " WHERE a.status = 'ACTIVE' AND a.id = ?").param(id).query((rs, i) -> row(rs)).optional().orElse(null);
    }

    public List<Map<String, Object>> powerHistory(long characterId) {
        return db.sql("SELECT power, recorded_at FROM power_record WHERE character_id = ? ORDER BY recorded_at")
                .param(characterId).query((rs, i) -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("power", rs.getLong("power"));
                    m.put("at", Fmt.instant(rs.getObject("recorded_at", OffsetDateTime.class)));
                    return m;
                }).list();
    }

    public Map<String, Integer> styleLevels(long accountId) {
        Map<String, Integer> m = new LinkedHashMap<>();
        db.sql("SELECT style, level FROM member_style WHERE account_id = ?").param(accountId)
                .query((rs, i) -> m.put(rs.getString("style"), rs.getInt("level"))).list();
        return m;
    }

    public Map<String, Integer> skills(long accountId) {
        Map<String, Integer> m = new LinkedHashMap<>();
        db.sql("SELECT skill_key, breakthrough FROM member_skill WHERE account_id = ?").param(accountId)
                .query((rs, i) -> m.put(rs.getString("skill_key"), rs.getInt("breakthrough"))).list();
        return m;
    }

    public Instant skillsSavedAt(long accountId) {
        return db.sql("SELECT skills_saved_at FROM account WHERE id = ?").param(accountId)
                .query((rs, i) -> Fmt.instant(rs.getObject(1, OffsetDateTime.class))).optional().orElse(null);
    }
}
