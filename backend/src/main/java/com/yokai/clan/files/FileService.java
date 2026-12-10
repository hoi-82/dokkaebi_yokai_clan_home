package com.yokai.clan.files;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import javax.imageio.ImageIO;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.yokai.clan.common.ApiException;
import com.yokai.clan.common.AppProperties;

@Service
public class FileService {
    public static final String CHAR = "CHAR", PROOF = "PROOF", REWARD = "REWARD", SYNC = "SYNC";
    private static final Map<String, String> EXT = Map.of(
            "image/png", "png", "image/jpeg", "jpg", "image/webp", "webp", "image/gif", "gif");

    private final JdbcClient db;
    private final Path root;

    public FileService(JdbcClient db, AppProperties props) {
        this.db = db;
        this.root = Path.of(props.uploadDir()).toAbsolutePath().normalize();
    }

    public StoredFile storeImage(MultipartFile file, String kind, Long uploaderId, Long refId) {
        if (file == null || file.isEmpty()) throw ApiException.bad("이미지를 첨부해 주세요.");
        String type = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        String ext = EXT.get(type);
        if (ext == null) throw ApiException.bad("PNG · JPG · WEBP · GIF 이미지만 올릴 수 있습니다.");
        String rel = kind.toLowerCase() + "/" + LocalDate.now().toString().substring(0, 7) + "/" + UUID.randomUUID() + "." + ext;
        Path target = root.resolve(rel);
        Integer w = null, h = null;
        try {
            Files.createDirectories(target.getParent());
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
            try {
                BufferedImage img = ImageIO.read(target.toFile());
                if (img != null) { w = img.getWidth(); h = img.getHeight(); }
            } catch (IOException ignored) {
                // webp 등 읽지 못하는 형식은 크기 없이 저장
            }
        } catch (IOException e) {
            throw new IllegalStateException("파일 저장 실패", e);
        }
        long id = db.sql("""
                INSERT INTO stored_file (kind, path, content_type, size_bytes, width, height, uploader_id, ref_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id
                """).params(kind, rel, type, file.getSize(), w, h, uploaderId, refId).query(Long.class).single();
        return find(id).orElseThrow();
    }

    public Optional<StoredFile> find(long id) {
        return db.sql("SELECT * FROM stored_file WHERE id = ?").param(id).query((rs, i) -> {
            int w = rs.getInt("width"); boolean wn = rs.wasNull();
            int h = rs.getInt("height"); boolean hn = rs.wasNull();
            long u = rs.getLong("uploader_id"); boolean un = rs.wasNull();
            long r = rs.getLong("ref_id"); boolean rn = rs.wasNull();
            return new StoredFile(rs.getLong("id"), rs.getString("kind"), rs.getString("path"), rs.getString("content_type"),
                    rs.getLong("size_bytes"), wn ? null : w, hn ? null : h, un ? null : u, rn ? null : r, rs.getObject("deleted_at") != null);
        }).optional();
    }

    public Path pathOf(StoredFile f) {
        Path p = root.resolve(f.path()).normalize();
        if (!p.startsWith(root)) throw ApiException.notFound("파일이 없습니다.");
        return p;
    }

    public void setRef(long fileId, long refId) {
        db.sql("UPDATE stored_file SET ref_id = ? WHERE id = ?").params(refId, fileId).update();
    }

    /** 실제 파일을 지우고 기록에는 삭제 표시만 남긴다. */
    public void delete(long id) {
        find(id).ifPresent(f -> {
            try { Files.deleteIfExists(pathOf(f)); } catch (IOException ignored) { }
            db.sql("UPDATE stored_file SET deleted_at = now() WHERE id = ?").param(id).update();
        });
    }
}
