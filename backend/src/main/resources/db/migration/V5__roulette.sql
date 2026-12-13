-- 놀이터: 도깨비불 룰렛

CREATE TABLE roulette_round (
    id               BIGSERIAL PRIMARY KEY,
    no               INT          NOT NULL,
    name             VARCHAR(60)  NOT NULL,
    prize_name       VARCHAR(100) NOT NULL,
    prize_desc       VARCHAR(500),
    prize_file_id    BIGINT REFERENCES stored_file(id),
    draw_at          TIMESTAMPTZ  NOT NULL,
    close_min        INT          NOT NULL DEFAULT 10,     -- 추첨 몇 분 전에 접수 마감
    min_people       INT          NOT NULL DEFAULT 2,
    win_rule         VARCHAR(8)   NOT NULL DEFAULT 'first', -- first / nth / last
    win_n            INT          NOT NULL DEFAULT 1,
    skills           VARCHAR(80)  NOT NULL DEFAULT 'push,clone,zhonya,fire,swap',
    skill_every      NUMERIC(3,1) NOT NULL DEFAULT 2.5,
    status           VARCHAR(12)  NOT NULL DEFAULT 'DRAFT', -- DRAFT / OPEN / CLOSED(계산 끝) / DONE / CANCELLED
    seed             INT,
    entrants_json    TEXT,                                  -- 마감 때 참가자 순서 그대로 [{id, name, orbs}]
    winner_account_id BIGINT REFERENCES account(id) ON DELETE SET NULL,
    winner_name      VARCHAR(60),
    win_index        INT,
    win_time         NUMERIC(8,3),
    fingerprint      VARCHAR(12),
    marble_count     INT,
    cancel_reason    VARCHAR(60),
    paid_at          TIMESTAMPTZ,
    created_by       BIGINT REFERENCES account(id) ON DELETE SET NULL,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    closed_at        TIMESTAMPTZ
);
CREATE INDEX idx_roulette_status ON roulette_round(status, draw_at);

CREATE TABLE roulette_entry (
    round_id    BIGINT      NOT NULL REFERENCES roulette_round(id) ON DELETE CASCADE,
    account_id  BIGINT      NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    orbs        INT         NOT NULL,
    first_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (round_id, account_id)
);
