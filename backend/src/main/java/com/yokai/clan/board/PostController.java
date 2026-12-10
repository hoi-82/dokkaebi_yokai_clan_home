package com.yokai.clan.board;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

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

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.Fmt;

/** 게시판: 조회는 모두, 작성 · 수정 · 삭제 · 댓글은 운영진만 */
@RestController
public class PostController {
    public static final List<String> CATEGORIES = List.of("공지", "자유", "공략", "질문", "스크린샷");

    private final JdbcClient db;
    private final CurrentUser current;

    public PostController(JdbcClient db, CurrentUser current) {
        this.db = db;
        this.current = current;
    }

    private static final String SELECT = """
            SELECT p.*, COALESCE(c.nickname, a.nickname, a.discord_name) AS author,
                   (SELECT count(*) FROM post_comment pc WHERE pc.post_id = p.id) AS comments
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
        m.put("comments", rs.getInt("comments"));
        m.put("createdAt", Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
        m.put("updatedAt", Fmt.instant(rs.getObject("updated_at", OffsetDateTime.class)));
        return m;
    }

    @GetMapping("/api/posts")
    public Map<String, Object> list(@RequestParam(required = false) String category,
                                    @RequestParam(required = false) String q,
                                    @RequestParam(defaultValue = "1") int page,
                                    @RequestParam(defaultValue = "20") int size) {
        size = Math.max(1, Math.min(size, 50));
        page = Math.max(1, page);
        boolean all = category == null || category.isBlank() || "전체".equals(category);
        boolean search = q != null && !q.isBlank();
        String cond = (all ? "" : " AND p.category = :cat")
                + (search ? " AND (p.title ILIKE :q OR COALESCE(c.nickname, a.nickname, a.discord_name) ILIKE :q)" : "");
        String like = search ? "%" + q.trim().replace("%", "\\%").replace("_", "\\_") + "%" : null;
        var pinned = db.sql(SELECT + " WHERE p.pinned" + cond + " ORDER BY p.id DESC")
                .param("cat", category).param("q", like).query((rs, i) -> row(rs, false)).list();
        var posts = db.sql(SELECT + " WHERE NOT p.pinned" + cond + " ORDER BY p.id DESC LIMIT :lim OFFSET :off")
                .param("cat", category).param("q", like).param("lim", size).param("off", (page - 1) * size).query((rs, i) -> row(rs, false)).list();
        long total = db.sql("SELECT count(*) FROM post p LEFT JOIN account a ON a.id = p.author_id LEFT JOIN game_character c ON c.id = a.character_id WHERE NOT p.pinned" + cond)
                .param("cat", category).param("q", like).query(Long.class).single();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("pinned", pinned);
        m.put("posts", posts);
        m.put("total", total);
        m.put("page", page);
        m.put("size", size);
        return m;
    }

    @GetMapping("/api/posts/{id}")
    @Transactional
    public Map<String, Object> get(@PathVariable long id) {
        db.sql("UPDATE post SET views = views + 1 WHERE id = ?").param(id).update();
        Map<String, Object> m = db.sql(SELECT + " WHERE p.id = ?").param(id).query((rs, i) -> row(rs, true)).optional()
                .orElseThrow(() -> ApiException.notFound("글을 찾을 수 없습니다."));
        m.put("commentList", db.sql("""
                SELECT pc.id, pc.body, pc.created_at, COALESCE(c.nickname, a.nickname, a.discord_name) AS author
                FROM post_comment pc LEFT JOIN account a ON a.id = pc.author_id LEFT JOIN game_character c ON c.id = a.character_id
                WHERE pc.post_id = ? ORDER BY pc.id
                """).param(id).query((rs, i) -> {
                    Map<String, Object> c = new LinkedHashMap<>();
                    c.put("id", rs.getLong("id"));
                    c.put("author", rs.getString("author"));
                    c.put("body", rs.getString("body"));
                    c.put("createdAt", Fmt.instant(rs.getObject("created_at", OffsetDateTime.class)));
                    return c;
                }).list());
        return m;
    }

    public record PostRequest(@NotBlank String category, @NotBlank @Size(max = 200) String title,
                              @NotBlank @Size(max = 20000) String body, boolean pinned) {}

    @PostMapping("/api/posts")
    public Map<String, Object> create(@Valid @RequestBody PostRequest req) {
        Account me = current.requireAdmin();
        if (!CATEGORIES.contains(req.category())) throw ApiException.bad("없는 분류입니다.");
        long id = db.sql("INSERT INTO post (category, title, body, pinned, author_id) VALUES (?, ?, ?, ?, ?) RETURNING id")
                .params(req.category(), req.title().trim(), req.body(), req.pinned(), me.id()).query(Long.class).single();
        return Map.of("id", id);
    }

    @PutMapping("/api/posts/{id}")
    public Map<String, Object> update(@PathVariable long id, @Valid @RequestBody PostRequest req) {
        current.requireAdmin();
        if (!CATEGORIES.contains(req.category())) throw ApiException.bad("없는 분류입니다.");
        int n = db.sql("UPDATE post SET category = ?, title = ?, body = ?, pinned = ?, updated_at = now() WHERE id = ?")
                .params(req.category(), req.title().trim(), req.body(), req.pinned(), id).update();
        if (n == 0) throw ApiException.notFound("글을 찾을 수 없습니다.");
        return Map.of("id", id);
    }

    @DeleteMapping("/api/posts/{id}")
    public Map<String, Object> delete(@PathVariable long id) {
        current.requireAdmin();
        db.sql("DELETE FROM post WHERE id = ?").param(id).update();
        return Map.of("ok", true);
    }

    public record CommentRequest(@NotBlank @Size(max = 2000) String body) {}

    @PostMapping("/api/posts/{id}/comments")
    public Map<String, Object> comment(@PathVariable long id, @Valid @RequestBody CommentRequest req) {
        Account me = current.requireAdmin();
        if (db.sql("SELECT count(*) FROM post WHERE id = ?").param(id).query(Long.class).single() == 0)
            throw ApiException.notFound("글을 찾을 수 없습니다.");
        db.sql("INSERT INTO post_comment (post_id, author_id, body) VALUES (?, ?, ?)").params(id, me.id(), req.body().trim()).update();
        return Map.of("ok", true);
    }

    @DeleteMapping("/api/posts/{postId}/comments/{id}")
    public Map<String, Object> deleteComment(@PathVariable long postId, @PathVariable long id) {
        current.requireAdmin();
        db.sql("DELETE FROM post_comment WHERE id = ? AND post_id = ?").params(id, postId).update();
        return Map.of("ok", true);
    }
}
