/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect } from 'react';
import PlaygroundView from '../views/PlaygroundView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { md, pt } from '../lib/fmt';
import { clock, longWhen, statusColors, useServerClock } from '../lib/play';

// 오른쪽 그림(장식)
const PEGS: { x: number; y: number }[] = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) PEGS.push({ x: 10 + c * 16 + (r % 2 ? 8 : 0), y: 70 + r * 34 });
const PAL = [['#F2B84B', '#8A5A12'], ['#E2604E', '#6E2016'], ['#4FC1A6', '#1B5A4B'], ['#8FA8FF', '#2C3E86'], ['#C58BE8', '#55256F']];
const SPOTS = [[22, 30], [41, 22], [58, 40], [74, 26], [33, 104], [64, 128], [50, 168], [18, 186], [82, 190], [44, 262], [56, 282], [49, 318]];
const ORBS = SPOTS.map(([x, y], i) => ({ x, y, c: PAL[i % 5][0], d: PAL[i % 5][1] }));

export default function PlaygroundPage() {
  const { me } = useAuth();
  const role = roleName(me);
  const { data, reload } = useApi<any>('/api/play');
  const now = useServerClock(data?.serverNow);
  const cur = data?.current ?? null;

  // 마감 · 추첨 시각을 지나면 상태가 바뀌니 다시 불러온다
  const closeAt = cur ? new Date(cur.closeAt).getTime() : 0;
  const drawAt = cur ? new Date(cur.drawAt).getTime() : 0;
  const t = now();
  const phase = !cur ? 'none' : t < closeAt ? 'open' : t < drawAt ? 'closed' : 'drawn';
  useEffect(() => {
    if (!cur) return;
    const targets = [closeAt + 2000, drawAt + 2000].map((x) => x - now()).filter((x) => x > 0);
    if (!targets.length) return;
    const id = setTimeout(reload, Math.min(...targets));
    return () => clearTimeout(id);
  }, [cur, closeAt, drawAt, reload]); // eslint-disable-line react-hooks/exhaustive-deps

  let cdLabel = '', countdown = '', ctaLabel = '', ctaTo = '/play/roulette';
  if (cur) {
    const status = cur.status as string;
    if (status === 'OPEN' && phase === 'open') { cdLabel = '접수 마감까지'; countdown = clock((closeAt - t) / 1000); ctaLabel = '참가하러 가기'; }
    else if (status === 'DONE' || cur.winnerName) { cdLabel = '당첨'; countdown = cur.winnerName ?? '—'; ctaLabel = '결과 보기'; ctaTo = `/play/roulette/race?id=${cur.id}`; }
    else if (phase === 'drawn') { cdLabel = '추첨'; countdown = '레이스 중'; ctaLabel = '레이스 보러 가기'; ctaTo = `/play/roulette/race?id=${cur.id}`; }
    else { cdLabel = '추첨까지'; countdown = clock((drawAt - t) / 1000); ctaLabel = '레이스 보러 가기'; ctaTo = `/play/roulette/race?id=${cur.id}`; }
  }
  // 결과가 공개됐으면 서버가 '종료'로 바꾸기 전이라도 종료로 보여 준다
  const label = cur ? (cur.winnerName && cur.status === 'CLOSED' ? '종료' : cur.statusLabel) : '';
  const sc = statusColors(label);
  const lastDone = data?.lastDoneId as number | null;
  const replayTo = lastDone && cur?.id !== lastDone ? `/play/roulette/race?id=${lastDone}` : null;

  const history = ((data?.history ?? []) as any[]).map((h) => {
    const map: Record<string, [string, string, string]> = {
      WIN: ['당첨', h.prizeName, '#F2B84B'],
      LOSE: ['낙첨', h.winnerName ? `당첨 ${h.winnerName}` : '', '#B9B3A5'],
      PENDING: ['추첨 전', '', '#8FA8FF'],
      CANCELLED: ['취소', '포인트 돌려받음', '#8F8A7E'],
    };
    const [result, detail, color] = map[h.result] ?? ['—', '', '#B9B3A5'];
    return { round: h.name, spent: h.orbs, orbs: h.orbs, result, detail, color, date: md(h.drawAt) };
  });
  const loggedIn = me?.status === 'ACTIVE';

  const v = {
    role, isAdmin: !!data?.canAdmin,
    myPoints: data?.points == null ? '—' : pt(data.points),
    hasRound: !!cur,
    cur: cur ? {
      statusLabel: label, statusBg: sc.bg,
      noText: `제 ${cur.no}회`,
      prizeName: cur.prizeName, when: longWhen(cur.drawAt), people: cur.people, orbs: cur.orbs,
    } : { noText: '' },
    cdLabel, countdown, ctaLabel, ctaTo, replayTo,
    emptyText: data ? '지금 열린 회차가 없어요. 새 회차가 열리면 여기에 보입니다.' : '불러오는 중…',
    pegs: PEGS, orbs: ORBS,
    history,
    historyEmpty: history.length === 0,
    historyEmptyText: loggedIn ? '아직 참가한 회차가 없어요.' : '로그인하면 내 놀이 기록을 볼 수 있어요.',
  };
  return <PlaygroundView v={v} />;
}
