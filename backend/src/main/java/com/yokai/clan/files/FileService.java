package com.yokai.clan.files;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.Optional;
import java.util.Set;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.MemoryCacheImageOutputStream;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.yokai.clan.common.ApiException;

/**
 * 이미지는 DB(stored_file.data)에 저장한다.
 * 무료 DB 용량(1GB)을 아끼려고 탑승 인증 · 보상 · 동기화 캡처는 줄여서 JPEG로 저장하고,
 * 캐릭터 이미지는 화면에서 자르기 위치를 원본 크기 기준으로 저장하므로 그대로 둔다(브라우저가 미리 줄여서 올림).
 */
@Service
public class FileService {
    public static final String CHAR = "CHAR", PROOF = "PROOF", REWARD = "REWARD", SYNC = "SYNC", NOTICE = "NOTICE", PRIZE = "PRIZE";
    private static final Set<String> TYPES = Set.of("image/png", "image/jpeg", "image/webp", "image/gif");
    private static final long MAX_UPLOAD = 10L * 1024 * 1024;
    private static final long MAX_CHAR = 3L * 1024 * 1024;
    /** 인증 · 보상 · 캡처 저장 크기 (긴 변) */
    private static final int SHRINK_TO = 1600;

    private final JdbcClient db;

    public FileService(JdbcClient db) {
        this.db = db;
    }

    /** 올린 이미지 → 바이트 + 디코드 결과 */
    public record Upload(byte[] bytes, String contentType, BufferedImage image) {}

    public Upload read(MultipartFile file) {
        if (file == null || file.isEmpty()) throw ApiException.bad("이미지를 첨부해 주세요.");
        if (file.getSize() > MAX_UPLOAD) throw ApiException.bad("이미지는 10MB까지 올릴 수 있습니다.");
        String type = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        if (!TYPES.contains(type)) throw ApiException.bad("PNG · JPG · WEBP · GIF 이미지만 올릴 수 있습니다.");
        try {
            byte[] bytes = file.getBytes();
            BufferedImage img = ImageIO.read(new ByteArrayInputStream(bytes));
            if (img == null) throw ApiException.bad("이미지를 읽을 수 없습니다.");
            return new Upload(bytes, type, img);
        } catch (IOException e) {
            throw ApiException.bad("이미지를 읽을 수 없습니다.");
        }
    }

    public StoredFile storeImage(MultipartFile file, String kind, Long uploaderId, Long refId) {
        return store(read(file), kind, uploaderId, refId);
    }

    public StoredFile store(Upload up, String kind, Long uploaderId, Long refId) {
        BufferedImage img = up.image();
        byte[] data = up.bytes();
        String type = up.contentType();
        if (CHAR.equals(kind)) {
            if (data.length > MAX_CHAR) throw ApiException.bad("캐릭터 이미지는 3MB까지 올릴 수 있습니다.");
        } else if (Math.max(img.getWidth(), img.getHeight()) > SHRINK_TO || data.length > 600_000 || !type.equals("image/jpeg")) {
            img = shrink(img, SHRINK_TO);
            data = jpeg(img, 0.85f);
            type = "image/jpeg";
        }
        long id = db.sql("""
                INSERT INTO stored_file (kind, content_type, size_bytes, width, height, uploader_id, ref_id, data)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id
                """).params(kind, type, data.length, img.getWidth(), img.getHeight(), uploaderId, refId, data)
                .query(Long.class).single();
        return find(id).orElseThrow();
    }

    public Optional<StoredFile> find(long id) {
        return db.sql("""
                SELECT id, kind, content_type, size_bytes, width, height, uploader_id, ref_id, deleted_at
                FROM stored_file WHERE id = ?
                """).param(id).query((rs, i) -> {
            int w = rs.getInt("width"); boolean wn = rs.wasNull();
            int h = rs.getInt("height"); boolean hn = rs.wasNull();
            long u = rs.getLong("uploader_id"); boolean un = rs.wasNull();
            long r = rs.getLong("ref_id"); boolean rn = rs.wasNull();
            return new StoredFile(rs.getLong("id"), rs.getString("kind"), rs.getString("content_type"),
                    rs.getLong("size_bytes"), wn ? null : w, hn ? null : h, un ? null : u, rn ? null : r, rs.getObject("deleted_at") != null);
        }).optional();
    }

    public Optional<byte[]> data(long id) {
        return db.sql("SELECT data FROM stored_file WHERE id = ? AND deleted_at IS NULL").param(id)
                .query((rs, i) -> rs.getBytes(1)).optional().filter(b -> b != null);
    }

    public void setRef(long fileId, long refId) {
        db.sql("UPDATE stored_file SET ref_id = ? WHERE id = ?").params(refId, fileId).update();
    }

    /** 이미지 내용을 지우고 기록에는 삭제 표시만 남긴다. */
    public void delete(long id) {
        db.sql("UPDATE stored_file SET data = NULL, deleted_at = now() WHERE id = ? AND deleted_at IS NULL").param(id).update();
    }

    /** 긴 변이 max를 넘으면 줄인다. 투명 배경은 흰색이 아니라 어두운 배경색으로 채운다. */
    static BufferedImage shrink(BufferedImage src, int max) {
        double k = Math.min(1.0, (double) max / Math.max(src.getWidth(), src.getHeight()));
        int w = Math.max(1, (int) Math.round(src.getWidth() * k)), h = Math.max(1, (int) Math.round(src.getHeight() * k));
        BufferedImage out = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = out.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g.setColor(new Color(0x10, 0x12, 0x18));
        g.fillRect(0, 0, w, h);
        g.drawImage(src, 0, 0, w, h, null);
        g.dispose();
        return out;
    }

    static byte[] jpeg(BufferedImage img, float quality) {
        Iterator<ImageWriter> it = ImageIO.getImageWritersByFormatName("jpeg");
        ImageWriter w = it.next();
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try (MemoryCacheImageOutputStream out = new MemoryCacheImageOutputStream(bos)) {
            w.setOutput(out);
            ImageWriteParam p = w.getDefaultWriteParam();
            p.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
            p.setCompressionQuality(quality);
            w.write(null, new IIOImage(img, null, null), p);
        } catch (IOException e) {
            throw new IllegalStateException("이미지 변환 실패", e);
        } finally {
            w.dispose();
        }
        return bos.toByteArray();
    }
}
