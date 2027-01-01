package com.yokai.clan.weekly;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.common.Roles;
import com.yokai.clan.common.Week;
import com.yokai.clan.files.FileService;
import com.yokai.clan.member.MemberService;
import com.yokai.clan.point.PointService;
import com.yokai.clan.sync.OcrService;

/**
 * 주간 포인트 적립 (수요일 05:00 ~ 다음 수요일 05:00)
 * - 전투력 순위: 1~10위 10P, 11~20위 8P, 21~30위 6P, 31~40위 4P, 41~50위 2P
 * - 콘텐츠: 요신토벌령 · 결계지방어(재도전 최대 3회) · 신기쟁탈전 · 미혹의정원(1회), 만점 2.5P
 *   점수 = 2.5P × 참여 회차 ÷ 도전 횟수 (소수점 둘째 자리 반올림)
 *   기본은 모두 참여. 회차 칸을 눌러 미참여를 직접 표시한다.
 *   결과 캡처 한 장("요신 토벌령: 수란, 초석; 결계지 방어: 수란")을 읽으면 적힌 콘텐츠마다 이름을 1회차 미참여로 넣는다.
 * - 버스 운행 포인트는 운행 때 이미 지급되므로, 확정 시에는 전투력 + 콘텐츠만 지급하고 합계(MVP)에만 더한다.
 */
@Service
public class WeeklyService {
    private static final Logger log = LoggerFactory.getLogger(WeeklyService.class);

    public record Content(String key, String name, BigDecimal points, boolean retry) {}

    public static final BigDecimal FULL = new BigDecimal("2.5");
    public static final List<Content> CONTENTS = List.of(
            new Content("YOSIN", "요신토벌령", FULL, true), new Content("GYEOLGYE", "결계지방어", FULL, true),
            new Content("SINGI", "신기쟁탈전", FULL, false), new Content("MIHOK", "미혹의정원", FULL, false));
    public static final int[][] TIERS = {{1, 10, 10}, {11, 20, 8}, {21, 30, 6}, {31, 40, 4}, {41, 50, 2}};
    public static final int MAX_ATTEMPTS = 3;

    private final JdbcClient db;
    private final PointService points;
    private final FileService files;
    private final OcrService ocr;
    private final ObjectMapper om;

    public WeeklyService(JdbcClient db, PointService points, FileService files, OcrService ocr, ObjectMapper om) {
        this.db = db;
        this.points = points;
        this.files = files;
        this.ocr = ocr;
        this.om = om;
    }

    public static int tierPoints(int place) {
        for (int[] t : TIERS) if (place >= t[0] && place <= t[1]) return t[2];
        return 0;
    }

    public static Content content(String key) {
        return CONTENTS.stream().filter(c -> c.key().equals(key)).findFirst().orElseThrow(() -> ApiException.bad("없는 콘텐츠: " + key));
    }

    static BigDecimal round2(BigDecimal x) { return x.setScale(2, RoundingMode.HALF_UP); }

    /** 2.5P × 참여 ÷ 도전 */
    public static BigDecimal score(BigDecimal full, int attended, int attempts) {
        if (attempts <= 0) return round2(full);
        return full.multiply(BigDecimal.valueOf(attended)).divide(BigDecimal.valueOf(attempts), 2, RoundingMode.HALF_UP);
    }

    record Settlement(long id, LocalDate weekStart, String status, Instant confirmedAt) {}

    Optional<Settlement> settlement(LocalDate weekStart) {
        return db.sql("SELECT * FROM weekly_settlement WHERE week_start = ?").param(weekStart)
                .query((rs, i) -> new Settlement(rs.getLong("id"), rs.getObject("week_start", LocalDate.class), rs.getString("status"),
                        Fmt.instant(rs.getObject("confirmed_at", OffsetDateTime.class)))).optional();
    }

    long ensure(LocalDate weekStart) {
        db.sql("INSERT INTO weekly_settlement (week_start) VALUES (?) ON CONFLICT (week_start) DO NOTHING").param(weekStart).update();
        return settlement(weekStart).orElseThrow().id();
    }

    long open(LocalDate weekStart) {
        check(weekStart);
        var st = settlement(weekStart);
        if (st.isPresent() && "CONFIRMED".equals(st.get().status())) throw ApiException.bad("이미 확정된 주입니다.");
        return ensure(weekStart);
    }

    public static LocalDate check(LocalDate weekStart) {
        if (!Week.isWednesday(weekStart)) throw ApiException.bad("주간 시작일은 수요일이어야 합니다.");
        return weekStart;
    }

    record Member(long id, String name, String role, long power, Map<String, Object> charImage, boolean unreg) {}

