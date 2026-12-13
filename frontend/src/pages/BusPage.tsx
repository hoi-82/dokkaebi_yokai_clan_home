/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import BusView from '../views/BusView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { shrinkProof } from '../lib/image';
import { api, errMsg } from '../lib/api';
import { DOWS, hm, kst, md, mdDow, pt } from '../lib/fmt';
import { toast } from '../components/ui';

const STATUS: Record<string, [string, string]> = {
  OPEN: ['모집 중', '#4FC1A6'], FULL: ['만석', '#E2604E'], AWAITING: ['인증 대기', '#F2B84B'], DONE: ['완료', '#B9B3A5'],
};
const p2 = (n: number) => String(n).padStart(2, '0');

export default function BusPage() {
  const { me, refresh } = useAuth();
  const role = roleName(me);
  const loggedIn = me?.status === 'ACTIVE';
  const canBus = !!me?.canBus;
  const { data: buses, reload } = useApi<any[]>('/api/buses');
  const { data: pts, reload: reloadPts } = useApi(loggedIn ? '/api/me/points' : null);
  const { data: raidNames } = useApi<string[]>('/api/buses/raids');
  const { data: driverOpts } = useApi<any[]>(canBus ? '/api/buses/driver-options' : null);

  const today = kst(new Date());
  const [modal, setModal] = useState<'create' | 'apply' | 'complete' | null>(null);
  const [busId, setBusId] = useState<number | null>(null);
  const [file, setFile] = useState<{ file: File; url: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  // 개설 양식
  const [cal, setCal] = useState({ y: today.y, m: today.m - 1 });
  const [calOpen, setCalOpen] = useState(false);
  const [pick, setPick] = useState<[number, number, number]>([today.y, today.m - 1, today.d]);
  const [hour, setHour] = useState('21');
  const [min, setMin] = useState('00');
  const [drivers, setDrivers] = useState<string[]>(['', '', '']);
  const [raid, setRaid] = useState('');
  const [seats, setSeats] = useState('4');
  const [memo, setMemo] = useState('');
  const fileUrl = useRef<string | null>(null);
  useEffect(() => () => { if (fileUrl.current) URL.revokeObjectURL(fileUrl.current); }, []);

  const pickFile = async (f0?: File) => {
    setDragging(false);
    if (!f0 || !f0.type.startsWith('image/')) return;
    if (f0.size > 20 * 1024 * 1024) { toast('이미지는 20MB까지 올릴 수 있습니다.', true); return; }
    const f = await shrinkProof(f0).catch(() => f0);
    if (fileUrl.current) URL.revokeObjectURL(fileUrl.current);
    const url = URL.createObjectURL(f); fileUrl.current = url;
    setFile({ file: f, url });
  };
  const open = (m: typeof modal, id: number | null) => { setModal(m); setBusId(id); setFile(null); setDragging(false); setCalOpen(false); };
  const close = () => { setModal(null); setFile(null); };
  const after = async (msg: string) => { toast(msg); close(); await Promise.all([reload(), reloadPts(), refresh()]); };
  const run = async (fn: () => Promise<unknown>, msg: string) => {
    if (busy) return;
    setBusy(true);
    try { await fn(); await after(msg); } catch (e) { toast(errMsg(e), true); } finally { setBusy(false); }
  };

  const myPoints = loggedIn ? Number(pts?.points ?? me?.points ?? 0) : 0;
  const rows = (buses ?? []).map((b) => {
    const [status0, color0] = STATUS[b.status] ?? ['', '#B9B3A5'];
    let status = status0, statusColor = color0, btnLabel = '탑승 신청 · 10P', can = loggedIn && myPoints >= 10 && !b.amDriver, solid = false;
    let act = () => open('apply', b.id);
    if (b.status === 'DONE') { btnLabel = `기사 ${b.drivers.length}명 +1P 지급됨`; can = false; }
    else if (b.status === 'AWAITING') { btnLabel = b.canComplete ? '보상 인증 · 완료' : '정산 대기'; can = b.canComplete; solid = b.canComplete; act = () => open('complete', b.id); }
    else if (b.mine) {
      btnLabel = '탑승 취소 · +10P'; can = true; solid = true;
      act = () => { if (confirm('탑승을 취소하고 10P를 돌려받을까요?')) run(() => api(`/api/buses/${b.id}/ride`, { method: 'DELETE' }), '탑승을 취소했습니다. 10P를 돌려드렸어요.'); };
    }
    else if (b.status === 'FULL') { btnLabel = '만석'; can = false; }
    else if (!loggedIn) { btnLabel = me?.loggedIn ? '문파원만 탑승' : '로그인 필요'; can = false; }
    else if (b.amDriver) { btnLabel = '내가 기사'; can = false; }
    else if (myPoints < 10) { btnLabel = '포인트 부족'; can = false; }
    return {
      ...b, day: mdDow(b.departAt), time: hm(b.departAt), driver: b.drivers.map((d: any) => d.name).join(', '), seatText: `${b.taken} / ${b.seats}`,
      riderText: b.riders.map((r: any) => r.name).join(', '), status, statusColor, btnLabel, disabled: !can, act,
      btnBg: solid ? '#F2B84B' : 'transparent', btnFg: solid ? '#101218' : can ? '#F2B84B' : '#5A5E6B', btnBorder: can ? '#F2B84B' : '#2A2E3A',
      cancel: () => { if (confirm('이 버스를 취소할까요? 탑승객에게 10P가 돌아갑니다.')) run(() => api(`/api/buses/${b.id}`, { method: 'DELETE' }), '버스를 취소했습니다.'); },
    };
  });
  const cur = rows.find((b) => b.id === busId) ?? { time: '', day: '', raid: '', driver: '', seatText: '', riders: [] };

  const TYPE: Record<string, string> = { BUS_RIDE: '버스 탑승', BUS_REFUND: '탑승 취소 환불', BUS_DRIVE: '버스 운행 완료', WEEKLY: '주간 적립', MANUAL: '운영진 지급' };
  const log = (pts?.log ?? []).map((l: any) => ({
    date: md(l.at), text: l.type === 'MANUAL' ? `${l.amount > 0 ? '운영진 지급' : '운영진 차감'} · ${l.reason}` : l.reason || TYPE[l.type],
    delta: (l.amount > 0 ? '+' : '−') + pt(Math.abs(l.amount)) + 'P', color: l.amount > 0 ? '#4FC1A6' : '#E2604E',
  }));

  // ── 달력 ──
  const key = (y: number, m: number, d: number) => y * 10000 + m * 100 + d;
  const todayKey = key(today.y, today.m - 1, today.d);
  const first = new Date(Date.UTC(cal.y, cal.m, 1)).getUTCDay(), dim = new Date(Date.UTC(cal.y, cal.m + 1, 0)).getUTCDate();
  const calDays: any[] = [];
  for (let k = 0; k < first; k++) calDays.push({ d: '', vis: 'hidden', off: true, on: 'false', label: '', ring: 'transparent', bg: 'transparent', fg: 'transparent', weight: 400, cursor: 'default', pick: () => {} });
  for (let d = 1; d <= dim; d++) {
    const kk = key(cal.y, cal.m, d), past = kk < todayKey, on = kk === key(...pick), isToday = kk === todayKey, dow = (first + d - 1) % 7;
    calDays.push({ d, vis: 'visible', off: past, on: on ? 'true' : 'false', label: `${cal.m + 1}월 ${d}일 ${DOWS[dow]}요일${past ? ', 지난 날짜' : ''}`,
      ring: on ? '#F2B84B' : isToday ? '#8F8A7E' : 'transparent', bg: on ? '#F2B84B' : 'transparent', fg: on ? '#101218' : past ? '#4A5062' : dow === 0 ? '#E2604E' : '#EDE6D6',
      weight: on || isToday ? 700 : 400, cursor: past ? 'default' : 'pointer', pick: () => { if (!past) { setPick([cal.y, cal.m, d]); setCalOpen(false); } } });
  }
  const atMin = cal.y * 12 + cal.m <= today.y * 12 + today.m - 1;
  const shift = (n: number) => { const t = cal.y * 12 + cal.m + n; setCal({ y: Math.floor(t / 12), m: t % 12 }); };
  const dateText = `${pick[0]}. ${pick[1] + 1}. ${pick[2]}. (${DOWS[new Date(Date.UTC(pick[0], pick[1], pick[2])).getUTCDay()]})`;
  const myId = me?.id ? String(me.id) : '';
  const dSel = [drivers[0] || myId, drivers[1], drivers[2]];
  const DRV: [string, string][] = (driverOpts ?? []).map((o) => [String(o.id), o.id === me?.id ? `${o.name} (나)` : `${o.name} · ${o.roleLabel}`]);
  const driverSlots = [0, 1, 2].map((i) => ({
    label: `기사 ${i + 1}${i ? ' (선택)' : ''}`,
    opts: [...(i ? [{ value: '', label: '선택 안 함', selected: !dSel[i], disabled: false }] : []),
      ...DRV.map(([id, label]) => ({ value: id, label, selected: dSel[i] === id, disabled: dSel.some((x, j) => j !== i && x === id) }))],
    set: (e: any) => { const next = [...dSel]; next[i] = e.target.value; setDrivers(next); },
  }));

  const submitCreate = () => {
    if (!raid.trim()) { toast('레이드 이름을 입력해 주세요.', true); return; }
    const departAt = new Date(`${pick[0]}-${p2(pick[1] + 1)}-${p2(pick[2])}T${hour}:${min}:00+09:00`).toISOString();
    const driverIds = [...new Set(dSel.filter(Boolean).map(Number))];
    run(() => api('/api/buses', { body: { raid: raid.trim(), departAt, seats: Number(seats) || 4, memo, driverIds } }), '버스를 개설했습니다.').then(() => { setRaid(''); setMemo(''); });
  };
  const upload = (path: string, msg: string) => {
    if (!file) return;
    const f = new FormData(); f.append('file', file.file);
    run(() => api(path, { form: f }), msg);
  };

  const v = {
    role, canBus, buses: rows, cur, log, myPoints: pt(myPoints), myRides: Math.floor(myPoints / 10), myName: me?.nickname || me?.discordName || '손님',
    mCreate: modal === 'create' && canBus, mApply: modal === 'apply', mComplete: modal === 'complete',
    openCreate: () => { setDrivers([myId, '', '']); open('create', null); }, closeModal: close,
    noFile: !file || busy, hasFile: !!file, fileUrl: file?.url ?? '', fileName: file?.file.name ?? '',
    dzBorder: dragging ? '#F2B84B' : '#4A5062', dzBg: dragging ? '#2A2620' : '#101218',
    dragOver: (e: any) => { e.preventDefault(); if (!dragging) setDragging(true); }, dragLeave: () => setDragging(false),
    drop: (e: any) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); }, pickFile: (e: any) => pickFile(e.target.files[0]),
    submitBg: file ? '#F2B84B' : '#2A2E3A', submitFg: file ? '#101218' : '#5A5E6B',
    submitApply: () => upload(`/api/buses/${busId}/ride`, '탑승 신청했습니다. 10P를 썼어요.'),
    submitComplete: () => upload(`/api/buses/${busId}/complete`, '운행 완료 처리했습니다. 기사에게 포인트를 지급했어요.'),
    calTitle: `${cal.y}년 ${cal.m + 1}월`, calWeek: DOWS.map((d, i) => ({ d, fg: i === 0 ? '#E2604E' : '#8F8A7E' })), calDays,
    calPrev: () => !atMin && shift(-1), calNext: () => shift(1), calPrevOff: atMin, calPrevFg: atMin ? '#4A5062' : '#EDE6D6',
    hourOpts: Array.from({ length: 24 }, (_, h) => ({ value: p2(h), label: p2(h) + '시', selected: p2(h) === hour })),
    minOpts: ['00', '10', '20', '30', '40', '50'].map((m) => ({ value: m, label: m + '분', selected: m === min })),
    setHour: (e: any) => setHour(e.target.value), setMin: (e: any) => setMin(e.target.value), dateText, calOpen, calOpenAttr: calOpen ? 'true' : 'false',
    calBorder: calOpen ? '#F2B84B' : '#4A5062', calToggle: () => setCalOpen(!calOpen), driverSlots,
    raid, setRaid: (e: any) => setRaid(e.target.value), raidNames: raidNames ?? [], seats, setSeats: (e: any) => setSeats(e.target.value), memo, setMemo: (e: any) => setMemo(e.target.value),
    submitCreate,
  };
  return <BusView v={v} />;
}
