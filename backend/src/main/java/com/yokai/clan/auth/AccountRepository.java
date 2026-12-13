package com.yokai.clan.auth;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import com.yokai.clan.common.Fmt;

@Repository
public class AccountRepository {
    private final JdbcClient db;

    public AccountRepository(JdbcClient db) { this.db = db; }

    static Account map(ResultSet rs, int i) throws SQLException {
        long cid = rs.getLong("character_id");
        Long character = rs.wasNull() ? null : cid;
        long dp = rs.getLong("declared_power");
        Long declared = rs.wasNull() ? null : dp;
        return new Account(rs.getLong("id"), rs.getString("discord_id"), rs.getString("discord_name"),
                rs.getString("discord_avatar"), rs.getString("role"), rs.getString("status"), character,
                rs.getString("nickname"), declared, rs.getBigDecimal("points"), Fmt.instant(rs.getObject("joined_at", java.time.OffsetDateTime.class)));
    }

    public Optional<Account> findByDiscordId(String discordId) {
        return db.sql("SELECT * FROM account WHERE discord_id = ?").param(discordId).query(AccountRepository::map).optional();
    }

    public Optional<Account> findById(long id) {
        return db.sql("SELECT * FROM account WHERE id = ?").param(id).query(AccountRepository::map).optional();
    }

    /** 디스코드 로그인 때마다 이름·아바타를 갱신하고, 없으면 만든다. */
    public Account upsertFromDiscord(String discordId, String name, String avatar, boolean bootstrapAdmin) {
        db.sql("""
                INSERT INTO account (discord_id, discord_name, discord_avatar)
                VALUES (:id, :name, :avatar)
                ON CONFLICT (discord_id) DO UPDATE SET discord_name = EXCLUDED.discord_name, discord_avatar = EXCLUDED.discord_avatar
                """).param("id", discordId).param("name", name).param("avatar", avatar).update();
        if (bootstrapAdmin) {
            db.sql("""
                    UPDATE account SET role = 'SUPER', status = 'ACTIVE', joined_at = COALESCE(joined_at, now()),
                        nickname = COALESCE(nickname, discord_name)
                    WHERE discord_id = ?
                    """).param(discordId).update();
        }
        return findByDiscordId(discordId).orElseThrow();
    }
}
