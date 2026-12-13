-- 레이드 버스 새 흐름: 신청 목록 → 기사가 뽑아 출발 → 정산(이때 10P 차감)

CREATE TABLE bus_request (
    id             BIGSERIAL PRIMARY KEY,
    account_id     BIGINT       NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    raid           VARCHAR(100) NOT NULL,
    left_count     INT,                          -- 7·8·9·10(10회 이상), NULL = 기타(예외)
    reason         VARCHAR(200),                 -- 기타일 때 사유
    available      VARCHAR(60),                  -- 가능한 시간
    proof_file_id  BIGINT REFERENCES stored_file(id),
    status         VARCHAR(16)  NOT NULL DEFAULT 'WAITING',   -- WAITING / RIDING / DONE / CANCELLED
    bus_id         BIGINT REFERENCES bus(id) ON DELETE SET NULL,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    closed_at      TIMESTAMPTZ
);
-- 한 사람은 대기 · 탑승 중인 신청을 하나만
CREATE UNIQUE INDEX uq_bus_request_open ON bus_request(account_id) WHERE status IN ('WAITING', 'RIDING');
CREATE INDEX idx_bus_request_status ON bus_request(status, created_at);

ALTER TABLE bus_ride ADD COLUMN request_id BIGINT REFERENCES bus_request(id) ON DELETE SET NULL;
-- 예전 방식(탑승 신청 때 10P 차감)으로 이미 낸 탑승: 정산 때 다시 빼지 않고, 안 탔으면 돌려준다
ALTER TABLE bus_ride ADD COLUMN prepaid BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE bus_ride ADD COLUMN absent BOOLEAN NOT NULL DEFAULT false;
UPDATE bus_ride r SET prepaid = true
  FROM bus b WHERE b.id = r.bus_id AND b.status IS NULL AND r.cancelled_at IS NULL;
