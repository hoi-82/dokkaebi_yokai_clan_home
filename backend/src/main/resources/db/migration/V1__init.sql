-- 요괴 문파 홈페이지 초기 스키마

CREATE TABLE stored_file (
    id            BIGSERIAL PRIMARY KEY,
    kind          VARCHAR(16)  NOT NULL,          -- CHAR / PROOF / REWARD / SYNC
    path          VARCHAR(255) NOT NULL,
    content_type  VARCHAR(100) NOT NULL,
    size_bytes    BIGINT       NOT NULL,
    width         INT,
    height        INT,
    uploader_id   BIGINT,
    ref_id        BIGINT,                         -- 버스 id 등
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    deleted_at    TIMESTAMPTZ
);

CREATE TABLE game_character (
    id            BIGSERIAL PRIMARY KEY,
    nickname      VARCHAR(40)  NOT NULL,
    game_rank     VARCHAR(20)  NOT NULL DEFAULT '문파원',  -- 문주 / 부문주 / 문파원
    power         BIGINT       NOT NULL DEFAULT 0,
    first_seen_at TIMESTAMPTZ  NOT NULL DEFAULT now(),
    last_seen_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    record_count  INT          NOT NULL DEFAULT 0,
    merged_into   BIGINT REFERENCES game_character(id),
    active        BOOLEAN      NOT NULL DEFAULT TRUE
);
CREATE INDEX idx_character_nickname ON game_character(nickname);

