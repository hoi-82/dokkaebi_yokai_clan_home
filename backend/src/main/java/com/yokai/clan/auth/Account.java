package com.yokai.clan.auth;

import java.math.BigDecimal;
import java.time.Instant;

import com.yokai.clan.common.Roles;

public record Account(
        long id,
        String discordId,
        String discordName,
        String discordAvatar,
        String role,
        String status,
        Long characterId,
        String nickname,
        Long declaredPower,
        BigDecimal points,
        Instant joinedAt) {

    public boolean active() { return Roles.ACTIVE.equals(status); }
    public boolean admin() { return active() && Roles.isAdmin(role); }
    public boolean canBus() { return active() && Roles.canBus(role); }

    public String avatarUrl() {
        if (discordAvatar == null || discordAvatar.isBlank()) return null;
        return "https://cdn.discordapp.com/avatars/" + discordId + "/" + discordAvatar + ".png?size=64";
    }
}
