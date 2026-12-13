package com.yokai.clan.sync;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import javax.imageio.stream.MemoryCacheImageOutputStream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.Base64ImageSource;
import com.anthropic.models.messages.ContentBlockParam;
import com.anthropic.models.messages.Message;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.StopReason;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * 게임 문파원 목록 캡처에서 (직위, 닉네임, 전투력)을 읽는다.
 * Claude(Haiku 5.5)에게 이미지를 보내고, 표를 JSON 배열로 받는다.
 * 결과는 운영진이 화면에서 확인 · 수정한 뒤 확정한다.
 */
@Service
public class OcrService {
    private static final Logger log = LoggerFactory.getLogger(OcrService.class);

    /** 기본 판독 모델. OCR_MODEL 환경변수로 바꿀 수 있다 (예: claude-sonnet-5-5, claude-opus-5-5). */
    static final String DEFAULT_MODEL = "claude-haiku-5-5";

    /** 긴 변을 이 크기 안으로 줄여서 보낸다 (이미지 토큰 · 5MB 제한 대비). */
    private static final int MAX_SIDE = 2000;
    /** 작은 캡처는 긴 변이 이 크기가 되도록 키워서 작은 한글 글자를 읽기 쉽게 한다 (최대 2배). */
    private static final int MIN_SIDE = 1200;

    static final String PROMPT = """
            이 이미지는 게임 '문파원' 목록 화면 캡처다. 화면에 보이는 모든 멤버 카드를 위에서 아래, 왼쪽에서 오른쪽 순서로 읽어라.
            각 카드에는 직위 표시(왕관 아이콘과 '문주' 또는 '부문주', 아이콘 없이 '문파원'), '전투력 숫자', '닉네임'이 있다.
            오른쪽 위에 '접속 중' 대신 '내 도사' 등 다른 표시가 있는 카드도 빠짐없이 포함한다.
            다음 형식의 JSON 배열만 출력하라. 설명, 마크다운, 코드블록은 쓰지 마라.
            [{"rank":"문주|부문주|문파원","nickname":"닉네임","power":숫자}]
            - power 는 쉼표를 뺀 정수로 쓴다. 예: 657,960 -> 657960
            - 닉네임은 보이는 글자 그대로 쓴다. 비슷한 모양의 글자(예: 웃/옷, 둥/동, 쨩/짱, 겜/켐, 랭/랑)는 획을 자세히 보고 구분한다.
            - 닉네임 오른쪽의 '...' 버튼은 닉네임이 아니다.
            - 카드가 없으면 []를 출력한다.
            """;

    public record Row(String nickname, String gameRank, long power) {}

    private final String apiKey;
    private final String baseUrl;
    private final String model;
    private final ObjectMapper om = new ObjectMapper();
    private volatile AnthropicClient client;

