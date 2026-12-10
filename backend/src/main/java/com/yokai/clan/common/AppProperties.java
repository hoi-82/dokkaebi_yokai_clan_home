package com.yokai.clan.common;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app")
public record AppProperties(
        String frontendUrl,
        String uploadDir,
        String bootstrapAdminDiscordIds,
        boolean devLogin,
        String foundedAt,
        String tesseractCmd,
        int proofRetentionDays) {

    public Set<String> bootstrapIds() {
        if (bootstrapAdminDiscordIds == null) return Set.of();
        return Arrays.stream(bootstrapAdminDiscordIds.split(","))
                .map(String::trim).filter(s -> !s.isEmpty()).collect(Collectors.toSet());
    }

    public String frontend() {
        return frontendUrl == null ? "" : frontendUrl.replaceAll("/+$", "");
    }
}
