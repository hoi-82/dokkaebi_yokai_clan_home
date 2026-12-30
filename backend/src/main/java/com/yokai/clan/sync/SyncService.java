package com.yokai.clan.sync;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.common.Roles;
import com.yokai.clan.files.FileService;
import com.yokai.clan.files.StoredFile;
import com.yokai.clan.member.UnregAccounts;

/**
 * 전투력 동기화
 * 캡처 업로드 → 서버 OCR → 명부(게임 캐릭터)와 비교한 검토표 → 운영진 확인 · 수정 → 확정
 */
@Service
public class SyncService {
    private static final List<String> RANKS = List.of("문주", "부문주", "문파원");

    private final JdbcClient db;
    private final FileService files;
    private static final Logger log = LoggerFactory.getLogger(SyncService.class);
    private final OcrService ocr;
    private final ObjectMapper om;
    private final UnregAccounts unreg;

    public SyncService(JdbcClient db, FileService files, OcrService ocr, ObjectMapper om, UnregAccounts unreg) {
        this.unreg = unreg;
        this.db = db;
        this.files = files;
        this.ocr = ocr;
        this.om = om;
    }

    public record Char(long id, String nickname, String gameRank, long power, boolean active, Long accountId) {}

    List<Char> roster() {
        return db.sql("""
                SELECT c.id, c.nickname, c.game_rank, c.power, c.active, a.id AS account_id
                FROM game_character c LEFT JOIN account a ON a.character_id = c.id AND a.discord_id IS NOT NULL
                WHERE c.merged_into IS NULL
                """).query((rs, i) -> {
                    long aid = rs.getLong("account_id");
                    return new Char(rs.getLong("id"), rs.getString("nickname"), rs.getString("game_rank"), rs.getLong("power"),
                            rs.getBoolean("active"), rs.wasNull() ? null : aid);
                }).list();
    }

    /** 업로드한 캡처들을 인식해 초안을 만든다. */
    @Transactional
    public Map<String, Object> upload(List<MultipartFile> images, long by) {
        check(images);
        long batchId = db.sql("INSERT INTO sync_batch (uploaded_by) VALUES (?) RETURNING id").param(by).query(Long.class).single();
        return addFiles(batchId, images, by);
    }

    /** 검토 중인 초안에 캡처를 더 붙인다. (브라우저가 한 장씩 나눠 올릴 때) */
    @Transactional
    public Map<String, Object> append(long batchId, List<MultipartFile> images, long by) {
        check(images);
        String st = db.sql("SELECT status FROM sync_batch WHERE id = ?").param(batchId).query(String.class).optional()
                .orElseThrow(() -> ApiException.notFound("동기화 기록이 없습니다."));
        if (!"DRAFT".equals(st)) throw ApiException.conflict("이미 처리된 동기화입니다.");
        int have = db.sql("SELECT count(*) FROM sync_batch_file WHERE batch_id = ?").param(batchId).query(Integer.class).single();
        if (have + images.size() > 20) throw ApiException.bad("한 번에 20장까지 올릴 수 있습니다.");
        return addFiles(batchId, images, by);
    }

    private static void check(List<MultipartFile> images) {
        if (images == null || images.isEmpty()) throw ApiException.bad("캡처 이미지를 올려 주세요.");
        if (images.size() > 10) throw ApiException.bad("한 번에 10장까지 올릴 수 있습니다.");
    }

