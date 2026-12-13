/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RouletteAdminView from '../views/RouletteAdminView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { api, errMsg } from '../lib/api';
import { kst, md, hm } from '../lib/fmt';
import { shrinkImage } from '../lib/image';
import { statusColors } from '../lib/play';
import { SKILL_COLORS, SKILL_KEYS, SKILL_NAMES, type SkillKey } from '../lib/race';
import { PageMessage, Shell, toast } from '../components/ui';

const WD = ['일', '월', '화', '수', '목', '금', '토'];
const PRESETS: [number, number][] = [[20, 0], [20, 30], [21, 0], [21, 30], [22, 0]];
const CLOSES: [number, string][] = [[5, '추첨 5분 전'], [10, '추첨 10분 전'], [30, '추첨 30분 전'], [60, '추첨 1시간 전']];
const pad = (n: number) => String(n).padStart(2, '0');
const ampm = (h: number, m: number) => (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + pad(m);
const DAY = 86400000;

/** KST 날짜(달력 칸) → 그 날 0시의 UTC ms */
const kstMidnight = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) - 9 * 3600000;

type Form = {
  name: string; prize: string; desc: string; fileId: number | null; img: string | null;
  day: number; hh: number; mm: number; custom: boolean; close: number; minPeople: string;
  mode: 'first' | 'nth' | 'last'; nth: number; on: Record<SkillKey, boolean>; every: number;
};
const blankForm = (nextNo: number, day: number): Form => ({
  name: `도깨비불 룰렛 제 ${nextNo}회`, prize: '', desc: '', fileId: null, img: null,
  day, hh: 21, mm: 0, custom: false, close: 10, minPeople: '2',
  mode: 'first', nth: 10, on: { push: true, clone: true, zhonya: true, fire: true, swap: true }, every: 2.5,
});