    /** 그 주가 끝나기 전 마지막 기록 기준 전투력 (기록 없으면 신청 전투력).
     *  그 주가 끝나기 전에 가입했거나, 가입은 나중이어도 캐릭터가 그 전에 문파에 있었던 사람을 넣는다. */
    List<Member> membersAt(Instant end) {
        return db.sql("""
                SELECT a.id, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.role, c.game_rank, a.status,
                       COALESCE((SELECT p.power FROM power_record p WHERE p.character_id = a.character_id AND p.recorded_at < ?
                                 ORDER BY p.recorded_at DESC LIMIT 1), c.power, a.declared_power, 0) AS power,
                       a.char_image_id, a.char_nw, a.char_nh, a.char_s, a.char_x, a.char_y
                FROM account a LEFT JOIN game_character c ON c.id = a.character_id
                WHERE a.status IN ('ACTIVE', 'UNREG')
                  AND (a.joined_at IS NULL OR a.joined_at < ? OR c.first_seen_at < ?)
                """).params(Fmt.ts(end), Fmt.ts(end), Fmt.ts(end)).query((rs, i) -> {
                    long fid = rs.getLong("char_image_id");
                    Map<String, Object> img = rs.wasNull() ? null : MemberService.charImage(fid, (Integer) rs.getObject("char_nw"),
                            (Integer) rs.getObject("char_nh"), (Double) rs.getObject("char_s"), (Double) rs.getObject("char_x"), (Double) rs.getObject("char_y"));
                    return new Member(rs.getLong("id"), rs.getString("name"), Roles.publicRole(rs.getString("role"), rs.getString("game_rank")), rs.getLong("power"), img, "UNREG".equals(rs.getString("status")));
                }).list().stream()
                .sorted(Comparator.comparingLong(Member::power).reversed().thenComparingLong(Member::id)).toList();
    }

    Map<Long, BigDecimal> busPoints(Instant begin, Instant end) {
        Map<Long, BigDecimal> m = new HashMap<>();
        db.sql("SELECT account_id, sum(amount) FROM point_tx WHERE type = 'BUS_DRIVE' AND created_at >= ? AND created_at < ? GROUP BY account_id")
                .params(Fmt.ts(begin), Fmt.ts(end)).query((rs, i) -> m.put(rs.getLong(1), rs.getBigDecimal(2))).list();
        return m;
    }

    /** 콘텐츠별 회차 수, 회차별 캡처, 회차별 미참여 표시 (표시가 없으면 참여) */
    record Board(Map<String, Integer> attempts, Map<String, Map<Integer, Map<String, Object>>> captures,
                 Map<String, Map<Integer, Map<Long, String>>> marks) {
        int n(Content c) { return c.retry() ? attempts.getOrDefault(c.key(), 1) : 1; }
        /** 그 주에 이 콘텐츠의 결과 캡처나 직접 표시한 미참여가 하나라도 있으면 기록이 있는 것 */
        boolean recorded(Content c) {
            for (int no = 1; no <= n(c); no++) {
                if (captures.getOrDefault(c.key(), Map.of()).containsKey(no)) return true;
                if (!marks.getOrDefault(c.key(), Map.of()).getOrDefault(no, Map.of()).isEmpty()) return true;
            }
            return false;
        }
        /** in / out */
        String mark(Content c, int no, long accountId) {
            return marks.getOrDefault(c.key(), Map.of()).getOrDefault(no, Map.of()).containsKey(accountId) ? "out" : "in";
        }
        int attended(Content c, long accountId) {
            int a = 0;
            for (int no = 1; no <= n(c); no++) if (mark(c, no, accountId).equals("in")) a++;
            return a;
        }
    }

