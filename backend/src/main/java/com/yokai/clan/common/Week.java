package com.yokai.clan.common;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.TemporalAdjusters;

/** 주간 기준: 수요일 05:00 (KST) 시작 */
public final class Week {
    public static final ZoneId KST = ZoneId.of("Asia/Seoul");
    private static final LocalTime RESET = LocalTime.of(5, 0);

    private Week() {}

    /** 이 시각이 속한 주의 시작 수요일 날짜 */
    public static LocalDate startOf(Instant t) {
        ZonedDateTime z = t.atZone(KST);
        LocalDate d = z.toLocalDate();
        if (z.toLocalTime().isBefore(RESET)) d = d.minusDays(1);
        return d.with(TemporalAdjusters.previousOrSame(DayOfWeek.WEDNESDAY));
    }

    public static Instant begin(LocalDate weekStart) {
        return weekStart.atTime(RESET).atZone(KST).toInstant();
    }

    public static Instant end(LocalDate weekStart) {
        return begin(weekStart.plusDays(7));
    }

    public static boolean isWednesday(LocalDate d) {
        return d.getDayOfWeek() == DayOfWeek.WEDNESDAY;
    }
}
