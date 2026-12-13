package com.yokai.clan.files;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.yokai.clan.common.AppProperties;

/** 운행이 끝난 지 30일 지난 버스의 인증 · 보상 이미지와, 오래된 동기화 캡처를 지운다. (매일 04:30) */
@Component
public class CleanupJob {
    private static final Logger log = LoggerFactory.getLogger(CleanupJob.class);

    private final JdbcClient db;
    private final FileService files;
    private final AppProperties props;

    public CleanupJob(JdbcClient db, FileService files, AppProperties props) {
        this.db = db;
        this.files = files;
        this.props = props;
    }

    @Scheduled(cron = "0 30 4 * * *", zone = "Asia/Seoul")
    public void run() {
        int days = props.proofRetentionDays() <= 0 ? 30 : props.proofRetentionDays();
        var ids = db.sql("""
                SELECT f.id FROM stored_file f JOIN bus b ON b.id = f.ref_id
                WHERE f.kind IN ('PROOF', 'REWARD') AND f.deleted_at IS NULL
                  AND COALESCE(b.completed_at, b.depart_at) < now() - make_interval(days => ?)
                UNION
                SELECT f.id FROM stored_file f JOIN bus_request q ON q.proof_file_id = f.id
                WHERE f.deleted_at IS NULL AND q.status IN ('DONE', 'CANCELLED') AND q.closed_at < now() - make_interval(days => ?)
                UNION
                SELECT f.id FROM stored_file f WHERE f.kind = 'SYNC' AND f.deleted_at IS NULL AND f.created_at < now() - make_interval(days => ?)
                UNION
                SELECT f.id FROM stored_file f WHERE f.kind = 'NOTICE' AND f.deleted_at IS NULL AND f.created_at < now() - interval '1 day'
                  AND NOT EXISTS (SELECT 1 FROM post_image pi WHERE pi.file_id = f.id)
                UNION
                SELECT f.id FROM stored_file f WHERE f.kind = 'PRIZE' AND f.deleted_at IS NULL AND f.created_at < now() - interval '1 day'
                  AND NOT EXISTS (SELECT 1 FROM roulette_round r WHERE r.prize_file_id = f.id)
                """).params(days, days, days).query(Long.class).list();
        ids.forEach(files::delete);
        if (!ids.isEmpty()) log.info("오래된 이미지 {}개 삭제", ids.size());
    }
}
