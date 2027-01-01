package com.yokai.clan.weekly;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.Test;

class CaptureParseTest {
    static final String CHAT = """
            반가워, 도사. 이 몸은 묘선생! 오늘은 어떤 것을 알려줄까?
            저번주와 저저번주 문파컨텐츠4종 미참여자 알려줘. 분신은 미참여로 집계해.
            묘로롱~! 저번주(12월 23일 → 12월 29일)는 분신 참여도 미참여로 보면, 요신 토벌령: 수란, 초석, 가지순대, 지배입니다, 마한, 냉방, 에스텔, 송, QQQQQQ, 달려라미끼상; 결계지 방어: 수란, 초석, 지배입니다, 마한, 냉방, 에스텔, 송, 달려라미끼상이야. 미혹의 정원: 짜내들, 베이비샤크, 러커, 국법, 몽련귀, QQQQQQ, 달려라미끼상; 신기쟁탈전: 종꾸, 목신, 송, 국법, 몽련귀, QQQQQ, 달려라미끼상이 미참여야. 저저번주 내역은 지금 알려줄 수 없고, 집계 과정에서 약간의 차이가 있을 수 있어.""";

    @Test
    void chatMessage() {
        var p = WeeklyService.parseCapture(CHAT);
        assertEquals(List.of("수란", "초석", "가지순대", "지배입니다", "마한", "냉방", "에스텔", "송", "QQQQQQ", "달려라미끼상"), p.get("YOSIN"));
        assertEquals(List.of("수란", "초석", "지배입니다", "마한", "냉방", "에스텔", "송", "달려라미끼상이야"), p.get("GYEOLGYE"));
        assertEquals(List.of("짜내들", "베이비샤크", "러커", "국법", "몽련귀", "QQQQQQ", "달려라미끼상"), p.get("MIHOK"));
        assertEquals(List.of("종꾸", "목신", "송", "국법", "몽련귀", "QQQQQ", "달려라미끼상이"), p.get("SINGI"));

        List<WeeklyService.Member> ms = new ArrayList<>();
        long id = 1;
        for (String n : List.of("수란", "초석", "지배입니다", "마한", "냉방", "에스텔", "송", "QQQQQQ", "달려라미끼상", "짜내들", "베이비샤크", "러커", "국법", "몽련귀", "종꾸", "목신", "가지"))
            ms.add(new WeeklyService.Member(id++, n, "MEMBER", 0, Map.of(), false));
        assertEquals(Optional.of(9L), WeeklyService.matchCaptured("달려라미끼상이야", ms));
        assertEquals(Optional.of(9L), WeeklyService.matchCaptured("달려라미끼상이", ms));
        assertEquals(Optional.of(3L), WeeklyService.matchCaptured("지배입니다", ms));  // 닉네임 자체가 '입니다'로 끝나도 그대로
        assertEquals(Optional.of(8L), WeeklyService.matchCaptured("QQQQQ", ms));
    }

    @Test
    void listPerLine() {
        var p = WeeklyService.parseCapture("요신토벌령\n수란\n초석\n\n결계지방어\n@냉방 (분신)\n송\n\n수고했어!");
        assertEquals(List.of("수란", "초석"), p.get("YOSIN"));
        assertEquals(List.of("냉방", "송"), p.get("GYEOLGYE"));
    }
}