    private Map<String, Object> addFiles(long batchId, List<MultipartFile> images, long by) {
        // 이미 인식한 줄(보정 전 원래 글자 기준)에 새 캡처를 합친다
        Map<String, OcrService.Row> merged = new LinkedHashMap<>();
        for (Map<String, Object> r : loadRows(batchId)) {
            String n = (String) (r.get("ocrNickname") != null ? r.get("ocrNickname") : r.get("nickname"));
            long p = ((Number) r.get("power")).longValue();
            merged.putIfAbsent(n + "#" + p, new OcrService.Row(n, (String) r.get("gameRank"), p));
        }
        for (MultipartFile f : images) {
            FileService.Upload up = files.read(f);
            List<OcrService.Row> found;
            try {
                found = ocr.read(up.image());
            } catch (java.io.IOException e) {
                log.warn("캡처 판독 실패: {}", e.getMessage());
                throw ApiException.bad("캡처를 읽지 못했습니다. 잠시 후 다시 올리거나 캡처를 나눠 주세요.");
            }
            StoredFile sf = files.store(up, FileService.SYNC, by, batchId);
            db.sql("INSERT INTO sync_batch_file (batch_id, file_id) VALUES (?, ?)").params(batchId, sf.id()).update();
            // 캡처가 겹치면 같은 사람이 두 번 나온다: 닉네임+전투력으로 합친다
            for (OcrService.Row r : found) merged.putIfAbsent(r.nickname() + "#" + r.power(), r);
        }
        List<Map<String, Object>> rows = new ArrayList<>();
        for (OcrService.Row r : merged.values()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("nickname", r.nickname());
            m.put("ocrNickname", r.nickname());
            m.put("gameRank", r.gameRank());
            m.put("power", r.power());
            rows.add(m);
        }
        rows.sort((a, b) -> Long.compare((Long) b.get("power"), (Long) a.get("power")));
        // 오인식 보정: 명부에 거의 같은 닉네임이 있으면 그 이름으로 바꿔 둔다 (화면에서 되돌릴 수 있음)
        List<Char> roster = roster().stream().filter(Char::active).toList();
        Set<String> names = new HashSet<>();
        roster.forEach(c -> names.add(c.nickname()));
        // 이미 캡처에 그대로 나온 이름과, 앞에서 보정에 쓴 이름은 다시 쓰지 않는다
        Set<String> taken = new HashSet<>();
        rows.forEach(m -> { if (names.contains((String) m.get("nickname"))) taken.add((String) m.get("nickname")); });
        for (Map<String, Object> m : rows) {
            String n = (String) m.get("nickname");
            if (names.contains(n)) continue;
            Char best = null;
            double bs = 0;
            long power = (Long) m.get("power");
            for (Char c : roster) {
                if (taken.contains(c.nickname())) continue;
                // 닉네임을 못 읽었으면 전투력이 가장 가까운 사람(3000 이내)을 후보로
                long diff = Math.abs(c.power() - power);
                double s = n.isBlank() ? (diff < 3000 ? 1.0 - diff / 12000.0 : 0) : OcrService.similarity(n, c.nickname());
                if (s > bs) { bs = s; best = c; }
            }
            if (best != null && bs >= 0.75) {
                m.put("nickname", best.nickname());
                m.put("corrected", true);
                taken.add(best.nickname());
            }
        }
        saveRows(batchId, rows);
        return draft(batchId);
    }

