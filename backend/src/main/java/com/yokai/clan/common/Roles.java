package com.yokai.clan.common;

import java.util.Map;

public final class Roles {
    public static final String SUPER = "SUPER";
    public static final String MASTER = "MASTER";
    public static final String VICE_MASTER = "VICE_MASTER";
    public static final String DRIVER = "DRIVER";
    public static final String MEMBER = "MEMBER";

    public static final String GUEST = "GUEST";
    public static final String PENDING = "PENDING";
    public static final String ACTIVE = "ACTIVE";

    private static final Map<String, String> LABEL = Map.of(
            SUPER, "관리자", MASTER, "문주", VICE_MASTER, "부문주", DRIVER, "기사", MEMBER, "문파원");

    private Roles() {}

    public static String label(String role) { return LABEL.getOrDefault(role, "문파원"); }

    /**
     * 다른 사람에게 보이는 권한. 관리자(SUPER)는 사이트 운영 권한일 뿐이라
     * 겉으로는 게임 직위(문주 · 부문주)를 따르고, 그 외에는 문파원으로 보인다.
     */
    public static String publicRole(String role, String gameRank) {
        if (!SUPER.equals(role)) return role;
        if ("문주".equals(gameRank)) return MASTER;
        if ("부문주".equals(gameRank)) return VICE_MASTER;
        return MEMBER;
    }

    public static String publicLabel(String role, String gameRank) { return label(publicRole(role, gameRank)); }

    public static boolean isAdmin(String role) {
        return SUPER.equals(role) || MASTER.equals(role) || VICE_MASTER.equals(role);
    }

    public static boolean canBus(String role) { return isAdmin(role) || DRIVER.equals(role); }

    /** 화면에서 지정할 수 있는 권한 */
    public static boolean assignable(String role) {
        return MASTER.equals(role) || VICE_MASTER.equals(role) || DRIVER.equals(role) || MEMBER.equals(role);
    }

    /** 게임 내 직위(캡처) → 홈페이지 권한 */
    public static String fromGameRank(String gameRank, String current) {
        if (SUPER.equals(current)) return SUPER;
        if ("문주".equals(gameRank)) return MASTER;
        if ("부문주".equals(gameRank)) return VICE_MASTER;
        if (DRIVER.equals(current)) return DRIVER;
        return MEMBER;
    }
}