    Board board(Long sid) {
        Map<String, Integer> att = new HashMap<>();
        Map<String, Map<Integer, Map<String, Object>>> caps = new HashMap<>();
        Map<String, Map<Integer, Map<Long, String>>> marks = new HashMap<>();
        if (sid == null) return new Board(att, caps, marks);
        db.sql("SELECT content_key, attempts FROM weekly_attempts WHERE settlement_id = ?").param(sid)
                .query((rs, i) -> att.put(rs.getString(1), rs.getInt(2))).list();
        db.sql("SELECT content_key, attempt_no, file_id, file_name, parsed_json, created_at FROM weekly_capture WHERE settlement_id = ?").param(sid)
                .query((rs, i) -> {
                    Map<String, Object> c = new HashMap<>();
                    long fid = rs.getLong("file_id");
                    c.put("fileId", rs.wasNull() ? null : fid);
                    c.put("fileName", rs.getString("file_name"));
                    c.put("parsed", rs.getString("parsed_json"));
                    c.put("createdAt", Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
                    return caps.computeIfAbsent(rs.getString(1), k -> new HashMap<>()).put(rs.getInt(2), c);
                }).list();
        db.sql("SELECT content_key, attempt_no, account_id, kind FROM weekly_absence WHERE settlement_id = ?").param(sid)
                .query((rs, i) -> marks.computeIfAbsent(rs.getString(1), k -> new HashMap<>())
                        .computeIfAbsent(rs.getInt(2), k -> new HashMap<>()).put(rs.getLong(3), rs.getString(4))).list();
        return new Board(att, caps, marks);
    }

    /** 집계 화면 데이터. 확정된 주는 저장된 결과를 보여준다. */
    public Map<String, Object> view(LocalDate weekStart) {
        check(weekStart);
        Instant begin = Week.begin(weekStart), end = Week.end(weekStart);
        var st = settlement(weekStart);
        boolean confirmed = st.isPresent() && "CONFIRMED".equals(st.get().status());
        Board bd = board(st.map(Settlement::id).orElse(null));
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("weekStart", weekStart);
        out.put("begin", begin);
        out.put("end", end);
        out.put("ended", !Instant.now().isBefore(end));
        out.put("confirmed", confirmed);
        out.put("confirmedAt", st.map(Settlement::confirmedAt).orElse(null));
        out.put("tiers", TIERS);

        List<Member> ms = membersAt(end);
        Map<Long, String> names = new HashMap<>();
        ms.forEach(m -> names.put(m.id(), m.name()));
        List<Map<String, Object>> contents = new ArrayList<>();
        for (Content c : CONTENTS) {
            Map<String, Object> cm = new LinkedHashMap<>();
            cm.put("key", c.key());
            cm.put("name", c.name());
            cm.put("points", c.points());
            cm.put("retry", c.retry());
            int n = bd.n(c);
            cm.put("attempts", n);
            List<Map<String, Object>> caps = new ArrayList<>();
            for (int no = 1; no <= n; no++) {
                Map<String, Object> cap = bd.captures().getOrDefault(c.key(), Map.of()).get(no);
                if (cap == null) { caps.add(null); continue; }
                Map<String, Object> x = new LinkedHashMap<>();
                x.put("fileId", cap.get("fileId"));
                x.put("fileName", cap.get("fileName"));
                x.put("createdAt", cap.get("createdAt"));
                x.put("read", readOf(cap.get("parsed"), names));
                caps.add(x);
            }
            cm.put("captures", caps);
            contents.add(cm);
        }
        out.put("contents", contents);

        List<Map<String, Object>> rows = new ArrayList<>();
        Map<Long, BigDecimal> bus = busPoints(begin, end);
        Map<Long, Object[]> saved = new HashMap<>();
        if (confirmed) {
            db.sql("SELECT account_id, power_rank, power_points, bus_points, total_points FROM weekly_result WHERE settlement_id = ?")
                    .param(st.get().id()).query((rs, i) -> saved.put(rs.getLong(1),
                            new Object[]{rs.getInt(2), rs.getBigDecimal(3), rs.getBigDecimal(4), rs.getBigDecimal(5)})).list();
        }
        List<Member> list = ms;
        if (confirmed) {
            // 확정된 주는 그때 저장한 사람 · 순위 그대로 보여 준다
            list = new ArrayList<>(ms.stream().filter(m -> saved.containsKey(m.id())).toList());
            list.sort(Comparator.comparingInt(m -> (Integer) saved.get(m.id())[0]));
        }
        for (int i = 0; i < list.size(); i++) {
            Member mb = list.get(i);
            Object[] sv = saved.get(mb.id());
            int place = confirmed ? (Integer) sv[0] : i + 1;
            BigDecimal pp = confirmed ? (BigDecimal) sv[1] : BigDecimal.valueOf(mb.power() > 0 ? tierPoints(place) : 0);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("accountId", mb.id());
            m.put("name", mb.name());
            m.put("unreg", mb.unreg());
            m.put("role", mb.role());
            m.put("roleLabel", Roles.label(mb.role()));
            m.put("power", mb.power());
            m.put("place", place);
            m.put("powerPoints", round2(pp));
            Map<String, Object> cs = new LinkedHashMap<>();
            BigDecimal cp = BigDecimal.ZERO;
            for (Content c : CONTENTS) {
                int n = bd.n(c), a = bd.attended(c, mb.id());
                List<String> marks = new ArrayList<>();
                for (int no = 1; no <= n; no++) marks.add(bd.mark(c, no, mb.id()));
                BigDecimal s = score(c.points(), a, n);
                cp = cp.add(s);
                cs.put(c.key(), Map.of("marks", marks, "attended", a, "attempts", n, "points", s));
            }
            m.put("contents", cs);
            BigDecimal bp = confirmed ? (BigDecimal) sv[2] : bus.getOrDefault(mb.id(), BigDecimal.ZERO);
            m.put("busPoints", round2(bp));
            m.put("total", confirmed ? round2((BigDecimal) sv[3]) : round2(pp.add(cp).add(bp)));
            rows.add(m);
        }
        out.put("rows", rows);
        return out;
    }

    /** 캡처에서 읽은 내용: 읽은 글자, 맞춘 이름, 못 맞춘 글자(고른 사람). 예전 캡처는 표시만 있다. */
    private Map<String, Object> readOf(Object parsedJson, Map<Long, String> names) {
        Map<String, Object> r = new LinkedHashMap<>();
        List<Map<String, Object>> matched = new ArrayList<>(), unknown = new ArrayList<>();
        String raw = "";
        try {
            Map<String, Object> p = om.readValue(String.valueOf(parsedJson), new TypeReference<Map<String, Object>>() {});
            raw = p.get("raw") == null ? "" : String.valueOf(p.get("raw"));
            if (p.get("names") instanceof List<?> l) {
                for (Object o : l) if (o instanceof Map<?, ?> m && m.get("accountId") != null) {
                    long id = Long.parseLong(String.valueOf(m.get("accountId")));
                    matched.add(nameRow(id, names.getOrDefault(id, String.valueOf(m.get("name")))));
                }
            } else if (p.get("marks") instanceof Map<?, ?> mm) {
                mm.keySet().forEach(k -> { long id = Long.parseLong(String.valueOf(k)); matched.add(nameRow(id, names.getOrDefault(id, "#" + id))); });
            }
            if (p.get("unknown") instanceof List<?> l) {
                for (Object o : l) if (o instanceof Map<?, ?> m) {
                    Map<String, Object> u = new LinkedHashMap<>();
                    u.put("text", String.valueOf(m.get("text")));
                    u.put("accountId", m.get("accountId") == null ? null : Long.valueOf(String.valueOf(m.get("accountId"))));
                    unknown.add(u);
                }
            }
        } catch (Exception ignored) { }
        r.put("raw", raw);
        r.put("names", matched);
        r.put("unknown", unknown);
        return r;
    }

    private static Map<String, Object> nameRow(long id, String name) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("accountId", id);
        m.put("name", name);
        return m;
    }

