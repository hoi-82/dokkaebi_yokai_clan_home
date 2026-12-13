/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import BusView from '../views/BusView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { CLIP_BLOCKED, CLIP_EMPTY, pastedImages, readClipboardImages, shrinkProof } from '../lib/image';
import { api, errMsg } from '../lib/api';
import { fmt, hm, kst, md, mdDow, pt } from '../lib/fmt';
import { toast } from '../components/ui';

const CUSTOM = '직접 입력';
const LEFTS: [string, string][] = [['7회', '7'], ['8회', '8'], ['9회', '9'], ['10회 이상', '10'], ['기타 (예외)', 'etc']];
type Modal = 'apply' | 'depart' | 'settle' | 'cancel' | 'proof' | null;

export default function BusPage() {
  const { me, refresh } = useAuth();
  const role = roleName(me);
  const loggedIn = me?.status === 'ACTIVE';
  const canBus = !!me?.canBus;
  const { data: board, reload } = useApi<any>('/api/buses');
  const { data: pts, reload: reloadPts } = useApi(loggedIn ? '/api/me/points' : null);
  const { data: raidNames, reload: reloadRaids } = useApi<string[]>('/api/buses/raids');
  const { data: driverOpts } = useApi<any[]>(canBus ? '/api/buses/driver-options' : null);

  const [modal, setModal] = useState<Modal>(null);
  const [sel, setSel] = useState<number[]>([]);
  const [raidTab, setRaidTab] = useState('전체');
  const [runId, setRunId] = useState<number | null>(null);
  const [proofId, setProofId] = useState<number | null>(null);
  const [absent, setAbsent] = useState<Record<number, boolean>>({});
  const [drivers, setDrivers] = useState<string[]>(['', '', '']);
  const [memo, setMemo] = useState('');
  const [applyRaid, setApplyRaid] = useState('');
  const [raidText, setRaidText] = useState('');
  const [applyLeft, setApplyLeft] = useState('7');
  const [applyReason, setApplyReason] = useState('');
  const [applyWhen, setApplyWhen] = useState('');
  const [file, setFile] = useState<{ file: File; url: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [clipMsg, setClipMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const fileUrl = useRef<string | null>(null);
  useEffect(() => () => { if (fileUrl.current) URL.revokeObjectURL(fileUrl.current); }, []);

  const pickFile = async (f0?: File) => {
    setDragging(false);
    if (!f0 || !f0.type.startsWith('image/')) return;
    if (f0.size > 20 * 1024 * 1024) { toast('이미지는 20MB까지 올릴 수 있습니다.', true); return; }
    const f = await shrinkProof(f0).catch(() => f0);
    if (fileUrl.current) URL.revokeObjectURL(fileUrl.current);
    const url = URL.createObjectURL(f); fileUrl.current = url;
    setFile({ file: f, url }); setClipMsg('');
  };

  // 신청 · 정산 창이 열려 있을 때 Ctrl+V 로 이미지 붙여넣기
  const modalRef = useRef<Modal>(null);
  modalRef.current = modal;
  const pickRef = useRef(pickFile);
  pickRef.current = pickFile;
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (modalRef.current !== 'apply' && modalRef.current !== 'settle') return;
      const fs = pastedImages(e);
      if (!fs.length) return;
      e.preventDefault(); pickRef.current(fs[0]);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, []);

  const open = (m: Modal) => { setModal(m); setFile(null); setDragging(false); setClipMsg(''); setAbsent({}); };
  const close = () => { setModal(null); setFile(null); setClipMsg(''); };
  const run = async (fn: () => Promise<unknown>, msg: string, after?: () => void) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn(); toast(msg); close(); after?.();
      await Promise.all([reload(), reloadPts(), refresh(), reloadRaids()]);
    } catch (e) { toast(errMsg(e), true); await reload(); } finally { setBusy(false); }
  };

  const PARTY: number = board?.party ?? 4, SEATS: number = board?.seats ?? 3;
  const queueAll: any[] = board?.queue ?? [];
  const runsAll: any[] = board?.runs ?? [];
  const doneAll: any[] = board?.done ?? [];
  const mine = board?.mine ?? {};
  const mineQ = mine.request ?? null;
  const myRunObj = mine.riding ?? null;
  const myPointsN = loggedIn ? Number(pts?.points ?? me?.points ?? 0) : 0;
  const todayK = kst(new Date());
  const atText = (iso: string) => { const k = kst(iso); return k.y === todayK.y && k.m === todayK.m && k.d === todayK.d ? hm(iso) : `${md(iso)} ${hm(iso)}`; };
  const names = (ds: any[]) => ds.map((d) => d.name).join(', ');

  // 목록에서 사라진 신청은 선택에서도 뺀다
  const liveSel = sel.filter((id) => queueAll.some((q) => q.id === id));
  const selItems = queueAll.filter((q) => liveSel.includes(q.id));
  const selRaid = selItems.length ? selItems[0].raid : null;
  const full = selItems.length >= SEATS;

  const raidsInQueue = [...new Set(queueAll.map((q) => q.raid as string))];
  const tab = raidTab === '전체' || raidsInQueue.includes(raidTab) ? raidTab : '전체';
  const raidTabs = ['전체', ...raidsInQueue].map((label) => {
    const on = label === tab;
    return { label, n: label === '전체' ? queueAll.length : queueAll.filter((q) => q.raid === label).length, on: on ? 'true' : 'false', pick: () => setRaidTab(label),
      bg: on ? '#EDE6D6' : 'transparent', fg: on ? '#101218' : '#EDE6D6', border: on ? '#EDE6D6' : '#4A5062' };
  });
  const queue = queueAll.filter((q) => tab === '전체' || q.raid === tab).map((q) => {
    const on = liveSel.includes(q.id);
    const lock = !on && ((selRaid && q.raid !== selRaid) || full);
    return { ...q, power: fmt(q.power), when: q.available || '—', at: atText(q.at), isEtc: q.left == null, reason: q.reason || '',
      leftColor: q.left == null ? '#F2B84B' : '#EDE6D6', sel: on, lock, cursor: lock ? 'not-allowed' : 'pointer', bg: on ? '#2A2620' : q.mine ? '#16181F' : 'transparent',
      toggle: () => setSel(on ? liveSel.filter((x) => x !== q.id) : [...liveSel, q.id]),
      proof: () => { setProofId(q.id); open('proof'); } };
  });
  const selHint = !selItems.length ? '같은 레이드 신청만 함께 고를 수 있어요'
    : full ? `${selRaid} · 탑승 자리가 다 찼어요 · 기사 ${PARTY - selItems.length}자리`
      : `${selRaid} · 탑승 ${SEATS - selItems.length}자리 더 · 기사 ${PARTY - selItems.length}자리`;

  // ── 출발: 기사 자리 ──
  const myId = me?.id ? String(me.id) : '';
  const riderIds = new Set(selItems.map((q) => String(q.accountId)));
  const DRV: [string, string][] = (driverOpts ?? []).filter((o) => !riderIds.has(String(o.id)))
    .map((o) => [String(o.id), o.id === me?.id ? `${o.name} (나)` : `${o.name} · ${o.roleLabel}`]);
  const slotN = Math.max(1, Math.min(3, PARTY - Math.max(1, selItems.length)));
  const dSel = drivers.map((d) => (DRV.some(([id]) => id === d) ? d : ''));
  const drvCount = dSel.slice(0, slotN).filter(Boolean).length;
  const partyCells = [
    ...selItems.map((q) => ({ label: '탑승', title: q.name, bg: '#232734', border: '#4A5062', fg: '#D6D0C2', bs: 'solid' })),
    ...dSel.slice(0, slotN).map((d) => (d
      ? { label: '기사', title: DRV.find(([id]) => id === d)?.[1] ?? '', bg: '#2B2617', border: '#C9973A', fg: '#F2B84B', bs: 'solid' }
      : { label: '빈 자리', title: '기사 빈 자리', bg: 'transparent', border: '#4A5062', fg: '#5A5E6B', bs: 'dashed' })),
  ];
  const driverSlots = [0, 1, 2].slice(0, slotN).map((i) => ({
    label: `기사 ${i + 1}${i ? ' (선택)' : ''}`,
    opts: [...(i || !dSel[0] ? [{ value: '', label: i ? '선택 안 함' : '기사를 골라 주세요', selected: !dSel[i], disabled: false }] : []),
      ...DRV.map(([id, label]) => ({ value: id, label, selected: dSel[i] === id, disabled: dSel.some((x, j) => j !== i && j < slotN && x === id) }))],
    set: (e: any) => { const next = [...dSel]; next[i] = e.target.value; setDrivers(next); },
  }));
  const openDepart = () => {
    if (!selItems.length) return;
    const meOk = DRV.some(([id]) => id === myId);
    setDrivers([meOk ? myId : '', '', '']); setMemo(''); open('depart');
  };
  const submitDepart = () => {
    const driverIds = [...new Set(dSel.slice(0, slotN).filter(Boolean).map(Number))];
    if (!driverIds.length) { toast('기사를 한 명 이상 골라 주세요.', true); return; }
    run(() => api('/api/buses', { body: { requestIds: selItems.map((q) => q.id), driverIds, memo } }),
      `${selItems.length}명을 태우고 출발했어요.`, () => setSel([]));
  };

  // ── 신청 ──
  const raidList = raidNames ?? [];
  const raidSel = applyRaid && (applyRaid === CUSTOM || raidList.includes(applyRaid)) ? applyRaid : (raidList[0] ?? CUSTOM);
  const raidCustom = raidSel === CUSTOM;
  const raidValue = raidCustom ? raidText.trim() : raidSel;
  const leftEtc = applyLeft === 'etc';
  const applyBlocked = busy || !file || !raidValue || (leftEtc && !applyReason.trim());
  const openApply = () => {
    if (myPointsN < 10) { toast('포인트가 부족해요. 탑승은 10P가 필요합니다.', true); return; }
    setApplyLeft('7'); setApplyReason(''); setApplyWhen(''); open('apply');
  };
  const submitApply = () => {
    if (applyBlocked || !file) return;
    const f = new FormData();
    f.append('raid', raidValue); f.append('left', applyLeft); f.append('file', file.file);
    if (leftEtc) f.append('reason', applyReason.trim());
    if (applyWhen.trim()) f.append('available', applyWhen.trim());
    run(() => api('/api/buses/requests', { form: f }), '신청 목록에 올렸어요. 기사가 뽑으면 출발해요.');
  };

  // ── 정산 · 출발 취소 ──
  const runObj = runsAll.find((r) => r.id === runId) ?? null;
  const runRiders: any[] = runObj?.riders ?? [];
  const rodeN = runRiders.filter((p) => !absent[p.id]).length;
  const submitSettle = () => {
    if (!file || !runObj || busy) return;
    const f = new FormData(); f.append('file', file.file);
    runRiders.filter((p) => absent[p.id]).forEach((p) => f.append('absent', String(p.id)));
    run(() => api(`/api/buses/${runObj.id}/settle`, { form: f }), '정산했어요.');
  };
  const submitCancel = () => {
    if (!runObj) return;
    run(() => api(`/api/buses/${runObj.id}`, { method: 'DELETE' }), '출발을 취소했어요. 탑승객은 신청 목록으로 돌아갔어요.');
  };

  const TYPE: Record<string, string> = { BUS_RIDE: '버스 탑승 정산', BUS_REFUND: '버스 환불', BUS_DRIVE: '버스 운행 정산 · 기사', WEEKLY: '주간 포인트 확정', MANUAL: '운영진 지급' };
  const log = (pts?.log ?? []).map((l: any) => ({
    date: md(l.at), text: l.type === 'MANUAL' ? `${l.amount > 0 ? '운영진 지급' : '운영진 차감'} · ${l.reason}` : l.reason || TYPE[l.type],
    delta: (l.amount > 0 ? '+' : '−') + pt(Math.abs(l.amount)) + 'P', color: l.amount > 0 ? '#4FC1A6' : '#E2604E',
  }));

  const pfq = queueAll.find((q) => q.id === proofId);
  const f = file;
  const applyOk = myPointsN >= 10;
  const v = {
    role, canBus, loggedIn, seats: SEATS, party: PARTY, myPoints: pt(myPointsN), log, busy,
    myName: me?.nickname || me?.discordName || '손님',
    steps: [['1', '탑승 신청', '문파원'], ['2', '인원 뽑기', '기사'], ['3', '출발', '기사'], ['4', '정산', '기사 · 보상 화면']].map(([n, t, who]) => ({ n, t, who })),
    raidTabs, queue, queueCount: queueAll.length, queueEmpty: board != null && !queue.length,
    canApply: loggedIn && !mineQ && !myRunObj, openApply,
    selCount: selItems.length, selHint, selColor: selItems.length ? '#F2B84B' : '#8F8A7E', selRing: selItems.length ? '#8A7340' : '#2A2E3A',
    departOff: !selItems.length, departBg: selItems.length ? '#F2B84B' : '#2A2E3A', departFg: selItems.length ? '#101218' : '#5A5E6B', departCursor: selItems.length ? 'pointer' : 'not-allowed',
    clearSel: () => setSel([]), openDepart,
    runs: runsAll.map((r) => ({ ...r, day: mdDow(r.departAt), time: hm(r.departAt), driver: names(r.drivers), riders: r.riders.map((p: any) => p.name),
      canSettle: r.canSettle, cantSettle: !r.canSettle,
      settle: () => { setRunId(r.id); open('settle'); }, cancel: () => { setRunId(r.id); open('cancel'); } })),
    runCount: runsAll.length, runEmpty: board != null && !runsAll.length,
    done: doneAll.map((d) => ({ day: md(d.completedAt ?? d.departAt), time: hm(d.completedAt ?? d.departAt), raid: d.raid, driver: names(d.drivers),
      drv: d.drivers.length, rode: d.rode, noShow: d.noShow ? ` · 안 탄 ${d.noShow}명 차감 없음` : '' })),
    myWaiting: !!mineQ, myRiding: !mineQ && !!myRunObj, myNone: !mineQ && !myRunObj, myRing: mineQ ? '#2F5A4E' : '#2A2E3A',
    myApp: mineQ ? { raid: mineQ.raid, when: mineQ.available || '시간 무관' } : { raid: '', when: '' }, myOrder: mine.order ?? 0,
    myRun: myRunObj ? `${myRunObj.raid} · ${hm(myRunObj.departAt)} 출발${myRunObj.memo ? ' · ' + myRunObj.memo : ''}` : '',
    cancelMine: () => { if (confirm('탑승 신청을 취소할까요?')) run(() => api('/api/buses/requests/mine', { method: 'DELETE' }), '신청을 취소했어요.'); },
    applyOff: !applyOk, applyBg: applyOk ? '#F2B84B' : '#2A2E3A', applyFg: applyOk ? '#101218' : '#5A5E6B',
    raidOpts: [...raidList, CUSTOM].map((value) => ({ value, selected: value === raidSel })), setRaid: (e: any) => setApplyRaid(e.target.value),
    raidCustom, raidText, setRaidText: (e: any) => setRaidText(e.target.value),
    leftOpts: LEFTS.map(([value, key]) => ({ value, selected: key === applyLeft })),
    setLeft: (e: any) => setApplyLeft(LEFTS.find(([l]) => l === e.target.value)?.[1] ?? '7'), leftEtc,
    applyReason, setReason: (e: any) => setApplyReason(e.target.value), applyWhen, setWhen: (e: any) => setApplyWhen(e.target.value),
    applyBlocked, applyBtnBg: applyBlocked ? '#2A2E3A' : '#F2B84B', applyBtnFg: applyBlocked ? '#5A5E6B' : '#101218',
    dep: { raid: selRaid || '', count: selItems.length, slots: slotN, drvCount, party: partyCells,
      partyLabel: `파티 ${PARTY}명 중 탑승 ${selItems.length}명, 기사 ${drvCount}명`,
      riders: selItems.map((q) => ({ name: q.name, leftText: q.leftText, when: q.available || '시간 무관', drop: () => setSel(liveSel.filter((x) => x !== q.id)) })) },
    driverSlots, memo, setMemo: (e: any) => setMemo(e.target.value),
    st: runObj ? {
      day: mdDow(runObj.departAt), time: hm(runObj.departAt), raid: runObj.raid, driver: names(runObj.drivers), drv: runObj.drivers.length,
      rode: rodeN, noShow: runRiders.length - rodeN, hasNoShow: rodeN < runRiders.length,
      riders: runRiders.map((p) => {
        const out = !!absent[p.id];
        return { name: p.name, on: out ? 'false' : 'true', state: out ? '안 탔음' : '탔음', stateColor: out ? '#8F8A7E' : '#4FC1A6',
          border: out ? '#2A2E3A' : '#2F5A4E', bg: out ? '#14161C' : '#16241F', fg: out ? '#8F8A7E' : '#EDE6D6', toggle: () => setAbsent({ ...absent, [p.id]: !out }) };
      }),
    } : { riders: [] },
    pf: pfq ? { ...pfq, at: atText(pfq.at) } : {},
    mApply: modal === 'apply' && loggedIn, mDepart: modal === 'depart' && canBus && selItems.length > 0, mSettle: modal === 'settle' && !!runObj?.canSettle,
    mProof: modal === 'proof' && !!pfq, mCancel: modal === 'cancel' && !!runObj?.canSettle,
    cc: runObj ? { day: mdDow(runObj.departAt), time: hm(runObj.departAt), raid: runObj.raid, driver: names(runObj.drivers), riders: runRiders.map((p) => p.name), count: runRiders.length } : { riders: [] },
    submitCancel, closeModal: close,
    noFile: !f || busy, hasFile: !!f, fileUrl: f?.url ?? '', fileName: f?.file.name ?? '',
    dzBorder: dragging ? '#F2B84B' : '#4A5062', dzBg: dragging ? '#2A2620' : '#101218',
    dragOver: (e: any) => { e.preventDefault(); if (!dragging) setDragging(true); }, dragLeave: () => setDragging(false),
    drop: (e: any) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); }, pickFile: (e: any) => { pickFile(e.target.files[0]); e.target.value = ''; },
    clip: async () => {
      try { const fs = await readClipboardImages(); if (fs.length) pickFile(fs[0]); else setClipMsg(CLIP_EMPTY); } catch { setClipMsg(CLIP_BLOCKED); }
    },
    clipMsgOn: !!clipMsg, clipMsg,
    submitBg: f && !busy ? '#F2B84B' : '#2A2E3A', submitFg: f && !busy ? '#101218' : '#5A5E6B',
    submitApply, submitDepart, submitSettle,
  };
  return <BusView v={v} />;
}
