/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import RouletteView from '../views/RouletteView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { api, errMsg } from '../lib/api';
import { hm } from '../lib/fmt';
import { clock, longWhen, ownerColor, SKILL_DESC, splitTitle, statusColors, useServerClock } from '../lib/play';
import { SKILL_COLORS, SKILL_KEYS, SKILL_NAMES, type SkillKey } from '../lib/race';
import { PageMessage, Shell, toast } from '../components/ui';

const pct = (n: number, t: number) => (t ? (n * 100) / t : 0).toFixed(1);

export default function RoulettePage() {
  const { me, refresh } = useAuth();
  const role = roleName(me);
  const [sp] = useSearchParams();
  const id = sp.get('id');
  const { data, error, reload } = useApi<any>(id ? `/api/roulette/${id}` : '/api/roulette/current');
  const now = useServerClock(data?.serverNow);
  const [spendRaw, setSpend] = useState(10);
  const [busy, setBusy] = useState(false);

  const closeAt = data?.closeAt ? new Date(data.closeAt).getTime() : 0;
  const drawAt = data?.drawAt ? new Date(data.drawAt).getTime() : 0;
  // 마감 · 추첨 때 상태가 바뀌니 다시 불러온다
  useEffect(() => {
    if (!data || data.none) return;
    const targets = [closeAt + 2000, drawAt + 2000].map((x) => x - now()).filter((x) => x > 0);
    if (!targets.length) return;
    const t = setTimeout(reload, Math.min(...targets));
    return () => clearTimeout(t);
  }, [data, closeAt, drawAt, reload]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <Shell active="놀이터"><PageMessage>{error}</PageMessage></Shell>;
  if (!data) return <Shell active="놀이터"><PageMessage>불러오는 중…</PageMessage></Shell>;
  if (data.none) {
    return (
      <Shell active="놀이터">
        <PageMessage>
          지금 열린 룰렛 회차가 없어요. <Link to="/play" style={{ color: '#F2B84B' }}>놀이터로</Link>
        </PageMessage>
      </Shell>
    );
  }

  const t = now();
  const active = me?.status === 'ACTIVE';
  const open = data.status === 'OPEN' && t < closeAt;
  const raw = data.points == null ? 0 : Number(data.points);
  const myPoints = Math.floor(raw + 1e-9);
  const spend = Math.max(myPoints ? 1 : 0, Math.min(spendRaw, myPoints));
  const set = (x: unknown) => setSpend(Math.max(1, Math.min(myPoints || 1, Math.round(Number(x) || 1))));
  const entered = Number(data.myOrbs ?? 0);
  const canEnter = active && open;

  const list = ((data.entrants ?? []) as any[]).map((e) => {
    const [c, d] = ownerColor(e.idx, !!e.me);
    return { name: e.name, orbs: e.orbs, c, d, me: !!e.me };
  });
  list.sort((a, b) => b.orbs - a.orbs);
  const total = Number(data.total ?? 0);
  const entrants = list.map((e) => ({ ...e, share: pct(e.orbs, total), chance: pct(e.orbs, total), rowBg: e.me ? '#2A2418' : 'transparent' }));
  const afterOrbs = entered + spend;

  const presets = ([['10P', Math.min(10, myPoints)], ['절반', Math.max(1, Math.floor(myPoints / 2))], [`전부 ${myPoints}P`, myPoints]] as [string, number][]).map(([label, x]) => {
    const on = x === spend;
    return { label, pick: () => set(x), bg: on ? '#F2B84B' : 'transparent', fg: on ? '#101218' : '#EDE6D6', border: on ? '#F2B84B' : '#4A5062' };
  });
  const shown = Math.min(spend, 60);

  const confirm = async () => {
    if (busy || spend < 1) return;
    setBusy(true);
    try {
      await api(`/api/roulette/${data.id}/entries`, { method: 'POST', body: { orbs: spend } });
      toast(`구슬 ${spend}개를 넣었어요.`);
      await Promise.all([reload(), refresh()]);
    } catch (e) { toast(errMsg(e), true); await reload(); } finally { setBusy(false); }
  };

  const skillKeys = ((data.skills ?? []) as string[]).filter((k): k is SkillKey => (SKILL_KEYS as readonly string[]).includes(k));
  const skills = skillKeys.map((k) => ({
    name: SKILL_NAMES[k], desc: SKILL_DESC[k], c: SKILL_COLORS[k], border: '#4A5062',
    isPush: k === 'push', isClone: k === 'clone', isFreeze: k === 'zhonya', isFire: k === 'fire', isSwap: k === 'swap',
  }));
  const every = Number(data.every ?? 2.5);

  // 접수가 끝났거나 참가할 수 없을 때 보여 줄 안내
  const raceTo = `/play/roulette/race?id=${data.id}`;
  let lockedOn = false, lockedText = '', lockLink: string | null = null, lockLabel = '';
  if (data.status === 'CANCELLED') { lockedOn = true; lockedText = `이 회차는 취소됐어요${data.cancelReason ? ` (${data.cancelReason})` : ''}. 넣은 포인트는 모두 돌려드렸어요.`; }
  else if (data.status === 'DONE' || data.result) { lockedOn = true; lockedText = `추첨이 끝났어요. 당첨 ${data.result?.winnerName ?? ''}`; lockLink = raceTo; lockLabel = '결과 다시 보기'; }
  else if (!open && data.status !== 'DRAFT') { lockedOn = true; lockedText = t < drawAt ? `접수가 끝났어요. ${hm(data.drawAt)}에 다 함께 레이스를 봐요.` : '레이스가 진행 중이에요.'; lockLink = raceTo; lockLabel = '레이스 보러 가기'; }
  else if (!me?.loggedIn) { lockedOn = true; lockedText = '로그인하면 구슬을 넣을 수 있어요.'; lockLink = '/login'; lockLabel = '로그인'; }
  else if (!active) { lockedOn = true; lockedText = '문파원으로 승인되면 참가할 수 있어요.'; }
  else if (data.status === 'DRAFT') { lockedOn = true; lockedText = '아직 열리지 않은 임시 저장 회차예요.'; }

  let countdown = '';
  if (data.status === 'OPEN' && t < closeAt) countdown = clock((closeAt - t) / 1000);
  else if (data.status === 'DONE' || data.status === 'CANCELLED' || data.result) countdown = data.status === 'CANCELLED' ? '취소' : '종료';
  else if (t < drawAt) countdown = clock((drawAt - t) / 1000);
  else countdown = '레이스 중';
  const drawText = data.status === 'OPEN' && t < closeAt ? `${hm(data.closeAt)} 접수 마감까지` : `${longWhen(data.drawAt)} 추첨`;

  const [titleMain, titleNo] = splitTitle(data.name);
  const sc = statusColors(data.statusLabel);
  const v = {
    role,
    statusLabel: data.statusLabel, statusBg: sc.bg,
    closeText: `접수 마감 ${hm(data.closeAt)}`,
    titleMain, titleNo,
    drawText, countdown,
    ruleChip: data.ruleText,
    prizeImg: data.prizeImg, prizeName: data.prizeName, prizeDesc: data.prizeDesc,
    myPointsLabel: data.points == null ? '—' : raw.toFixed(2), myPoints,
    hasEntered: entered > 0, entered, enteredTail: open ? '를 넣었어요. 마감 전까지 더 넣을 수 있습니다.' : '를 넣었어요.',
    canSpend: canEnter && myPoints > 0, noPoints: canEnter && myPoints === 0,
    spend, onSpend: (e: any) => set(e.target.value), inc: () => set(spend + 1), dec: () => set(spend - 1), presets,
    dots: Array.from({ length: shown }, (_, i) => ({ i })), dotsMore: spend > shown, dotsMoreN: spend - shown,
    afterOrbs, afterChance: pct(afterOrbs, total + spend), remain: Math.max(0, raw - spend).toFixed(2),
    confirm, busy, ctaLabel: busy ? '넣는 중…' : entered ? `구슬 ${spend}개 더 넣기` : `구슬 ${spend}개 넣기`,
    lockedOn, lockedText, raceTo: lockLink, raceLabel: lockLabel,
    entrants, entrantCount: list.length, totalOrbs: total,
    skills,
    skillIntro: skills.length
      ? `출발 2초 뒤부터 ${every}초마다 아직 달리는 구슬 하나가 무작위로 스킬을 씁니다.`
      : '이번 회차는 스킬 없이 굴립니다.',
    previewTo: raceTo,
    previewLabel: data.result ? '레이스 다시 보기 →' : '레이스 화면 보기 →',
  };
  return <RouletteView v={v} />;
}
