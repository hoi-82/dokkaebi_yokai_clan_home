-- 2027.01.06 10:00부터 12계열 도술 강화가 하나로 합쳐진다: 하나로 합친 도술 강화 레벨 (NULL = 미입력)
-- 전환 시각이 지나 처음 쓸 때 계열별 레벨 중 가장 높은 값으로 채운다 (MemberService.ensureUnified)
ALTER TABLE account ADD COLUMN skill_level INT;
