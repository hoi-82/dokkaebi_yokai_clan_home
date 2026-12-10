package com.yokai.clan.sync;

import static org.assertj.core.api.Assertions.assertThat;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import javax.imageio.ImageIO;

import org.junit.jupiter.api.Test;

import com.sun.net.httpserver.HttpServer;

class OcrServiceTest {

    @Test
    void parsesJsonAndNormalizesRanks() throws IOException {
        var svc = new OcrService("k", "", "");
        String text = "여기 결과입니다:\n```json\n[{\"rank\":\"문주\",\"nickname\":\"독주\",\"power\":\"907,887\"},"
                + "{\"rank\":\"부문주\",\"nickname\":\"지배입니다\",\"power\":826586},"
                + "{\"rank\":\"문파원\",\"nickname\":\"\",\"power\":700000},"
                + "{\"rank\":\"문파원\",\"nickname\":\"잡음\",\"power\":123}]\n```";
        List<OcrService.Row> rows = svc.parse(text);
        assertThat(rows).containsExactly(
                new OcrService.Row("독주", "문주", 907887L),
                new OcrService.Row("지배입니다", "부문주", 826586L));
    }

    @Test
    void emptyOrBrokenAnswerIsAnError() {
        var svc = new OcrService("k", "", "");
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> svc.parse("읽을 수 없습니다"))
                .isInstanceOf(IOException.class);
    }

    @Test
    void smallCaptureIsEnlargedUpTo2x() throws IOException {
        BufferedImage small = new BufferedImage(608, 632, BufferedImage.TYPE_INT_RGB);
        BufferedImage back = ImageIO.read(new ByteArrayInputStream(OcrService.jpeg(small)));
        assertThat(back.getHeight()).isEqualTo(1200);
        assertThat(OcrService.scale(400)).isEqualTo(2.0);
        assertThat(OcrService.scale(1500)).isEqualTo(1.0);
    }

    @Test
    void jpegShrinksLongSideAndIsWhiteBackground() throws IOException {
        BufferedImage big = new BufferedImage(4000, 1000, BufferedImage.TYPE_INT_ARGB); // 투명 배경
        byte[] out = OcrService.jpeg(big);
        BufferedImage back = ImageIO.read(new ByteArrayInputStream(out));
        assertThat(back.getWidth()).isEqualTo(2000);
        assertThat(back.getHeight()).isEqualTo(500);
        int rgb = back.getRGB(10, 10) & 0xFFFFFF;
        assertThat(rgb).isGreaterThan(0xF0F0F0);
    }

    /** SDK 가 실제로 보내는 요청 형식(이미지 블록, 모델, 키 헤더)과 응답 파싱을 가짜 서버로 확인한다. */
    @Test
    void sendsImageToClaudeAndParsesAnswer() throws Exception {
        AtomicReference<String> body = new AtomicReference<>();
        AtomicReference<String> key = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1/messages", ex -> {
            body.set(new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            key.set(ex.getRequestHeaders().getFirst("Authorization"));
            String json = "{\"id\":\"msg_1\",\"type\":\"message\",\"role\":\"assistant\",\"model\":\"claude-haiku-5-5\","
                    + "\"content\":[{\"type\":\"text\",\"text\":\"[{\\\"rank\\\":\\\"문파원\\\",\\\"nickname\\\":\\\"텔\\\",\\\"power\\\":683358}]\"}],"
                    + "\"stop_reason\":\"end_turn\",\"stop_sequence\":null,"
                    + "\"usage\":{\"input_tokens\":10,\"output_tokens\":5}}";
            byte[] b = json.getBytes(StandardCharsets.UTF_8);
            ex.getResponseHeaders().add("Content-Type", "application/json");
            ex.sendResponseHeaders(200, b.length);
            try (OutputStream os = ex.getResponseBody()) { os.write(b); }
        });
        server.start();
        try {
            var svc = new OcrService("test-key", "http://127.0.0.1:" + server.getAddress().getPort(), "");
            List<OcrService.Row> rows = svc.read(new BufferedImage(608, 632, BufferedImage.TYPE_INT_RGB));
            assertThat(rows).containsExactly(new OcrService.Row("텔", "문파원", 683358L));
            assertThat(key.get()).isEqualTo("Bearer test-key"); // SDK 3.x 는 API 키를 Bearer 로 보낸다
            assertThat(body.get()).contains("\"model\":\"claude-haiku-5-5\"")
                    .contains("\"type\":\"image\"").contains("\"media_type\":\"image/jpeg\"")
                    .contains("\"effort\":\"low\"");
        } finally {
            server.stop(0);
        }
    }
}
