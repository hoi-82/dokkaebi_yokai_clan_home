-- 미가입 캐릭터 관리를 넣으면서 운영 데이터를 모두 초기화한다 (문주 요청, 2026-12-30).
-- 지우기 직전 DB 전체 백업은 GitHub Actions 'DB backup' 수동 실행 아티팩트로 남겼다.
TRUNCATE TABLE
    roulette_entry, roulette_round,
    bus_request, bus_ride, bus_driver, bus,
    weekly_capture, weekly_attempts, weekly_result, weekly_absence, weekly_settlement,
    point_tx,
    post_image, post_comment, post, event,
    skill_filter, member_style, member_skill,
    join_application, nickname_history,
    power_record, sync_batch_file, sync_batch,
    account, game_character,
    stored_file,
    spring_session_attributes, spring_session
RESTART IDENTITY CASCADE;

-- 미가입: 사이트 계정 없이 전투력 동기화로만 들어온 캐릭터. 포인트 · 주간 적립이 계정에 붙어 있어서
-- 디스코드 계정이 없는 '미가입 계정'(status = 'UNREG')을 캐릭터마다 하나씩 둔다.
-- 나중에 가입해 기록 매칭으로 연결하면 미가입 계정의 포인트와 기록을 새 계정으로 옮기고 지운다.
ALTER TABLE account ALTER COLUMN discord_id DROP NOT NULL;

-- 운영진만 보는 메모 (미가입 캐릭터)
ALTER TABLE game_character ADD COLUMN memo VARCHAR(100);
