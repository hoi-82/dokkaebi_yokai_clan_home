package com.yokai.clan;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yokai.clan.play.RaceSim;

/**
 * 서버 레이스 계산이 화면(frontend/src/lib/race.ts)과 같은 결과를 내는지 확인한다.
 * race-golden.json 은 race.ts 로 계산한 결과다. 계산을 고치면 두 파일을 함께 고치고 다시 만든다.
 */
class RaceSimTest {
    @Test
    void sameResultAsBrowser() throws Exception {
        try (InputStream in = getClass().getResourceAsStream("/race-golden.json")) {
            JsonNode cases = new ObjectMapper().readTree(in);
            for (JsonNode c : cases) {
                int[] counts = new int[c.get("counts").size()];
                for (int i = 0; i < counts.length; i++) counts[i] = c.get("counts").get(i).asInt();
                List<String> skills = new ArrayList<>();
                c.get("skills").forEach(s -> skills.add(s.asText()));
                RaceSim.Result r = new RaceSim(c.get("seed").asInt(), counts, skills, c.get("every").asDouble(), c.get("rule").asText(), c.get("n").asInt()).run();
                String label = c.get("rule").asText() + " seed " + c.get("seed").asInt();
                assertEquals(c.get("marbles").asInt(), r.marbleCount(), label + " marbles");
                assertEquals(c.get("finished").asInt(), r.finishedCount(), label + " finished");
                assertEquals(c.get("winner").asInt(), r.winner(), label + " winner");
                assertEquals(c.get("winIdx").asInt(), r.winIdx(), label + " winIdx");
                assertEquals(c.get("winT").asDouble(), r.winT(), 0.0, label + " winT");
                assertEquals(c.get("fingerprint").asText(), r.fingerprint(), label + " fingerprint");
            }
        }
    }
}