    private void saveRows(long batchId, List<Map<String, Object>> rows) {
        try {
            db.sql("UPDATE sync_batch SET rows_json = ? WHERE id = ?").params(om.writeValueAsString(rows), batchId).update();
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private List<Map<String, Object>> loadRows(long batchId) {
        String json = db.sql("SELECT rows_json FROM sync_batch WHERE id = ?").param(batchId).query(String.class).optional().orElse(null);
        if (json == null) return new ArrayList<>();
        try {
            return om.readValue(json, new TypeReference<>() {});
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    /** 검토 화면: 인식 행 + 명부 비교 + 캡처에 없는 사람 + 연결 후보 */
    public Map<String, Object> draft(long batchId) {
        var status = db.sql("SELECT status FROM sync_batch WHERE id = ?").param(batchId).query(String.class).optional()
                .orElseThrow(() -> ApiException.notFound("동기화 기록이 없습니다."));
        List<Map<String, Object>> rows = loadRows(batchId);
        List<Char> roster = roster();
        Map<String, Char> byName = new HashMap<>();
        roster.stream().filter(Char::active).forEach(c -> byName.put(c.nickname(), c));
        Set<String> captured = new HashSet<>();
        rows.forEach(r -> captured.add((String) r.get("nickname")));
        List<Char> missing = roster.stream().filter(c -> c.active() && !captured.contains(c.nickname())).toList();
        List<Map<String, Object>> out = new ArrayList<>();
        for (Map<String, Object> r : rows) {
            Map<String, Object> m = new LinkedHashMap<>(r);
            Char c = byName.get((String) r.get("nickname"));
            if (c != null) {
                m.put("characterId", c.id());
                m.put("prevPower", c.power());
                m.put("status", c.power() == ((Number) r.get("power")).longValue() ? "일치" : "변경");
            } else {
                m.put("status", "미연결 저장");
                // 닉네임을 바꿨을 수 있는 후보: 이번 캡처에 없는 기존 캐릭터 중 비슷한 이름 · 전투력
                List<Map<String, Object>> cands = new ArrayList<>();
                for (Char mc : missing) {
                    double s = OcrService.similarity((String) r.get("nickname"), mc.nickname());
                    long diff = ((Number) r.get("power")).longValue() - mc.power();
                    boolean close = diff >= -5000 && diff <= 60000;
                    if (s >= 0.4 || close) {
                        Map<String, Object> cm = new LinkedHashMap<>();
                        cm.put("characterId", mc.id());
                        cm.put("nickname", mc.nickname());
                        cm.put("power", mc.power());
                        cm.put("similar", s >= 0.4);
                        cm.put("score", s + (close ? 0.3 : 0));
                        cands.add(cm);
                    }
                }
                cands.sort((a, b) -> Double.compare((Double) b.get("score"), (Double) a.get("score")));
                m.put("candidates", cands.subList(0, Math.min(5, cands.size())));
            }
            out.add(m);
        }
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("batchId", batchId);
        res.put("status", status);
        res.put("rows", out);
        res.put("missing", missing.stream().map(c -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("characterId", c.id());
            m.put("nickname", c.nickname());
            m.put("gameRank", c.gameRank());
            m.put("power", c.power());
            m.put("linked", c.accountId() != null);
            return m;
        }).toList());
        res.put("files", db.sql("SELECT file_id FROM sync_batch_file WHERE batch_id = ? ORDER BY file_id").param(batchId)
                .query(Long.class).list().stream().map(id -> "/api/files/" + id).toList());
        return res;
    }

    public record ConfirmRow(String nickname, String gameRank, long power, boolean include, Long linkTo) {}
    public record ConfirmRequest(List<ConfirmRow> rows, List<Long> leave) {}

    /**
     * 확정
     * - 같은 닉네임: 전투력 기록 추가
     * - linkTo 지정: 그 캐릭터의 닉네임을 바꾸고(변경 이력) 기록을 이어 붙임
     * - 그 외: 새 캐릭터(미연결 기록)로 저장
     * - leave: 캡처에 없는 사람 중 탈퇴 처리할 캐릭터
     * - 게임 직위에 맞춰 연결된 계정 권한을 맞춘다 (관리자 · 기사 유지)
     */
    @Transactional
    public Map<String, Object> confirm(long batchId, ConfirmRequest req, long by) {
        int locked = db.sql("UPDATE sync_batch SET status = 'CONFIRMED', confirmed_at = now() WHERE id = ? AND status = 'DRAFT'").param(batchId).update();
        if (locked == 0) throw ApiException.conflict("이미 처리된 동기화입니다.");
        Instant now = Instant.now();
        Map<String, Char> byName = new HashMap<>();
        roster().stream().filter(Char::active).forEach(c -> byName.put(c.nickname(), c));
        Set<Long> used = new HashSet<>();
        int recorded = 0, created = 0, renamed = 0;
        for (ConfirmRow r : req.rows() == null ? List.<ConfirmRow>of() : req.rows()) {
            if (!r.include()) continue;
            String nick = r.nickname() == null ? "" : r.nickname().trim();
            if (nick.isEmpty() || r.power() <= 0) throw ApiException.bad("닉네임과 전투력을 확인해 주세요.");
            String rank = RANKS.contains(r.gameRank()) ? r.gameRank() : "문파원";
            long charId;
            if (r.linkTo() != null) {
                charId = r.linkTo();
                String old = db.sql("SELECT nickname FROM game_character WHERE id = ? AND merged_into IS NULL").param(charId)
                        .query(String.class).optional().orElseThrow(() -> ApiException.bad("연결할 기록을 찾을 수 없습니다."));
                if (!old.equals(nick)) {
                    db.sql("INSERT INTO nickname_history (character_id, old_nickname, new_nickname) VALUES (?, ?, ?)").params(charId, old, nick).update();
                    renamed++;
                }
            } else if (byName.containsKey(nick)) {
                charId = byName.get(nick).id();
            } else {
                charId = db.sql("INSERT INTO game_character (nickname, game_rank, power) VALUES (?, ?, ?) RETURNING id")
                        .params(nick, rank, r.power()).query(Long.class).single();
                created++;
            }
            if (!used.add(charId)) throw ApiException.bad("같은 기록에 두 줄이 연결되었습니다: " + nick);
            db.sql("""
                    UPDATE game_character SET nickname = ?, game_rank = ?, power = ?, last_seen_at = ?, active = TRUE,
                        record_count = record_count + 1 WHERE id = ?
                    """).params(nick, rank, r.power(), Fmt.ts(now), charId).update();
            db.sql("INSERT INTO power_record (character_id, batch_id, power, game_rank, recorded_at) VALUES (?, ?, ?, ?, ?)")
                    .params(charId, batchId, r.power(), rank, Fmt.ts(now)).update();
            recorded++;
            db.sql("SELECT id, role FROM account WHERE character_id = ?").param(charId).query((rs, i) -> {
                String nr = Roles.fromGameRank(rank, rs.getString("role"));
                db.sql("UPDATE account SET role = ?, nickname = ? WHERE id = ?").params(nr, nick, rs.getLong("id")).update();
                return null;
            }).list();
            // 가입한 계정이 없는 캐릭터는 미가입 계정으로 포인트 · 주간 적립을 받는다
            unreg.ensure(charId);
        }
        int left = 0;
        for (Long cid : req.leave() == null ? List.<Long>of() : req.leave()) {
            if (used.contains(cid)) continue;
            left += db.sql("UPDATE game_character SET active = FALSE WHERE id = ?").param(cid).update();
            db.sql("UPDATE account SET status = 'GUEST', role = CASE WHEN role = 'SUPER' THEN role ELSE 'MEMBER' END WHERE character_id = ? AND role <> 'SUPER' AND discord_id IS NOT NULL")
                    .param(cid).update();
            db.sql("UPDATE account SET status = ? WHERE character_id = ? AND status = ?").params(UnregAccounts.LEFT, cid, UnregAccounts.UNREG).update();
        }
        return Map.of("recorded", recorded, "created", created, "renamed", renamed, "left", left);
    }

    @Transactional
    public void discard(long batchId) {
        int n = db.sql("UPDATE sync_batch SET status = 'DISCARDED' WHERE id = ? AND status = 'DRAFT'").param(batchId).update();
        if (n == 0) throw ApiException.conflict("이미 처리된 동기화입니다.");
    }

    public List<Map<String, Object>> history() {
        return db.sql("""
                SELECT b.id, b.status, b.created_at, b.confirmed_at,
                       (SELECT count(*) FROM power_record p WHERE p.batch_id = b.id) AS records,
                       COALESCE(c.nickname, a.nickname, a.discord_name) AS by_name
                FROM sync_batch b LEFT JOIN account a ON a.id = b.uploaded_by LEFT JOIN game_character c ON c.id = a.character_id
                WHERE b.status <> 'DISCARDED' ORDER BY b.id DESC LIMIT 10
                """).query((rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", rs.getLong("id"));
                    m.put("status", rs.getString("status"));
                    m.put("createdAt", Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
                    m.put("confirmedAt", Fmt.instant(rs.getObject("confirmed_at", OffsetDateTime.class)));
                    m.put("records", rs.getLong("records"));
                    m.put("by", rs.getString("by_name"));
                    return m;
                }).list();
    }
}
