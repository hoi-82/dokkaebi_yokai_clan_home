package com.yokai.clan.point;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;

/** 포인트는 point_tx에 모두 남기고, account.points에 잔액을 둔다. */
@Service
public class PointService {
    public static final String BUS_RIDE = "BUS_RIDE", BUS_REFUND = "BUS_REFUND", BUS_DRIVE = "BUS_DRIVE",
            WEEKLY = "WEEKLY", MANUAL = "MANUAL";

    private final JdbcClient db;

    public PointService(JdbcClient db) { this.db = db; }

    @Transactional
    public void add(long accountId, int amount, String type, String reason, Long refId, Long by, boolean allowNegative) {
        add(accountId, BigDecimal.valueOf(amount), type, reason, refId, by, allowNegative);
    }

    /** 차감은 잔액이 모자라면 실패한다(수동 조정은 allowNegative). */
    @Transactional
    public void add(long accountId, BigDecimal amount, String type, String reason, Long refId, Long by, boolean allowNegative) {
        amount = amount.setScale(2, RoundingMode.HALF_UP);
        int updated = allowNegative || amount.signum() >= 0
                ? db.sql("UPDATE account SET points = points + ? WHERE id = ?").params(amount, accountId).update()
                : db.sql("UPDATE account SET points = points + ? WHERE id = ? AND points + ? >= 0").params(amount, accountId, amount).update();
        if (updated == 0) throw ApiException.bad("포인트가 부족합니다.");
        db.sql("INSERT INTO point_tx (account_id, amount, type, reason, ref_id, created_by) VALUES (?, ?, ?, ?, ?, ?)")
                .params(accountId, amount, type, reason, refId, by).update();
    }

    private static final String LOG_SELECT = """
            SELECT t.id, t.amount, t.type, t.reason, t.created_at, t.account_id, a.status AS who_status,
                   COALESCE(c.nickname, a.nickname, a.discord_name) AS who,
                   COALESCE(bc.nickname, b.nickname, b.discord_name) AS by_name
            FROM point_tx t
            JOIN account a ON a.id = t.account_id
            LEFT JOIN game_character c ON c.id = a.character_id
            LEFT JOIN account b ON b.id = t.created_by
            LEFT JOIN game_character bc ON bc.id = b.character_id
            """;

    private Map<String, Object> row(java.sql.ResultSet rs) throws java.sql.SQLException {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", rs.getLong("id"));
        m.put("accountId", rs.getLong("account_id"));
        m.put("who", rs.getString("who"));
        m.put("unreg", "UNREG".equals(rs.getString("who_status")));
        m.put("amount", rs.getBigDecimal("amount"));
        m.put("type", rs.getString("type"));
        m.put("reason", rs.getString("reason"));
        m.put("by", rs.getString("by_name"));
        m.put("at", Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
        return m;
    }

    public List<Map<String, Object>> log(Long accountId, int limit) {
        if (accountId == null) {
            return db.sql(LOG_SELECT + " ORDER BY t.created_at DESC, t.id DESC LIMIT ?").param(limit).query((rs, i) -> row(rs)).list();
        }
        return db.sql(LOG_SELECT + " WHERE t.account_id = ? ORDER BY t.created_at DESC, t.id DESC LIMIT ?")
                .params(accountId, limit).query((rs, i) -> row(rs)).list();
    }
}
