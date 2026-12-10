package com.yokai.clan.sync;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import javax.imageio.ImageIO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.yokai.clan.common.AppProperties;

/**
 * 게임 문파원 목록 캡처에서 (직위, 전투력, 닉네임)을 읽는다.
 * 3배 확대 · 흑백 · 반전 후 줄 단위로 읽어 "전투력 000,000 닉네임" 줄을 찾고,
 * 바로 윗줄의 직위 배지(문주 · 부문주 · 문파원)를 같은 순서로 짝짓는다.
 * 결과는 운영진이 화면에서 확인 · 수정한 뒤 확정한다.
 */
@Service
public class OcrService {
    private static final Logger log = LoggerFactory.getLogger(OcrService.class);

    public record Row(String nickname, String gameRank, long power) {}

    private final String cmd;

    public OcrService(AppProperties props) {
        this.cmd = props.tesseractCmd() == null || props.tesseractCmd().isBlank() ? "tesseract" : props.tesseractCmd();
    }

    public List<Row> read(Path imagePath) {
        try {
            BufferedImage src = ImageIO.read(imagePath.toFile());
            if (src == null) throw new IllegalArgumentException("이미지를 읽을 수 없습니다. (PNG · JPG)");
            return read(src);
        } catch (IOException e) {
            throw new IllegalStateException("이미지 읽기 실패", e);
        }
    }

    private static final Pattern LINE_POWER = Pattern.compile("(\\d{1,3}(?:[,.]\\d{3})+)\\s*([가-힣A-Za-z0-9]*)");
    private static final Pattern LINE_RANK = Pattern.compile("부문주|문주|문파[원월]|파원");

    public List<Row> read(BufferedImage src) throws IOException {
        String text = run(prep(src, 3), "kor+eng", 6, false);
        List<String> lines = new ArrayList<>();
        for (String l : text.split("\n")) if (!l.isBlank()) lines.add(l);
        List<Row> rows = new ArrayList<>();
        for (int i = 0; i < lines.size(); i++) {
            String line = lines.get(i);
            Matcher m = LINE_POWER.matcher(line);
            List<long[]> found = new ArrayList<>();
            List<String> names = new ArrayList<>();
            while (m.find()) {
                long power = Long.parseLong(m.group(1).replaceAll("\\D", ""));
                if (power < 10000) continue;
                found.add(new long[]{power, m.start()});
                names.add(m.group(2));
            }
            if (found.isEmpty()) continue;
            // 직위 배지는 바로 윗줄에 같은 순서로 있다
            List<String> ranks = new ArrayList<>();
            if (i > 0) {
                Matcher r = LINE_RANK.matcher(lines.get(i - 1));
                while (r.find()) ranks.add(rank(r.group()));
            }
            for (int j = 0; j < found.size(); j++) {
                String rk = ranks.size() == found.size() ? ranks.get(j) : "문파원";
                rows.add(new Row(names.get(j), rk, found.get(j)[0]));
            }
        }
        return rows;
    }

    static String rank(String badge) {
        if (badge.startsWith("부")) return "부문주";
        if (badge.contains("파")) return "문파원";
        return "문주";
    }


    /** 확대 + 흑백 + 반전 (어두운 배경의 밝은 글자 → 흰 바탕 검은 글자) */
    static BufferedImage prep(BufferedImage src, int k) {
        int w = src.getWidth() * k, h = src.getHeight() * k;
        BufferedImage big = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = big.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g.setColor(Color.BLACK);
        g.fillRect(0, 0, w, h);
        g.drawImage(src, 0, 0, w, h, null);
        g.dispose();
        BufferedImage out = new BufferedImage(w, h, BufferedImage.TYPE_BYTE_GRAY);
        for (int yy = 0; yy < h; yy++) {
            for (int xx = 0; xx < w; xx++) {
                int rgb = big.getRGB(xx, yy);
                int r = (rgb >> 16) & 255, gg = (rgb >> 8) & 255, b = rgb & 255;
                int lum = (int) Math.round(0.299 * r + 0.587 * gg + 0.114 * b);
                int v = 255 - lum;
                out.getRaster().setSample(xx, yy, 0, v);
            }
        }
        return out;
    }



    private String run(BufferedImage img, String lang, int psm, boolean tsv) throws IOException {
        Path tmp = Files.createTempFile("ocr", ".png");
        try {
            ImageIO.write(img, "png", tmp.toFile());
            List<String> args = new ArrayList<>(List.of(cmd, tmp.toString(), "-", "-l", lang, "--psm", String.valueOf(psm)));
            if (tsv) args.add("tsv");
            Process p = new ProcessBuilder(args).redirectError(ProcessBuilder.Redirect.DISCARD).start();
            byte[] bytes = p.getInputStream().readAllBytes();
            if (!p.waitFor(60, TimeUnit.SECONDS)) {
                p.destroyForcibly();
                throw new IOException("OCR 시간 초과");
            }
            return new String(bytes, StandardCharsets.UTF_8);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IOException("OCR 중단", e);
        } finally {
            Files.deleteIfExists(tmp);
        }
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
