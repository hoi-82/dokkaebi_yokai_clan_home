-- 포인트를 소수점 둘째 자리까지
ALTER TABLE account ALTER COLUMN points TYPE NUMERIC(12,2);
ALTER TABLE account ALTER COLUMN points SET DEFAULT 0;
ALTER TABLE point_tx ALTER COLUMN amount TYPE NUMERIC(12,2);
ALTER TABLE weekly_result ALTER COLUMN power_points TYPE NUMERIC(12,2);
ALTER TABLE weekly_result ALTER COLUMN content_points TYPE NUMERIC(12,2);
ALTER TABLE weekly_result ALTER COLUMN bus_points TYPE NUMERIC(12,2);
ALTER TABLE weekly_result ALTER COLUMN total_points TYPE NUMERIC(12,2);

-- 게시판 → 공지사항: 말머리(공지/필독/이벤트), 홈 화면 팝업 기간, 이미지
UPDATE post SET category = '공지' WHERE category NOT IN ('공지', '필독', '이벤트');
ALTER TABLE post ADD COLUMN popup_from DATE;
ALTER TABLE post ADD COLUMN popup_until DATE;
CREATE TABLE post_image (
    post_id  BIGINT NOT NULL REFERENCES post(id) ON DELETE CASCADE,
    file_id  BIGINT NOT NULL REFERENCES stored_file(id),
    ord      INT    NOT NULL DEFAULT 0,
    PRIMARY KEY (post_id, file_id)
);

-- 도술 필터 저장 조건 (운영진 공용)
CREATE TABLE skill_filter (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(40)  NOT NULL UNIQUE,
    mode        VARCHAR(8)   NOT NULL,          -- ALL / ANY
    conds_json  TEXT         NOT NULL,
    created_by  BIGINT REFERENCES account(id) ON DELETE SET NULL,
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- 주간 콘텐츠: 회차(재도전) · 회차별 결과 캡처 · 회차별 미참여/분신
CREATE TABLE weekly_attempts (
    settlement_id BIGINT      NOT NULL REFERENCES weekly_settlement(id) ON DELETE CASCADE,
    content_key   VARCHAR(20) NOT NULL,
    attempts      INT         NOT NULL DEFAULT 1,
    PRIMARY KEY (settlement_id, content_key)
);
CREATE TABLE weekly_capture (
    settlement_id BIGINT      NOT NULL REFERENCES weekly_settlement(id) ON DELETE CASCADE,
    content_key   VARCHAR(20) NOT NULL,
    attempt_no    INT         NOT NULL,
    file_id       BIGINT REFERENCES stored_file(id),
    file_name     VARCHAR(200),
    parsed_json   TEXT        NOT NULL DEFAULT '{}',   -- 인식 결과 {marks:{accountId:"OUT"|"CLONE"}, unmatched:[]}
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (settlement_id, content_key, attempt_no)
);
ALTER TABLE weekly_absence ADD COLUMN attempt_no INT NOT NULL DEFAULT 1;
ALTER TABLE weekly_absence ADD COLUMN kind VARCHAR(8) NOT NULL DEFAULT 'OUT';   -- OUT / CLONE
ALTER TABLE weekly_absence DROP CONSTRAINT weekly_absence_pkey;
ALTER TABLE weekly_absence ADD PRIMARY KEY (settlement_id, account_id, content_key, attempt_no);
-- 예전 방식(캡처 없이 미참여만 표시)으로 기록된 주는 1회차 캡처가 있는 것으로 본다
INSERT INTO weekly_capture (settlement_id, content_key, attempt_no, file_name, parsed_json)
SELECT settlement_id, content_key, 1, '이전 기록',
       json_build_object('marks', json_object_agg(account_id::text, 'OUT'), 'unmatched', json_build_array())::text
FROM weekly_absence GROUP BY settlement_id, content_key;

-- 본인이 직접 닉네임을 바꾼 기록 (캐릭터 연결 전이어도 남긴다)
ALTER TABLE nickname_history ALTER COLUMN character_id DROP NOT NULL;
ALTER TABLE nickname_history ADD COLUMN account_id BIGINT REFERENCES account(id) ON DELETE CASCADE;
ALTER TABLE nickname_history ADD COLUMN by_self BOOLEAN NOT NULL DEFAULT FALSE;
