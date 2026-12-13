package com.yokai.clan.files;

import java.util.concurrent.TimeUnit;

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
     * 캐릭터 · 공지 이미지는 누구나, 탑승 인증 · 보상 이미지는 기사 · 운영진 · 올린 사람만,
     * 전투력 캡처는 운영진만 볼 수 있다.
     */
    @GetMapping("/api/files/{id}")
    public ResponseEntity<byte[]> get(@PathVariable long id) {
        StoredFile f = files.find(id).filter(x -> !x.deleted()).orElseThrow(() -> ApiException.notFound("파일이 없습니다."));
        boolean pub = FileService.CHAR.equals(f.kind()) || FileService.NOTICE.equals(f.kind()) || FileService.PRIZE.equals(f.kind());
        if (!pub) {
            Account me = current.require();
            boolean ok = me.admin() || (f.uploaderId() != null && f.uploaderId() == me.id());
            // 탑승 인증 · 보상 화면은 기사라면 누구나(신청 목록에서 기사가 확인한다)
            if (!ok && (FileService.PROOF.equals(f.kind()) || FileService.REWARD.equals(f.kind()))) ok = me.canBus();
            if (!ok && !FileService.SYNC.equals(f.kind()) && f.refId() != null) {
                ok = db.sql("SELECT count(*) FROM bus_driver WHERE bus_id = ? AND account_id = ?")
                        .params(f.refId(), me.id()).query(Long.class).single() > 0;
            }
            if (!ok) throw ApiException.forbidden("볼 수 있는 권한이 없습니다.");
        }
        byte[] data = files.data(id).orElseThrow(() -> ApiException.notFound("파일이 없습니다."));
        // 파일 id는 바뀌지 않으므로 오래 캐시한다. 공개 이미지는 CDN(Vercel)도 캐시해 DB를 덜 깨운다.
        CacheControl cc = pub ? CacheControl.maxAge(365, TimeUnit.DAYS).cachePublic().immutable()
                : CacheControl.maxAge(1, TimeUnit.DAYS).cachePrivate();
        return ResponseEntity.ok().cacheControl(cc).contentType(MediaType.parseMediaType(f.contentType())).body(data);
    }
}
