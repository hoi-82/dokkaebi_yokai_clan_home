package com.yokai.clan.board;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;
import com.yokai.clan.files.FileService;

/** 공지사항: 조회는 모두, 작성 · 수정 · 삭제는 운영진만. 공지는 기간을 정해 홈 화면 팝업으로 띄울 수 있다. */
@RestController
public class PostController {
    public static final List<String> CATEGORIES = List.of("공지", "필독", "이벤트");
    public static final ZoneId KST = ZoneId.of("Asia/Seoul");
    private static final int MAX_IMAGES = 10;

    private final JdbcClient db;
    private final CurrentUser current;
    private final FileService files;

    public PostController(JdbcClient db, CurrentUser current, FileService files) {
        this.db = db;
        this.current = current;
        this.files = files;
    }

    static LocalDate today() { return LocalDate.now(KST); }

    private static final String SELECT = """
            SELECT p.*, COALESCE(c.nickname, a.nickname, a.discord_name) AS author,
                   (SELECT count(*) FROM post_image pi WHERE pi.post_id = p.id) AS images
            FROM post p LEFT JOIN account a ON a.id = p.author_id LEFT JOIN game_character c ON c.id = a.character_id
            """;

    private Map<String, Object> row(java.sql.ResultSet rs, boolean body) throws java.sql.SQLException {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", rs.getLong("id"));
        m.put("category", rs.getString("category"));
        m.put("title", rs.getString("title"));
        if (body) m.put("body", rs.getString("body"));
        m.put("pinned", rs.getBoolean("pinned"));
        m.put("author", rs.getString("author"));
        m.put("views", rs.getInt("views"));
        m.put("hasImage", rs.getInt("images") > 0);
        LocalDate from = rs.getObject("popup_from", LocalDate.class), until = rs.getObject("popup_until", LocalDate.class);
        LocalDate t = today();
        m.put("popupFrom", from);
        m.put("popupUntil", until);
        m.put("popupOn", from != null && until != null && !t.isBefore(from) && !t.isAfter(until));
        m.put("createdAt", Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
        m.put("updatedAt", Fmt.instant(rs.getObject("updated_at", OffsetDateTime.class)));
        return m;
    }

    private List<Long> images(long postId) {
        return db.sql("SELECT file_id FROM post_image WHERE post_id = ? ORDER BY ord, file_id").param(postId).query(Long.class).list();
    }

    @GetMapping("/api/posts")
    public Map<String, Object> list(@RequestParam(required = false) String q,
                                    @RequestParam(defaultValue = "1") int page,
                                    @RequestParam(defaultValue = "20") int size) {
        size = Math.max(1, Math.min(size, 50));
        page = Math.max(1, page);
        boolean search = q != null && !q.isBlank();
        String cond = search ? " AND (p.title ILIKE :q OR p.body ILIKE :q)" : "";
        String like = search ? "%" + q.trim().replace("%", "\\%").replace("_", "\\_") + "%" : null;
        var pinned = db.sql(SELECT + " WHERE p.pinned" + cond + " ORDER BY p.id DESC")
                .param("q", like).query((rs, i) -> row(rs, false)).list();
        var posts = db.sql(SELECT + " WHERE NOT p.pinned" + cond + " ORDER BY p.id DESC LIMIT :lim OFFSET :off")
                .param("q", like).param("lim", size).param("off", (page - 1) * size).query((rs, i) -> row(rs, false)).list();
        long total = db.sql("SELECT count(*) FROM post p WHERE NOT p.pinned" + cond).param("q", like).query(Long.class).single();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("pinned", pinned);
        m.put("posts", posts);
        m.put("total", total);
        m.put("page", page);
        m.put("size", size);
        m.put("popups", popups());
        return m;
    }

    /** 지금 홈 화면에 띄울 팝업 (최신 순) */
    public List<Map<String, Object>> popups() {
        LocalDate t = today();
        List<Map<String, Object>> list = db.sql(SELECT + " WHERE p.popup_from <= ? AND p.popup_until >= ? ORDER BY p.id DESC LIMIT 10")
                .params(t, t).query((rs, i) -> row(rs, true)).list();
        list.forEach(m -> m.put("images", images((Long) m.get("id"))));
        return list;
    }

    @GetMapping("/api/posts/{id}")
    @Transactional
    public Map<String, Object> get(@PathVariable long id) {
        db.sql("UPDATE post SET views = views + 1 WHERE id = ?").param(id).update();
        Map<String, Object> m = db.sql(SELECT + " WHERE p.id = ?").param(id).query((rs, i) -> row(rs, true)).optional()
                .orElseThrow(() -> ApiException.notFound("글을 찾을 수 없습니다."));
        m.put("images", images(id));
        return m;
    }

    /** 공지 이미지 먼저 올리기 → 받은 id를 글 등록 때 함께 보낸다. */
    @PostMapping(value = "/api/posts/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, Object> upload(@RequestParam MultipartFile image) {
        Account me = current.requireAdmin();
        var f = files.storeImage(image, FileService.NOTICE, me.id(), null);
        return Map.of("id", f.id());
    }

    public record PostRequest(@NotBlank String category, @NotBlank @Size(max = 200) String title,
                              @NotBlank @Size(max = 20000) String body, boolean pinned,
                              LocalDate popupFrom, LocalDate popupUntil, List<Long> images) {}

    private void validate(PostRequest req) {
        if (!CATEGORIES.contains(req.category())) throw ApiException.bad("말머리는 공지 · 필독 · 이벤트 중에서 고르세요.");
        if ((req.popupFrom() == null) != (req.popupUntil() == null)) throw ApiException.bad("팝업 시작일과 끝나는 날을 모두 정해 주세요.");
        if (req.popupFrom() != null && req.popupUntil().isBefore(req.popupFrom())) throw ApiException.bad("팝업 끝나는 날이 시작일보다 빠릅니다.");
        if (req.images() != null && req.images().size() > MAX_IMAGES) throw ApiException.bad("이미지는 " + MAX_IMAGES + "장까지 넣을 수 있습니다.");
    }

    private void setImages(long postId, List<Long> ids) {
        List<Long> before = images(postId);
        List<Long> next = ids == null ? List.of() : ids.stream().distinct().toList();
        db.sql("DELETE FROM post_image WHERE post_id = ?").param(postId).update();
        for (int i = 0; i < next.size(); i++) {
            long fid = next.get(i);
            var f = files.find(fid).filter(x -> !x.deleted() && FileService.NOTICE.equals(x.kind()))
                    .orElseThrow(() -> ApiException.bad("없는 이미지입니다."));
            db.sql("INSERT INTO post_image (post_id, file_id, ord) VALUES (?, ?, ?)").params(postId, f.id(), i).update();
            files.setRef(fid, postId);
        }
        for (Long old : before) if (!next.contains(old)) files.delete(old);
    }

    @PostMapping("/api/posts")
    @Transactional
    public Map<String, Object> create(@Valid @RequestBody PostRequest req) {
        Account me = current.requireAdmin();
        validate(req);
        long id = db.sql("INSERT INTO post (category, title, body, pinned, popup_from, popup_until, author_id) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id")
                .params(req.category(), req.title().trim(), req.body(), req.pinned(), req.popupFrom(), req.popupUntil(), me.id())
                .query(Long.class).single();
        setImages(id, req.images());
        return Map.of("id", id);
    }

    @PutMapping("/api/posts/{id}")
    @Transactional
    public Map<String, Object> update(@PathVariable long id, @Valid @RequestBody PostRequest req) {
        current.requireAdmin();
        validate(req);
        int n = db.sql("UPDATE post SET category = ?, title = ?, body = ?, pinned = ?, popup_from = ?, popup_until = ?, updated_at = now() WHERE id = ?")
                .params(req.category(), req.title().trim(), req.body(), req.pinned(), req.popupFrom(), req.popupUntil(), id).update();
        if (n == 0) throw ApiException.notFound("글을 찾을 수 없습니다.");
        setImages(id, req.images());
        return Map.of("id", id);
    }

    /** 팝업 내리기 */
    @PostMapping("/api/posts/{id}/popup-off")
    public Map<String, Object> popupOff(@PathVariable long id) {
        current.requireAdmin();
        db.sql("UPDATE post SET popup_from = NULL, popup_until = NULL WHERE id = ?").param(id).update();
        return Map.of("ok", true);
    }

    @DeleteMapping("/api/posts/{id}")
    @Transactional
    public Map<String, Object> delete(@PathVariable long id) {
        current.requireAdmin();
        List<Long> imgs = new ArrayList<>(images(id));
        db.sql("DELETE FROM post WHERE id = ?").param(id).update();
        imgs.forEach(files::delete);
        return Map.of("ok", true);
    }
}