export default function RouletteAdminPage() {
  const { me } = useAuth();
  const role = roleName(me);
  const nav = useNavigate();
  const isAdmin = !!me?.isAdmin;
  const { data, reload } = useApi<any>(isAdmin ? '/api/admin/roulette' : null);
  const [form, setForm] = useState<Form | null>(null);
  const [edit, setEdit] = useState<{ id: number; status: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [imgBusy, setImgBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // 지금(서버 시각)과 달력의 첫날(이번 주 일요일, KST)
  const offset = useRef(0);
  if (data?.serverNow) offset.current = new Date(data.serverNow).getTime() - Date.now();
  const nowMs = Date.now() + offset.current;
  const k = kst(new Date(nowMs));
  const todayMs = kstMidnight(k.y, k.m, k.d);
  const startMs = todayMs - k.wd * DAY;
  const TODAY = k.wd, LAST = TODAY + 14;
  const atMs = (day: number, h: number, m: number) => startMs + day * DAY + (h * 60 + m) * 60000;
  const tooSoon = (day: number, h: number, m: number) => atMs(day, h, m) < nowMs + 30 * 60000;

  // 처음 불러오면 빈 양식을 만든다 (오늘 21시가 지났으면 내일)
  useEffect(() => {
    if (!data || form) return;
    setForm(blankForm(data.nextNo, tooSoon(TODAY, 21, 0) ? TODAY + 1 : TODAY));
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!me) return <Shell active="관리"><PageMessage>불러오는 중…</PageMessage></Shell>;
  if (!isAdmin) return <Shell active="관리"><PageMessage>문주 · 부문주 · 관리자만 볼 수 있어요.</PageMessage></Shell>;
  if (!data || !form) return <Shell active="관리"><PageMessage>불러오는 중…</PageMessage></Shell>;

  const st = form;
  const set = (p: Partial<Form>) => setForm({ ...st, ...p });
  const lockRules = edit?.status === 'OPEN';

  const dayDate = (i: number) => kst(new Date(startMs + i * DAY + 12 * 3600000));
  const fmtDay = (i: number) => { const d = dayDate(i); return `${d.m}월 ${d.d}일 (${d.dow})`; };

  const modes = ([['first', '첫 번째 골인'], ['nth', 'N번째 골인'], ['last', '마지막 골인']] as const).map(([key, label]) => ({
    label, on: st.mode === key, pick: () => set({ mode: key }), border: st.mode === key ? '#F2B84B' : '#4A5062',
  }));
  const skills = SKILL_KEYS.map((key) => ({
    name: SKILL_NAMES[key], c: SKILL_COLORS[key], on: !!st.on[key], border: st.on[key] ? SKILL_COLORS[key] : '#4A5062',
    toggle: () => set({ on: { ...st.on, [key]: !st.on[key] } }),
  }));
  const onSkills = skills.filter((s) => s.on);

  // 달력: 3주, 오늘부터 2주 안
  const pickDay = (i: number) => {
    const next: Partial<Form> = { day: i };
    if (tooSoon(i, st.hh, st.mm)) { const ok = PRESETS.find(([h, m]) => !tooSoon(i, h, m)); if (ok) { next.hh = ok[0]; next.mm = ok[1]; next.custom = false; } }
    set(next);
  };
  const calDays = Array.from({ length: 21 }, (_, i) => {
    const d = dayDate(i);
    const off = i < TODAY || i > LAST || tooSoon(i, 23, 50), on = i === st.day;
    const fg = off ? '#3A3F4D' : on ? '#101218' : d.wd === 0 ? '#E2604E' : d.wd === 6 ? '#8FA8FF' : '#EDE6D6';
    return {
      n: d.d, tag: i === TODAY ? '오늘' : i === TODAY + 1 ? '내일' : d.d === 1 ? `${d.m}월` : '', tagC: on ? '#101218' : '#F2B84B',
      on: on ? 'true' : 'false', off, aria: fmtDay(i) + (off ? ' (고를 수 없음)' : ''), pick: () => { if (!off) pickDay(i); },
      bg: on ? '#F2B84B' : 'transparent', border: on ? '#F2B84B' : off ? 'transparent' : '#2A2E3A', fg, cursor: off ? 'default' : 'pointer',
    };
  });
  const customOn = st.custom || !PRESETS.some(([h, m]) => h === st.hh && m === st.mm);
  const timeChips = PRESETS.map(([h, m]) => {
    const on = !customOn && st.hh === h && st.mm === m, off = tooSoon(st.day, h, m);
    return {
      label: `${pad(h)}:${pad(m)}`, on: on ? 'true' : 'false', off, pick: () => { if (!off) set({ hh: h, mm: m, custom: false }); },
      bg: on ? '#F2B84B' : 'transparent', border: on ? '#F2B84B' : '#4A5062', fg: off ? '#3A3F4D' : on ? '#101218' : '#EDE6D6', cursor: off ? 'default' : 'pointer',
    };
  });
  timeChips.push({
    label: '직접 입력', on: customOn ? 'true' : 'false', off: false, pick: () => set({ custom: true }),
    bg: customOn ? '#F2B84B' : 'transparent', border: customOn ? '#F2B84B' : '#4A5062', fg: customOn ? '#101218' : '#EDE6D6', cursor: 'pointer',
  });
  const drawMs = atMs(st.day, st.hh, st.mm);
  const past = tooSoon(st.day, st.hh, st.mm);
  const leftMin = Math.round((drawMs - nowMs) / 60000);
  const leftText = Math.floor(leftMin / 1440) ? `${Math.floor(leftMin / 1440)}일 ${Math.floor((leftMin % 1440) / 60)}시간 뒤` : `${Math.floor(leftMin / 60)}시간 ${leftMin % 60}분 뒤`;
  const closeMin = st.hh * 60 + st.mm - st.close;
  const closeText = closeMin >= 0 ? ampm(Math.floor(closeMin / 60), closeMin % 60) : '전날 ' + ampm(Math.floor((closeMin + 1440) / 60), (closeMin + 1440) % 60);

  // 지난 회차와 같게: 지난 회차 + 7일
  const last = data.lastDrawAt ? new Date(data.lastDrawAt).getTime() : null;
  let same: { day: number; hh: number; mm: number } | null = null;
  if (last) {
    let t = last + 7 * DAY;
    while (t < nowMs + 30 * 60000) t += 7 * DAY;
    const kk = kst(new Date(t));
    const day = Math.round((kstMidnight(kk.y, kk.m, kk.d) - startMs) / DAY);
    if (day <= LAST) same = { day, hh: Number(kk.hh), mm: Number(kk.mm) };
  }
  const sameOn = !!same && st.day === same.day && st.hh === same.hh && st.mm === same.mm;

  const ruleN = st.mode === 'nth' ? st.nth : st.mode === 'first' ? 1 : 0;
  const testTo = `/play/roulette/race?test=1&rule=${st.mode}&n=${ruleN}&skills=${onSkills.length ? SKILL_KEYS.filter((s) => st.on[s]).join(',') : 'none'}&every=${st.every}`;

  // 상품 이미지
  const onFile = async (e: any) => {
    const f0: File | undefined = e.target.files?.[0];
    e.target.value = '';
    if (!f0 || !f0.type.startsWith('image/')) return;
    if (f0.size > 20 * 1024 * 1024) { toast('이미지는 20MB까지 올릴 수 있습니다.', true); return; }
    setImgBusy(true);
    try {
      const f = await shrinkImage(f0, 800, 600 * 1024, true).catch(() => f0);
      const fd = new FormData();
      fd.append('image', f, f0.name || '상품.png');
      const r = await api<{ id: number; url: string }>('/api/admin/roulette/prize-image', { form: fd });
      setForm((cur) => (cur ? { ...cur, fileId: r.id, img: r.url } : cur));
    } catch (er) { toast(errMsg(er), true); } finally { setImgBusy(false); }
  };

  const save = async (open: boolean) => {
    if (busy) return;
    if (!st.name.trim()) { toast('회차 이름을 적어 주세요.', true); return; }
    if (!st.prize.trim()) { toast('상품 이름을 적어 주세요.', true); return; }
    if (past) { toast('추첨 시각은 지금부터 30분 뒤부터 고를 수 있어요.', true); return; }
    const minPeople = Math.round(Number(st.minPeople));
    if (!(minPeople >= 2 && minPeople <= 100)) { toast('최소 참가 인원은 2명에서 100명 사이로 적어 주세요.', true); return; }
    const body = {
      name: st.name.trim(), prizeName: st.prize.trim(), prizeDesc: st.desc.trim() || null, prizeFileId: st.fileId,
      drawAt: new Date(drawMs).toISOString(), closeMin: st.close, minPeople,
      rule: st.mode, n: ruleN, skills: SKILL_KEYS.filter((s) => st.on[s]), every: st.every, open,
    };
    setBusy(true);
    try {
      if (edit) await api(`/api/admin/roulette/${edit.id}`, { method: 'PUT', body });
      else await api('/api/admin/roulette', { body });
      toast(edit ? '회차를 고쳤어요.' : open ? '회차를 열었어요. 놀이터에 바로 보입니다.' : '임시 저장했어요.');
      setEdit(null);
      await reload();
      setForm(null); // 새 회차 번호로 빈 양식을 다시 만든다
    } catch (er) { toast(errMsg(er), true); } finally { setBusy(false); }
  };

  const startEdit = (r: any) => {
    const t = new Date(r.drawAt).getTime();
    const kk = kst(new Date(t));
    const day = Math.round((kstMidnight(kk.y, kk.m, kk.d) - startMs) / DAY);
    const sk = Object.fromEntries(SKILL_KEYS.map((s) => [s, (r.skills ?? []).includes(s)])) as Record<SkillKey, boolean>;
    setForm({
      name: r.name, prize: r.prizeName, desc: r.prizeDesc ?? '', fileId: r.prizeImg ? Number(String(r.prizeImg).split('/').pop()) : null, img: r.prizeImg,
      day, hh: Number(kk.hh), mm: Number(kk.mm), custom: false, close: r.closeMin, minPeople: String(r.minPeople),
      mode: r.rule, nth: r.rule === 'nth' ? r.n : 10, on: sk, every: Number(r.every),
    });
    setEdit({ id: r.id, status: r.status });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const act = async (fn: () => Promise<unknown>, msg: string, ask?: string) => {
    if (ask && !window.confirm(ask)) return;
    try { await fn(); toast(msg); await reload(); } catch (er) { toast(errMsg(er), true); }
  };

  const rounds = ((data.rounds ?? []) as any[]).map((r) => {
    const label = r.status === 'CANCELLED' ? '취소 · 환불 완료' : r.statusLabel;
    const sc = statusColors(r.statusLabel);
    const actions: any[] = [];
    const btn = (label: string, color: string, fn: () => void) => actions.push({ label, act: fn, border: color, color });
    if (r.status === 'DRAFT') {
      btn('고치기', '#EDE6D6', () => startEdit(r));
      btn('지우기', '#E2604E', () => act(() => api(`/api/admin/roulette/${r.id}`, { method: 'DELETE' }), '임시 저장 회차를 지웠어요.', `${r.name} 임시 저장 회차를 지울까요?`));
    }
    if (r.status === 'OPEN' && r.open) btn('고치기', '#EDE6D6', () => startEdit(r));
    if (r.status === 'OPEN') {
      btn('회차 취소 · 환불', '#E2604E', () => act(() => api(`/api/admin/roulette/${r.id}/cancel`, { method: 'POST' }), '회차를 취소하고 포인트를 모두 돌려줬어요.',
        `${r.name}을(를) 취소할까요? 참가자 ${r.people}명에게 넣은 포인트를 모두 돌려줍니다.`));
    }
    if (r.revealed && !r.paidAt) btn('지급 완료로 표시', '#F2B84B', () => act(() => api(`/api/admin/roulette/${r.id}/paid`, { method: 'POST' }), '지급 완료로 표시했어요.'));
    if (r.status === 'CLOSED' || r.status === 'DONE') btn('레이스 보기', '#B9B3A5', () => nav(`/play/roulette/race?id=${r.id}`));
    return {
      no: `제 ${r.no}회`, prize: r.prizeName, when: `${md(r.drawAt)} ${hm(r.drawAt)}`, people: r.people, orbs: r.orbs,
      status: label, sfg: sc.fg, sbg: sc.bg,
      winner: r.revealed ? (r.winnerName ?? '—') : '—',
      pay: r.revealed ? (r.paidAt ? '지급 완료' : '지급 대기') : '—', payColor: r.revealed ? (r.paidAt ? '#4FC1A6' : '#F2B84B') : '#8F8A7E',
      actions,
    };
  });

  const v = {
    role,
    formTitle: edit ? (lockRules ? '접수 중 회차 고치기' : '임시 저장 회차 고치기') : '새 룰렛 회차',
    editing: !!edit, cancelEdit: () => { setEdit(null); setForm(null); },
    editNote: lockRules ? '접수 중인 회차는 상품과 추첨 시각 · 접수 마감만 고칠 수 있어요.' : '',
    lockRules,
    name: st.name, onName: (e: any) => set({ name: e.target.value }),
    prize: st.prize, onPrize: (e: any) => set({ prize: e.target.value }),
    desc: st.desc, onDesc: (e: any) => set({ desc: e.target.value }),
    prizeImg: st.img, imgBusy, fileRef, onFile, pickImage: () => fileRef.current?.click(), clearImage: () => set({ fileId: null, img: null }),
    calTitle: (() => { const a = dayDate(0), b = dayDate(20); return a.m === b.m ? `${a.y}년 ${a.m}월` : `${a.y}년 ${a.m}월 – ${b.m}월`; })(),
    weekHeads: WD.map((d, i) => ({ d, c: i === 0 ? '#E2604E' : i === 6 ? '#8FA8FF' : '#8F8A7E' })),
    calDays, timeChips, customOn,
    hourOpts: Array.from({ length: 24 }, (_, h) => ({ v: h, label: pad(h) })), hh: st.hh,
    minOpts: [0, 10, 20, 30, 40, 50].map((m) => ({ v: m, label: pad(m) })), mm: st.mm,
    closeOpts: CLOSES.map(([x, label]) => ({ v: x, label })), close: st.close,
    setHour: (e: any) => set({ hh: Number(e.target.value), custom: true }), setMin: (e: any) => set({ mm: Number(e.target.value), custom: true }),
    setClose: (e: any) => set({ close: Number(e.target.value) }),
    sameText: same ? `일주일 뒤 ${fmtDay(same.day)} ${pad(same.hh)}:${pad(same.mm)}` : '지난 회차 없음',
    whenSame: () => { if (same) set({ day: same.day, hh: same.hh, mm: same.mm, custom: false }); },
    sameBg: sameOn ? '#2A2418' : 'transparent', sameBorder: sameOn ? '#F2B84B' : '#4A5062', sameFg: sameOn ? '#F2B84B' : same ? '#EDE6D6' : '#8F8A7E',
    whenText: `${fmtDay(st.day)} ${ampm(st.hh, st.mm)}`,
    whenSub: past ? '지금부터 30분 안이거나 지난 시각이라 고를 수 없어요. 다른 시각을 골라 주세요.' : `지금부터 ${leftText} · 접수 마감 ${closeText}`,
    whenColor: past ? '#E2604E' : '#F2B84B', whenBg: past ? '#2A1A18' : '#1F1C16', whenBorder: past ? '#5A2A26' : '#4A3E22',
    whenShort: `${fmtDay(st.day)} ${pad(st.hh)}:${pad(st.mm)}`,
    minPeople: st.minPeople, onMin: (e: any) => set({ minPeople: e.target.value }),
    modes, isNth: st.mode === 'nth', nth: st.nth, onNth: (e: any) => set({ nth: Math.max(2, Math.round(Number(e.target.value) || 2)) }),
    skills, onSkills, noSkills: onSkills.length === 0,
    every: st.every, onEvery: (e: any) => set({ every: Number(e.target.value) }),
    modeText: st.mode === 'first' ? '가장 먼저 골인한 구슬' : st.mode === 'nth' ? `${st.nth}번째로 골인한 구슬` : '맨 마지막으로 골인한 구슬',
    everyText: onSkills.length ? `출발 2초 뒤부터 ${st.every}초마다 무작위 구슬 하나` : '스킬 없이 진행',
    busy, saveOpen: () => save(true), saveDraft: () => save(false),
    openLabel: busy ? '저장 중…' : lockRules ? '고친 내용 저장' : '회차 열기',
    canDraft: !lockRules,
    testTo,
    rounds, noRounds: rounds.length === 0,
  };
  return <RouletteAdminView v={v} />;
}
