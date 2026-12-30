package com.yokai.clan.member;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

import com.yokai.clan.common.Roles;

/**
 * 미가입 계정: 사이트에 가입하지 않은 캐릭터마다 하나씩 두는, 로그인할 수 없는 계정(status = 'UNREG').
 * 포인트 · 주간 적립이 계정에 붙어 있어서, 미가입 캐릭터도 가입한 문파원과 똑같이 쌓이게 한다.
 * 가입한 계정을 그 캐릭터에 연결하면 미가입 계정의 포인트와 기록을 옮기고 지운다.
 */
@Service
public class UnregAccounts {
    public static final String UNREG = "UNREG";
    /** 캡처에 더 이상 나오지 않아 탈퇴 처리한 미가입 캐릭터 */
    public static final String LEFT = "LEFT";

    private final JdbcClient db;

    public UnregAccounts(JdbcClient db) { this.db = db; }

    /** 가입한 계정(디스코드)이 연결된 캐릭터인지 */
    public boolean hasRealAccount(long characterId) {
        return db.sql("SELECT count(*) FROM account WHERE character_id = ? AND discord_id IS NOT NULL").param(characterId)
                .query(Long.class).single() > 0;
    }

    /** 이 캐릭터를 맡은 계정이 없으면 미가입 계정을 만든다. 예전 미가입 계정이 있으면 그 계정을 다시 살린다. */
    public void ensure(long characterId) {
        // 활동 중인 가입 계정이나 미가입 계정이 이미 있으면 그대로 둔다 (탈퇴 처리된 가입 계정만 있으면 다시 미가입으로 보인다)
        if (db.sql("SELECT count(*) FROM account WHERE character_id = ? AND status IN ('ACTIVE', 'PENDING', ?)").params(characterId, UNREG).query(Long.class).single() > 0)
            return;
        var c = db.sql("SELECT nickname, game_rank FROM game_character WHERE id = ?").param(characterId)
                .query((rs, i) -> new String[]{rs.getString(1), rs.getString(2)}).optional().orElse(null);
        if (c == null) return;
        String role = Roles.fromGameRank(c[1], Roles.MEMBER);
        int revived = db.sql("UPDATE account SET status = ?, nickname = ?, role = ? WHERE character_id = ? AND status = ? AND discord_id IS NULL")
                .params(UNREG, c[0], role, characterId, LEFT).update();
        if (revived > 0) return;
        db.sql("INSERT INTO account (discord_id, discord_name, role, status, character_id, nickname) VALUES (NULL, '', ?, ?, ?, ?)")
                .params(role, UNREG, characterId, c[0]).update();
    }

    /**
     * 가입한 계정을 캐릭터에 연결하기 전에, 그 캐릭터의 미가입 계정을 가입 계정으로 합친다.
     * 포인트 · 포인트 내역 · 주간 적립 · 주간 미참여 표시를 옮기고 미가입 계정을 지운다.
     */
    public void absorbInto(long characterId, long accountId) {
        Long shadow = db.sql("SELECT id FROM account WHERE character_id = ? AND discord_id IS NULL ORDER BY id LIMIT 1").param(characterId)
                .query(Long.class).optional().orElse(null);
        if (shadow == null || shadow == accountId) return;
        db.sql("UPDATE account SET points = points + (SELECT points FROM account WHERE id = ?) WHERE id = ?").params(shadow, accountId).update();
        db.sql("UPDATE point_tx SET account_id = ? WHERE account_id = ?").params(accountId, shadow).update();
        // 같은 주에 두 계정 모두 기록이 있으면 가입 계정 쪽을 남긴다
        db.sql("""
                UPDATE weekly_result SET account_id = ? WHERE account_id = ?
                  AND settlement_id NOT IN (SELECT settlement_id FROM weekly_result WHERE account_id = ?)
                """).params(accountId, shadow, accountId).update();
        db.sql("DELETE FROM weekly_result WHERE account_id = ?").param(shadow).update();
        db.sql("""
                INSERT INTO weekly_absence (settlement_id, account_id, content_key)
                SELECT settlement_id, ?, content_key FROM weekly_absence WHERE account_id = ? ON CONFLICT DO NOTHING
                """).params(accountId, shadow).update();
        db.sql("DELETE FROM weekly_absence WHERE account_id = ?").param(shadow).update();
        db.sql("DELETE FROM account WHERE id = ?").param(shadow).update();
    }
}