CREATE TABLE account (
    id              BIGSERIAL PRIMARY KEY,
    discord_id      VARCHAR(32)  NOT NULL UNIQUE,
    discord_name    VARCHAR(100) NOT NULL,
    discord_avatar  VARCHAR(200),
    role            VARCHAR(20)  NOT NULL DEFAULT 'MEMBER',  -- SUPER / MASTER / VICE_MASTER / DRIVER / MEMBER
    status          VARCHAR(20)  NOT NULL DEFAULT 'GUEST',   -- GUEST / PENDING / ACTIVE
    character_id    BIGINT REFERENCES game_character(id),
    nickname        VARCHAR(40),
    declared_power  BIGINT,
    points          INT          NOT NULL DEFAULT 0,
    joined_at       TIMESTAMPTZ,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    char_image_id   BIGINT REFERENCES stored_file(id),
    char_nw         INT,
    char_nh         INT,
    char_s          DOUBLE PRECISION,
    char_x          DOUBLE PRECISION,
    char_y          DOUBLE PRECISION,
    skills_saved_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_account_character ON account(character_id) WHERE character_id IS NOT NULL;

CREATE TABLE sync_batch (
    id            BIGSERIAL PRIMARY KEY,
    uploaded_by   BIGINT REFERENCES account(id),
    captured_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    confirmed_at  TIMESTAMPTZ,
    status        VARCHAR(16)  NOT NULL DEFAULT 'DRAFT',     -- DRAFT / CONFIRMED / DISCARDED
    rows_json     TEXT,                                      -- OCR 결과(검토 전)
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE sync_batch_file (
    batch_id  BIGINT NOT NULL REFERENCES sync_batch(id) ON DELETE CASCADE,
    file_id   BIGINT NOT NULL REFERENCES stored_file(id),
    PRIMARY KEY (batch_id, file_id)
);

CREATE TABLE power_record (
    id            BIGSERIAL PRIMARY KEY,
    character_id  BIGINT       NOT NULL REFERENCES game_character(id),
    batch_id      BIGINT REFERENCES sync_batch(id),
    power         BIGINT       NOT NULL,
    game_rank     VARCHAR(20),
    recorded_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_power_record_char ON power_record(character_id, recorded_at);
CREATE INDEX idx_power_record_batch ON power_record(batch_id);

CREATE TABLE nickname_history (
    id            BIGSERIAL PRIMARY KEY,
    character_id  BIGINT       NOT NULL REFERENCES game_character(id),
    old_nickname  VARCHAR(40)  NOT NULL,
    new_nickname  VARCHAR(40)  NOT NULL,
    changed_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE join_application (
    id            BIGSERIAL PRIMARY KEY,
    account_id    BIGINT       NOT NULL REFERENCES account(id),
    nickname      VARCHAR(40)  NOT NULL,
    power         BIGINT,
    referrer      VARCHAR(40),
    play_time     VARCHAR(100),
    message       TEXT,
    status        VARCHAR(16)  NOT NULL DEFAULT 'PENDING',  -- PENDING / APPROVED / REJECTED / CANCELLED
    decided_by    BIGINT REFERENCES account(id),
    decided_at    TIMESTAMPTZ,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE member_style (
    account_id  BIGINT      NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    style       VARCHAR(20) NOT NULL,
    level       INT         NOT NULL DEFAULT 0,
    PRIMARY KEY (account_id, style)
);

CREATE TABLE member_skill (
    account_id    BIGINT      NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    skill_key     VARCHAR(80) NOT NULL,
    breakthrough  INT         NOT NULL DEFAULT 0,
    PRIMARY KEY (account_id, skill_key)
);

CREATE TABLE bus (
    id            BIGSERIAL PRIMARY KEY,
    title         VARCHAR(100) NOT NULL,
    depart_at     TIMESTAMPTZ  NOT NULL,
    seats         INT          NOT NULL,
    memo          TEXT,
    status        VARCHAR(16),                 -- NULL(진행) / DONE / CANCELLED
    reward_file_id BIGINT REFERENCES stored_file(id),
    created_by    BIGINT REFERENCES account(id),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    completed_at  TIMESTAMPTZ
);
CREATE INDEX idx_bus_depart ON bus(depart_at);

CREATE TABLE bus_driver (
    bus_id      BIGINT NOT NULL REFERENCES bus(id) ON DELETE CASCADE,
    account_id  BIGINT NOT NULL REFERENCES account(id),
    PRIMARY KEY (bus_id, account_id)
);

CREATE TABLE bus_ride (
    id             BIGSERIAL PRIMARY KEY,
    bus_id         BIGINT      NOT NULL REFERENCES bus(id) ON DELETE CASCADE,
    account_id     BIGINT      NOT NULL REFERENCES account(id),
    proof_file_id  BIGINT REFERENCES stored_file(id),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    cancelled_at   TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_bus_ride_active ON bus_ride(bus_id, account_id) WHERE cancelled_at IS NULL;

CREATE TABLE weekly_settlement (
    id            BIGSERIAL PRIMARY KEY,
    week_start    DATE        NOT NULL UNIQUE,   -- 수요일
    status        VARCHAR(16) NOT NULL DEFAULT 'OPEN',  -- OPEN / CONFIRMED
    batch_id      BIGINT REFERENCES sync_batch(id),
    confirmed_by  BIGINT REFERENCES account(id),
    confirmed_at  TIMESTAMPTZ
);

CREATE TABLE weekly_absence (
    settlement_id BIGINT      NOT NULL REFERENCES weekly_settlement(id) ON DELETE CASCADE,
    account_id    BIGINT      NOT NULL REFERENCES account(id),
    content_key   VARCHAR(20) NOT NULL,          -- YOSIN / GYEOLGYE / SINGI / MIHOK
    PRIMARY KEY (settlement_id, account_id, content_key)
);

CREATE TABLE weekly_result (
    settlement_id  BIGINT NOT NULL REFERENCES weekly_settlement(id) ON DELETE CASCADE,
    account_id     BIGINT NOT NULL REFERENCES account(id),
    power_rank     INT,
    power_points   INT    NOT NULL DEFAULT 0,
    content_points INT    NOT NULL DEFAULT 0,
    bus_points     INT    NOT NULL DEFAULT 0,
    total_points   INT    NOT NULL DEFAULT 0,
    PRIMARY KEY (settlement_id, account_id)
);

CREATE TABLE point_tx (
    id          BIGSERIAL PRIMARY KEY,
    account_id  BIGINT      NOT NULL REFERENCES account(id),
    amount      INT         NOT NULL,
    type        VARCHAR(16) NOT NULL,     -- BUS_RIDE / BUS_REFUND / BUS_DRIVE / WEEKLY / MANUAL
    reason      VARCHAR(200),
    ref_id      BIGINT,
    created_by  BIGINT REFERENCES account(id),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_point_tx_account ON point_tx(account_id, created_at);

CREATE TABLE post (
    id          BIGSERIAL PRIMARY KEY,
    category    VARCHAR(20)  NOT NULL DEFAULT '공지',
    title       VARCHAR(200) NOT NULL,
    body        TEXT         NOT NULL,
    pinned      BOOLEAN      NOT NULL DEFAULT FALSE,
    author_id   BIGINT REFERENCES account(id),
    views       INT          NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ
);

CREATE TABLE post_comment (
    id          BIGSERIAL PRIMARY KEY,
    post_id     BIGINT      NOT NULL REFERENCES post(id) ON DELETE CASCADE,
    author_id   BIGINT REFERENCES account(id),
    body        TEXT        NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE event (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    category    VARCHAR(20)  NOT NULL DEFAULT '문파',
    starts_at   TIMESTAMPTZ  NOT NULL,
    memo        TEXT,
    weekly      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_by  BIGINT REFERENCES account(id),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
