package com.yokai.clan.files;

import java.nio.file.Files;
import java.util.concurrent.TimeUnit;

import org.springframework.core.io.FileSystemResource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.yokai.clan.auth.Account;
import com.yokai.clan.auth.CurrentUser;
import com.yokai.clan.common.ApiException;

@RestController
public class FileController {
    private final FileService files;
    private final CurrentUser current;
    private final JdbcClient db;

    public FileController(FileService files, CurrentUser current, JdbcClient db) {
        this.files = files;
        this.current = current;
        this.db = db;
    }

    /**
     * 캐릭터 이미지는 누구나, 탑승 인증 · 보상 이미지는 그 버스의 기사 · 운영진 · 올린 사람만,
     * 전투력 캡처는 운영진만 볼 수 있다.
     */
    @GetMapping("/api/files/{id}")
    public ResponseEntity<FileSystemResource> get(@PathVariable long id) {
        StoredFile f = files.find(id).filter(x -> !x.deleted()).orElseThrow(() -> ApiException.notFound("파일이 없습니다."));
        boolean pub = FileService.CHAR.equals(f.kind());
        if (!pub) {
            Account me = current.require();
            boolean ok = me.admin() || (f.uploaderId() != null && f.uploaderId() == me.id());
            if (!ok && !FileService.SYNC.equals(f.kind()) && f.refId() != null) {
                ok = db.sql("SELECT count(*) FROM bus_driver WHERE bus_id = ? AND account_id = ?")
                        .params(f.refId(), me.id()).query(Long.class).single() > 0;
            }
            if (!ok) throw ApiException.forbidden("볼 수 있는 권한이 없습니다.");
        }
        var path = files.pathOf(f);
        if (!Files.exists(path)) throw ApiException.notFound("파일이 없습니다.");
        CacheControl cc = pub ? CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic() : CacheControl.noStore();
        return ResponseEntity.ok().cacheControl(cc).contentType(MediaType.parseMediaType(f.contentType()))
                .body(new FileSystemResource(path));
    }
}