    @Transactional
    public void setAttempts(LocalDate weekStart, String contentKey, int attempts) {
        Content c = content(contentKey);
        if (!c.retry()) throw ApiException.bad("재도전이 없는 콘텐츠입니다.");
        if (attempts < 1 || attempts > MAX_ATTEMPTS) throw ApiException.bad("도전 횟수는 1~3회입니다.");
        long sid = open(weekStart);
        db.sql("""
                INSERT INTO weekly_attempts (settlement_id, content_key, attempts) VALUES (?, ?, ?)
                ON CONFLICT (settlement_id, content_key) DO UPDATE SET attempts = EXCLUDED.attempts
                """).params(sid, contentKey, attempts).update();
    }

    @Transactional
    public void setMark(LocalDate weekStart, long accountId, String contentKey, int attemptNo, boolean absent) {
        Content c = content(contentKey);
        if (attemptNo < 1 || attemptNo > (c.retry() ? MAX_ATTEMPTS : 1)) throw ApiException.bad("없는 회차입니다.");
        long sid = open(weekStart);
        if (absent) {
            db.sql("""
                    INSERT INTO weekly_absence (settlement_id, account_id, content_key, attempt_no, kind) VALUES (?, ?, ?, ?, 'OUT')
                    ON CONFLICT (settlement_id, account_id, content_key, attempt_no) DO UPDATE SET kind = 'OUT'
                    """).params(sid, accountId, contentKey, attemptNo).update();
        } else {
            db.sql("DELETE FROM weekly_absence WHERE settlement_id = ? AND account_id = ? AND content_key = ? AND attempt_no = ?")
                    .params(sid, accountId, contentKey, attemptNo).update();
        }
    }