    public OcrService(@Value("${ANTHROPIC_API_KEY:}") String apiKey, @Value("${ANTHROPIC_BASE_URL:}") String baseUrl,
                      @Value("${OCR_MODEL:" + DEFAULT_MODEL + "}") String model) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.baseUrl = baseUrl == null ? "" : baseUrl.trim();
        this.model = model == null || model.isBlank() ? DEFAULT_MODEL : model.trim();
    }

    private AnthropicClient client() throws IOException {
        if (apiKey.isEmpty()) throw new IOException("ANTHROPIC_API_KEY 가 설정되지 않았습니다.");
        if (client == null) {
            synchronized (this) {
                // 화면 요청은 Vercel 을 거쳐 최대 120초까지 기다린다: 한 번 50초 + 재시도 1번 안에 끝낸다
                var b = AnthropicOkHttpClient.builder().apiKey(apiKey)
                        .timeout(java.time.Duration.ofSeconds(50)).maxRetries(1);
                if (!baseUrl.isEmpty()) b.baseUrl(baseUrl);
                client = b.build();
            }
        }
        return client;
    }

    /** 캡처 한 장을 읽어 문파원 줄 목록을 돌려준다. */
    public List<Row> read(BufferedImage src) throws IOException {
        return parse(ask(src, PROMPT));
    }

    static final String ABSENCE_PROMPT = """
            이 이미지는 디스코드 봇이 올린 문파 콘텐츠 참여 집계 메시지 캡처다.
            메시지에서 '미참여'(또는 불참) 목록과 '분신'(분신으로만 참여) 목록에 있는 닉네임을 모두 읽어라.
            다음 형식의 JSON 객체만 출력하라. 설명, 마크다운, 코드블록은 쓰지 마라.
            {"outs":["닉네임"],"clones":["닉네임"]}
            - 닉네임은 보이는 글자 그대로 쓴다. 비슷한 모양의 글자(예: 웃/옷, 둥/동, 쨩/짱)는 획을 자세히 보고 구분한다.
            - 참여한 사람 목록은 쓰지 않는다. 목록이 없거나 비어 있으면 빈 배열로 쓴다.
            """;

    public record Absence(List<String> outs, List<String> clones) {}

    /** 콘텐츠 참여 집계 캡처에서 미참여 · 분신 닉네임을 읽는다. */
    public Absence readAbsence(BufferedImage src) throws IOException {
        String text = ask(src, ABSENCE_PROMPT);
        int from = text.indexOf('{'), to = text.lastIndexOf('}');
        if (from < 0 || to < from) {
            log.warn("집계 캡처 판독 응답에 JSON 이 없습니다: {}", abbreviate(text));
            throw new IOException("캡처를 읽지 못했습니다.");
        }
        JsonNode o = om.readTree(text.substring(from, to + 1));
        return new Absence(names(o.path("outs")), names(o.path("clones")));
    }

    private static List<String> names(JsonNode arr) {
        List<String> out = new ArrayList<>();
        for (JsonNode n : arr) { String t = n.asText("").trim(); if (!t.isEmpty() && !out.contains(t)) out.add(t); }
        return out;
    }

    private String ask(BufferedImage src, String prompt) throws IOException {
        String base64 = Base64.getEncoder().encodeToString(jpeg(src));
        MessageCreateParams params = MessageCreateParams.builder()
                .model(model)
                .maxTokens(8192L)
                .outputConfig(OutputConfig.builder().effort(OutputConfig.Effort.LOW).build())
                .addUserMessageOfContentBlockParams(List.of(
                        ContentBlockParam.ofImage(Base64ImageSource.builder()
                                .data(base64)
                                .mediaType(Base64ImageSource.MediaType.IMAGE_JPEG)
                                .build()),
                        ContentBlockParam.ofText(prompt)))
                .build();
        Message res;
        try {
            res = client().messages().create(params);
        } catch (RuntimeException e) {
            throw new IOException("Claude 호출 실패: " + e.getMessage(), e);
        }
        var stop = res.stopReason().orElse(null);
        if (StopReason.REFUSAL.equals(stop) || StopReason.MAX_TOKENS.equals(stop)) {
            log.warn("캡처 판독이 끝까지 되지 않았습니다: stop_reason={}", stop);
            throw new IOException("캡처를 읽지 못했습니다 (" + stop + ").");
        }
        return res.content().stream()
                .flatMap(b -> b.text().stream())
                .map(t -> t.text())
                .reduce("", (a, b) -> a + b);
    }

    /** 응답 텍스트에서 JSON 배열을 찾아 Row 로 바꾼다. 형식이 틀린 줄은 건너뛴다. */
    List<Row> parse(String text) throws IOException {
        int from = text.indexOf('['), to = text.lastIndexOf(']');
        if (from < 0 || to < from) {
            log.warn("캡처 판독 응답에 JSON 배열이 없습니다: {}", abbreviate(text));
            throw new IOException("캡처를 읽지 못했습니다.");
        }
        JsonNode arr = om.readTree(text.substring(from, to + 1));
        List<Row> rows = new ArrayList<>();
        for (JsonNode n : arr) {
            String nick = n.path("nickname").asText("").trim();
            JsonNode pw = n.path("power");
            long power = pw.isNumber() ? pw.asLong() : parsePower(pw.asText(""));
            if (nick.isEmpty() || power < 10000) continue;
            rows.add(new Row(nick, normalizeRank(n.path("rank").asText("")), power));
        }
        return rows;
    }

    static long parsePower(String s) {
        String digits = s.replaceAll("\\D", "");
        return digits.isEmpty() ? 0 : Long.parseLong(digits);
    }

    static String normalizeRank(String r) {
        if (r.contains("부")) return "부문주";
        if (r.contains("문주")) return "문주";
        return "문파원";
    }

    private static String abbreviate(String s) {
        return s.length() > 200 ? s.substring(0, 200) + "..." : s;
    }

    /** 긴 변을 1200~2000px 로 맞춘 흰 바탕 JPEG(품질 0.9). 투명 픽셀이 검게 번지지 않게 흰 바탕에 그린다. */
    static byte[] jpeg(BufferedImage src) throws IOException {
        double k = scale(Math.max(src.getWidth(), src.getHeight()));
        int w = Math.max(1, (int) Math.round(src.getWidth() * k));
        int h = Math.max(1, (int) Math.round(src.getHeight() * k));
        BufferedImage rgb = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = rgb.createGraphics();
        g.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION, java.awt.RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setColor(Color.WHITE);
        g.fillRect(0, 0, w, h);
        g.drawImage(src, 0, 0, w, h, null);
        g.dispose();

        ImageWriter writer = ImageIO.getImageWritersByFormatName("jpeg").next();
        ImageWriteParam p = writer.getDefaultWriteParam();
        p.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
        p.setCompressionQuality(0.9f);
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try (ImageOutputStream ios = new MemoryCacheImageOutputStream(bos)) {
            writer.setOutput(ios);
            writer.write(null, new IIOImage(rgb, null, null), p);
        } finally {
            writer.dispose();
        }
        return bos.toByteArray();
    }

    static double scale(int longSide) {
        if (longSide > MAX_SIDE) return (double) MAX_SIDE / longSide;
        if (longSide < MIN_SIDE) return Math.min(2.0, (double) MIN_SIDE / longSide);
        return 1.0;
    }

    /** 한글 자모 단위 유사도(0~1). 닉네임 오인식 보정 후보를 고를 때 쓴다. */
    public static double similarity(String a, String b) {
        String x = jamo(a), y = jamo(b);
        if (x.isEmpty() || y.isEmpty()) return 0;
        int[][] d = new int[x.length() + 1][y.length() + 1];
        for (int i = 0; i <= x.length(); i++) d[i][0] = i;
        for (int j = 0; j <= y.length(); j++) d[0][j] = j;
        for (int i = 1; i <= x.length(); i++)
            for (int j = 1; j <= y.length(); j++)
                d[i][j] = Math.min(Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1), d[i - 1][j - 1] + (x.charAt(i - 1) == y.charAt(j - 1) ? 0 : 1));
        return 1.0 - d[x.length()][y.length()] / (double) Math.max(x.length(), y.length());
    }

    static String jamo(String s) {
        StringBuilder sb = new StringBuilder();
        for (char ch : s.toCharArray()) {
            if (ch >= 0xAC00 && ch <= 0xD7A3) {
                int c = ch - 0xAC00;
                sb.append((char) ('ᄀ' + c / 588)).append((char) ('ᅡ' + (c % 588) / 28));
                if (c % 28 != 0) sb.append((char) ('ᆧ' + c % 28));
            } else sb.append(Character.toLowerCase(ch));
        }
        return sb.toString();
    }
}
