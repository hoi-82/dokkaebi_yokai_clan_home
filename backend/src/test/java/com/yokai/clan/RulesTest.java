package com.yokai.clan;

import com.yokai.clan.common.Week;
import com.yokai.clan.sync.OcrService;
import com.yokai.clan.weekly.WeeklyService;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** 주간 경계 · 순위 포인트 · 닉네임 유사도 규칙 */
class RulesTest {

    @Test
    void weekStartsWednesday0500Kst() {
        // 2026-12-09(수) 04:59 KST = 12-08 19:59Z → 지난주(12-02) 소속
        assertEquals(LocalDate.of(2026, 12, 2), Week.startOf(Instant.parse("2026-12-08T19:59:00Z")));
        // 2026-12-09(수) 05:00 KST = 12-08 20:00Z → 이번 주(12-09) 시작
        assertEquals(LocalDate.of(2026, 12, 9), Week.startOf(Instant.parse("2026-12-08T20:00:00Z")));
        // 화요일 밤도 같은 주
        assertEquals(LocalDate.of(2026, 12, 9), Week.startOf(Instant.parse("2026-12-15T14:00:00Z")));
        assertEquals(Instant.parse("2026-12-15T20:00:00Z"), Week.end(LocalDate.of(2026, 12, 9)));
    }

    @Test
    void powerTierPoints() {
        assertEquals(10, WeeklyService.tierPoints(1));
        assertEquals(10, WeeklyService.tierPoints(10));
        assertEquals(8, WeeklyService.tierPoints(11));
        assertEquals(2, WeeklyService.tierPoints(50));
        assertEquals(0, WeeklyService.tierPoints(51));
    }

    @Test
    void contentScoreByAttempts() {
        java.math.BigDecimal full = WeeklyService.FULL;
        assertEquals("2.50", WeeklyService.score(full, 1, 1).toPlainString());
        assertEquals("0.00", WeeklyService.score(full, 0, 1).toPlainString());
        assertEquals("1.67", WeeklyService.score(full, 2, 3).toPlainString());
        assertEquals("0.83", WeeklyService.score(full, 1, 3).toPlainString());
        assertEquals("1.25", WeeklyService.score(full, 1, 2).toPlainString());
    }

    @Test
    void weeklyCaptureText() {
        var p = WeeklyService.parseCapture("요신 토벌령: 수란, 초석, 가지순대; 결계지 방어: 수란, 초석");
        assertEquals(java.util.List.of("YOSIN", "GYEOLGYE"), java.util.List.copyOf(p.keySet()));
        assertEquals(java.util.List.of("수란", "초석", "가지순대"), p.get("YOSIN"));
        assertEquals(java.util.List.of("수란", "초석"), p.get("GYEOLGYE"));
        // 줄바꿈 · 띄어쓰기 없는 이름 · 이름 없는 콘텐츠 · 비슷한 글자
        var q = WeeklyService.parseCapture("신기쟁탈전 :\n미혹의 정원: @달빛\n요신토벌렁: 하나，둘");
        assertEquals(java.util.List.of(), q.get("SINGI"));
        assertEquals(java.util.List.of("달빛"), q.get("MIHOK"));
        assertEquals(java.util.List.of("하나", "둘"), q.get("YOSIN"));
        assertEquals(0, WeeklyService.parseCapture("아무 글자").size());
    }

    @Test
    void similarNicknames() {
        assertTrue(OcrService.similarity("종꾸", "종구") >= 0.75);
        assertTrue(OcrService.similarity("냥방", "냠방") >= 0.75);
        assertTrue(OcrService.similarity("이찬슬", "강려칸") < 0.5);
        assertEquals(1.0, OcrService.similarity("미띤도사", "미띤도사"));
    }
}