    /** 캡처 글자를 콘텐츠별 이름 목록으로 나눈다. "요신 토벌령: 수란, 초석; 결계지 방어: 수란" → {YOSIN:[수란, 초석], GYEOLGYE:[수란]}
     *  "콘텐츠명:"은 문장 중간에 있어도 찾는다(띄어쓰기 · 비슷한 글자 허용). 이름 목록은 다음 콘텐츠명이나 문장 끝(. ! ?)에서 끝나고,
     *  "이 미참여야" 같은 말꼬리 · 괄호 메모는 뗀다. 적힌 콘텐츠는 이름이 없어도 빈 목록으로 남긴다. */
    public static Map<String, List<String>> parseCapture(String raw) {
        String text = raw == null ? "" : raw.replace("\r", "");
        record Head(int start, int bodyFrom, String key) {}
        List<Head> heads = new ArrayList<>();
        // 1) 쌍점 앞의 콘텐츠명 (문장 중간이어도)
        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);
            if (ch != ':' && ch != '：') continue;
            int j = i;
            while (j > 0 && !headStop(text.charAt(j - 1))) j--;
            String key = null;
            int at = -1;
            double best = 0;
            for (int k = j; k < i; k++) {
                if (Character.isWhitespace(text.charAt(k)) || (k > j && !Character.isWhitespace(text.charAt(k - 1)) && !headSplit(text.charAt(k - 1)))) continue;
                String cand = text.substring(k, i).replaceAll("[\\s·]", "");
                if (cand.length() < 3 || cand.length() > 9) continue;
                for (Content c : CONTENTS) {
                    double sc = cand.equals(c.name()) ? 1.0 : OcrService.similarity(cand, c.name());
                    if (sc > best) { best = sc; key = c.key(); at = k; }
                }
            }
            if (key != null && best >= 0.8) heads.add(new Head(at, i + 1, key));
        }
        // 2) 콘텐츠명만 있는 줄 (이름은 다음 줄부터)
        int ls = 0;
        for (String line : text.split("\n", -1)) {
            String t = line.trim();
            if (!t.isEmpty() && t.indexOf(':') < 0 && t.indexOf('：') < 0 && t.replaceAll("\\s", "").length() <= 9) {
                String key = contentKeyOf(t);
                if (key != null) heads.add(new Head(ls, ls + line.length(), key));
            }
            ls += line.length() + 1;
        }
        heads.sort(java.util.Comparator.comparingInt(Head::start));
        Map<String, List<String>> out = new LinkedHashMap<>();
        for (int h = 0; h < heads.size(); h++) {
            Head hd = heads.get(h);
            int to = h + 1 < heads.size() ? heads.get(h + 1).start() : text.length();
            String body = hd.bodyFrom() <= to ? text.substring(hd.bodyFrom(), to) : "";
            var end = java.util.regex.Pattern.compile("[.。!?！？](?=\\s|$)").matcher(body);
            if (end.find()) body = body.substring(0, end.start());
            // 한 줄에 쉼표로 적었으면 그 줄까지만, 한 줄에 한 명씩이면 빈 줄 전까지
            String lead = body.replaceFirst("^[\\s]*\n", "");
            int nl = lead.indexOf('\n');
            String first = nl < 0 ? lead : lead.substring(0, nl);
            if (first.matches(".*[,，、].*")) body = first;
            else { int blank = lead.indexOf("\n\n"); body = blank < 0 ? lead : lead.substring(0, blank); }
            List<String> names = out.computeIfAbsent(hd.key(), k -> new ArrayList<>());
            for (String tk : body.split("[,，、/;；\n]+")) {
                String n = cleanName(tk);
                if (!n.isEmpty() && !names.contains(n)) names.add(n);
            }
        }
        return out;
    }

    private static boolean headStop(char c) { return "\n,，、;；.。!?！？()（）[]~".indexOf(c) >= 0 || c == ':' || c == '：'; }
    private static boolean headSplit(char c) { return Character.isWhitespace(c) || "\"'‘’“”".indexOf(c) >= 0; }

    /** 이름 한 칸에서 @ · 괄호 메모 · "미참여야" 같은 말꼬리를 뗀다 */
    static String cleanName(String t) {
        String n = t.trim().replaceAll("^[@\\s\"'‘’“”]+", "").replaceAll("[\"'‘’“”]+$", "").trim();
        n = n.replaceAll("\\s+(미참여|미참|불참|참여\\s*안)\\S*$", "").trim();
        n = n.replaceAll("\\s*[(（][^)）]*[)）]$", "").trim();
        n = n.replaceFirst("^(그리고|및|또|and)\\s+", "").trim();
        return n;
    }

    private static final String[] TAILS = {"이었어", "이야", "이에요", "이예요", "예요", "입니다", "이고", "이며", "이랑", "랑", "이야요", "야", "이", "가", "은", "는", "님", "도"};

    /** 캡처의 이름을 문파원과 맞춘다. 그대로 같은 닉네임 → 말꼬리를 뗀 것이 같은 닉네임 → 비슷한 닉네임 순 */
    static Optional<Long> matchCaptured(String name, List<Member> ms) {
        for (Member m : ms) if (m.name().equals(name)) return Optional.of(m.id());
        for (String tail : TAILS) {
            if (name.length() > tail.length() + 1 && name.endsWith(tail)) {
                String v = name.substring(0, name.length() - tail.length()).trim();
                for (Member m : ms) if (m.name().equals(v)) return Optional.of(m.id());
            }
        }
        return match(name, ms);
    }

    static String contentKeyOf(String head) {
        String h = head.replaceAll("[\\s\\p{Punct}·]", "");
        if (h.isEmpty()) return null;
        for (Content c : CONTENTS) if (h.equals(c.name())) return c.key();
        Content best = null;
        double bs = 0;
        for (Content c : CONTENTS) {
            double s = OcrService.similarity(h, c.name());
            if (s > bs) { bs = s; best = c; }
        }
        return best != null && bs >= 0.8 ? best.key() : null;
    }

    /** 결과 캡처 한 장을 읽어 콘텐츠별로 나누고 이름을 문파원과 맞춘다. 아직 넣지 않는다. */
    @Transactional
    public Map<String, Object> readCapture(LocalDate weekStart, MultipartFile image, long by) {
        long sid = open(weekStart);
        FileService.Upload up = files.read(image);
        String raw;
        try {
            raw = ocr.readText(up.image());
        } catch (IOException e) {
            log.warn("주간 결과 캡처 판독 실패: {}", e.getMessage());
            throw ApiException.bad("캡처를 읽지 못했습니다. " + e.getMessage());
        }
        var stored = files.store(up, FileService.SYNC, by, sid);
        List<Member> ms = membersAt(Week.end(weekStart));
        List<Map<String, Object>> contents = captureContents(parseCapture(raw), ms);
        int miss = captureMisses(contents);
        if (miss > 0 && !raw.isBlank()) {
            // 규칙으로 다 못 나눴으면 읽은 글로 한 번 더 물어 콘텐츠별로 나누고, 더 잘 맞는 쪽을 쓴다
            try {
                Map<String, List<String>> byAi = new LinkedHashMap<>();
                for (var e : ocr.splitCapture(raw, CONTENTS.stream().map(Content::name).toList()).entrySet()) {
                    String key = contentKeyOf(e.getKey());
                    if (key == null) continue;
                    List<String> l = byAi.computeIfAbsent(key, k -> new ArrayList<>());
                    for (String n : e.getValue()) { String c = cleanName(n); if (!c.isEmpty() && !l.contains(c)) l.add(c); }
                }
                List<Map<String, Object>> alt = captureContents(byAi, ms);
                if (!byAi.isEmpty() && captureMisses(alt) < miss) contents = alt;
            } catch (IOException | RuntimeException e) {
                log.warn("캡처 글 나누기 재요청 실패: {}", e.getMessage());
            }
        }
        String name = image.getOriginalFilename() == null || image.getOriginalFilename().isBlank() ? "붙여넣은 캡처.png" : image.getOriginalFilename();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("fileId", stored.id());
        out.put("fileName", name.length() > 200 ? name.substring(0, 200) : name);
        out.put("raw", raw);
        out.put("contents", contents);
        return out;
    }

    /** 콘텐츠별 이름을 문파원과 맞춘 결과 (화면에 보낼 모양) */
    private List<Map<String, Object>> captureContents(Map<String, List<String>> parsed, List<Member> ms) {
        List<Map<String, Object>> contents = new ArrayList<>();
        for (Content c : CONTENTS) {
            Map<String, Object> cm = new LinkedHashMap<>();
            cm.put("key", c.key());
            cm.put("name", c.name());
            List<String> found = parsed.get(c.key());
            cm.put("found", found != null);
            List<Map<String, Object>> names = new ArrayList<>();
            List<Map<String, Object>> unknown = new ArrayList<>();
            java.util.Set<Long> seen = new java.util.HashSet<>();
            for (String nm : found == null ? List.<String>of() : found) {
                var id = matchCaptured(nm, ms);
                if (id.isPresent()) {
                    if (seen.add(id.get())) names.add(nameRow(id.get(), ms.stream().filter(m -> m.id() == id.get()).findFirst().map(Member::name).orElse(nm)));
                } else {
                    Map<String, Object> u = new LinkedHashMap<>();
                    u.put("text", nm);
                    u.put("accountId", null);
                    unknown.add(u);
                }
            }
            cm.put("names", names);
            cm.put("unknown", unknown);
            contents.add(cm);
        }
        return contents;
    }

    /** 못 맞춘 이름 수 (콘텐츠를 하나도 못 찾았으면 크게) */
    @SuppressWarnings("unchecked")
    private static int captureMisses(List<Map<String, Object>> contents) {
        int miss = 0, found = 0;
        for (var c : contents) {
            if (Boolean.TRUE.equals(c.get("found"))) found++;
            miss += ((List<Object>) c.get("unknown")).size();
        }
        return found == 0 ? 1000 : miss;
    }

    public record CapturePick(String text, Long accountId) {}
    public record CaptureContent(String key, List<Long> accountIds, List<CapturePick> unknown) {}
    public record CaptureApply(Long fileId, String fileName, String raw, List<CaptureContent> contents) {}

    /** 읽은 캡처를 1회차에 넣는다: 캡처에 있는 콘텐츠만 1회차 미참여를 캡처 내용으로 바꾸고, 없는 콘텐츠는 그대로 둔다. */
    @Transactional
    public void applyCapture(LocalDate weekStart, CaptureApply req) {
        if (req.contents() == null || req.contents().isEmpty()) throw ApiException.bad("넣을 콘텐츠가 없습니다.");
        long sid = open(weekStart);
        Long fileId = req.fileId();
        if (fileId != null && db.sql("SELECT count(*) FROM stored_file WHERE id = ? AND kind = ? AND ref_id = ?")
                .params(fileId, FileService.SYNC, sid).query(Long.class).single() == 0) fileId = null;
        String raw = req.raw() == null ? "" : (req.raw().length() > 4000 ? req.raw().substring(0, 4000) : req.raw());
        String fname = req.fileName() == null || req.fileName().isBlank() ? "붙여넣은 캡처.png" : req.fileName();
        if (fname.length() > 200) fname = fname.substring(0, 200);
        java.util.Set<String> done = new java.util.HashSet<>();
        for (CaptureContent cc : req.contents()) {
            content(cc.key());
            if (!done.add(cc.key())) continue;
            Map<Long, String> marks = new LinkedHashMap<>();
            List<Map<String, Object>> names = new ArrayList<>(), unknown = new ArrayList<>();
            for (Long id : cc.accountIds() == null ? List.<Long>of() : cc.accountIds()) {
                if (id != null && marks.putIfAbsent(id, "OUT") == null) names.add(nameRow(id, ""));
            }
            for (CapturePick u : cc.unknown() == null ? List.<CapturePick>of() : cc.unknown()) {
                Map<String, Object> um = new LinkedHashMap<>();
                um.put("text", u.text() == null ? "" : u.text());
                um.put("accountId", u.accountId());
                unknown.add(um);
                if (u.accountId() != null) marks.putIfAbsent(u.accountId(), "OUT");
            }
            Map<String, Object> parsed = new LinkedHashMap<>();
            Map<String, String> pm = new LinkedHashMap<>();
            marks.forEach((k, v) -> pm.put(String.valueOf(k), v));
            parsed.put("marks", pm);
            parsed.put("raw", raw);
            parsed.put("names", names);
            parsed.put("unknown", unknown);
            String json;
            try { json = om.writeValueAsString(parsed); } catch (Exception e) { json = "{}"; }
            db.sql("""
                    INSERT INTO weekly_capture (settlement_id, content_key, attempt_no, file_id, file_name, parsed_json) VALUES (?, ?, 1, ?, ?, ?)
                    ON CONFLICT (settlement_id, content_key, attempt_no)
                    DO UPDATE SET file_id = EXCLUDED.file_id, file_name = EXCLUDED.file_name, parsed_json = EXCLUDED.parsed_json, created_at = now()
                    """).params(sid, cc.key(), fileId, fname, json).update();
            applyParsed(sid, cc.key(), 1, marks);
        }
    }

    private void applyParsed(long sid, String contentKey, int attemptNo, Map<Long, String> marks) {
        db.sql("DELETE FROM weekly_absence WHERE settlement_id = ? AND content_key = ? AND attempt_no = ?").params(sid, contentKey, attemptNo).update();
        // 그사이 삭제된 문파원은 건너뛴다
        marks.forEach((id, kind) -> db.sql("""
                INSERT INTO weekly_absence (settlement_id, account_id, content_key, attempt_no, kind)
                SELECT ?, a.id, ?, ?, ? FROM account a WHERE a.id = ?
                """).params(sid, contentKey, attemptNo, kind, id).update());
    }

    /** 이름이 같으면 그 사람, 아니면 자모 유사도 0.75 이상 중 가장 비슷한 사람 */
    static Optional<Long> match(String name, List<Member> ms) {
        String n = name.trim().replaceAll("^[\\[@]+|[\\]]+$", "");
        for (Member m : ms) if (m.name().equals(n)) return Optional.of(m.id());
        Member best = null;
        double bs = 0;
        for (Member m : ms) {
            double s = OcrService.similarity(n, m.name());
            if (s > bs) { bs = s; best = m; }
        }
        return best != null && bs >= 0.75 ? Optional.of(best.id()) : Optional.empty();
    }

    /** 캡처대로 되돌리기: 캡처를 넣은 회차(1회차)의 표시를 캡처 내용으로 다시 채운다. 캡처가 없는 회차는 그대로 둔다. */
    @Transactional
    public void resetContent(LocalDate weekStart, String contentKey) {
        content(contentKey);
        var st = settlement(check(weekStart));
        if (st.isEmpty()) return;
        if ("CONFIRMED".equals(st.get().status())) throw ApiException.bad("이미 확정된 주입니다.");
        long sid = st.get().id();
        var caps = db.sql("SELECT attempt_no, parsed_json FROM weekly_capture WHERE settlement_id = ? AND content_key = ?")
                .params(sid, contentKey).query((rs, i) -> new Object[]{rs.getInt(1), rs.getString(2)}).list();
        for (Object[] cap : caps) {
            Map<Long, String> marks = new LinkedHashMap<>();
            try {
                Map<String, Object> p = om.readValue((String) cap[1], new TypeReference<Map<String, Object>>() {});
                if (p.get("marks") instanceof Map<?, ?> mm) mm.forEach((k, v) -> marks.put(Long.valueOf(String.valueOf(k)), String.valueOf(v)));
            } catch (Exception ignored) { }
            applyParsed(sid, contentKey, (Integer) cap[0], marks);
        }
    }

    /** 확정: 전투력 + 콘텐츠 포인트를 지급하고 결과를 저장한다. */
    @Transactional
    public void confirm(LocalDate weekStart, long by) {
        check(weekStart);
        if (Instant.now().isBefore(Week.end(weekStart))) throw ApiException.bad("주간이 끝난 뒤(수요일 05:00 이후)에 확정할 수 있습니다.");
        long sid = ensure(weekStart);
        Instant begin = Week.begin(weekStart), end = Week.end(weekStart);
        Board bd = board(sid);
        int locked = db.sql("UPDATE weekly_settlement SET status = 'CONFIRMED', confirmed_by = ?, confirmed_at = now() WHERE id = ? AND status = 'OPEN'")
                .params(by, sid).update();
        if (locked == 0) throw ApiException.conflict("이미 확정된 주입니다.");
        Map<Long, BigDecimal> bus = busPoints(begin, end);
        List<Member> ms = membersAt(end);
        String label = weekStart.getMonthValue() + "." + String.format("%02d", weekStart.getDayOfMonth()) + " 주간 적립";
        for (int i = 0; i < ms.size(); i++) {
            Member mb = ms.get(i);
            BigDecimal pp = BigDecimal.valueOf(mb.power() > 0 ? tierPoints(i + 1) : 0);
            BigDecimal cp = BigDecimal.ZERO;
            for (Content c : CONTENTS) cp = cp.add(score(c.points(), bd.attended(c, mb.id()), bd.n(c)));
            BigDecimal bp = bus.getOrDefault(mb.id(), BigDecimal.ZERO);
            db.sql("INSERT INTO weekly_result (settlement_id, account_id, power_rank, power_points, content_points, bus_points, total_points) VALUES (?, ?, ?, ?, ?, ?, ?)")
                    .params(sid, mb.id(), i + 1, pp, cp, bp, pp.add(cp).add(bp)).update();
            BigDecimal pay = pp.add(cp);
            if (pay.signum() > 0) points.add(mb.id(), pay, PointService.WEEKLY, label, sid, by, false);
        }
    }

    /** 메인 MVP: 가장 최근 확정된 주의 합계 1~3위 (동점이면 전투력 순위가 높은 쪽) */
    public Map<String, Object> mvp() {
        var st = db.sql("SELECT id, week_start FROM weekly_settlement WHERE status = 'CONFIRMED' ORDER BY week_start DESC LIMIT 1")
                .query((rs, i) -> new Object[]{rs.getLong(1), rs.getObject(2, LocalDate.class)}).optional();
        Map<String, Object> out = new LinkedHashMap<>();
        LocalDate current = Week.startOf(Instant.now());
        out.put("nextAt", Week.begin(current.plusDays(7)));
        if (st.isEmpty()) { out.put("top", List.of()); return out; }
        LocalDate ws = (LocalDate) st.get()[1];
        out.put("begin", Week.begin(ws));
        out.put("end", Week.end(ws));
        out.put("top", db.sql("""
                SELECT r.account_id, r.total_points, COALESCE(c.nickname, a.nickname, a.discord_name) AS name, a.role, c.game_rank,
                       a.char_image_id, a.char_nw, a.char_nh, a.char_s, a.char_x, a.char_y
                FROM weekly_result r JOIN account a ON a.id = r.account_id LEFT JOIN game_character c ON c.id = a.character_id
                WHERE r.settlement_id = ? AND r.total_points > 0
                ORDER BY r.total_points DESC, r.power_rank ASC LIMIT 3
                """).param(st.get()[0]).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("place", i + 1);
                    m.put("accountId", rs.getLong("account_id"));
                    m.put("name", rs.getString("name"));
                    m.put("roleLabel", Roles.publicLabel(rs.getString("role"), rs.getString("game_rank")));
                    m.put("points", round2(rs.getBigDecimal("total_points")));
                    long fid = rs.getLong("char_image_id");
                    m.put("charImage", rs.wasNull() ? null : MemberService.charImage(fid, (Integer) rs.getObject("char_nw"),
                            (Integer) rs.getObject("char_nh"), (Double) rs.getObject("char_s"), (Double) rs.getObject("char_x"), (Double) rs.getObject("char_y")));
                    return m;
                }).list());
        return out;
    }
}
