/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import AdminView from '../views/AdminView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { api, errMsg } from '../lib/api';
import { CLIP_BLOCKED, CLIP_EMPTY, pastedImages, readClipboardImages, shrinkSync } from '../lib/image';
import { fmt, md, mdDowHm, pt, RANK_COLOR, ymd, hm } from '../lib/fmt';
import { asset, BT_LEGEND, btTone, GROUPS, isUnified, levelTone, LV_LEGEND, LV_MAX, useCatalog, type Style } from '../lib/skills';
import { PageMessage, Shell, toast } from '../components/ui';
import CostNotice from '../components/CostNotice';

const TABS = ['문파원 관리', '전투력 동기화', '기록 매칭', '도술 현황', '가입 신청', '주간 포인트 적립', '콘텐츠 참여 관리', '포인트 조정'] as const;
// 모바일 메뉴 순서 (자주 쓰는 것 먼저)
const M_TABS: Tab[] = ['문파원 관리', '가입 신청', '포인트 조정', '콘텐츠 참여 관리', '주간 포인트 적립', '전투력 동기화', '기록 매칭', '도술 현황'];
type Tab = (typeof TABS)[number];

const ROLE_OPTS: [string, string][] = [['문주', 'MASTER'], ['부문주', 'VICE_MASTER'], ['기사', 'DRIVER'], ['문파원', 'MEMBER']];
const TX_TEXT: Record<string, string> = { BUS_RIDE: '버스 탑승 (자동)', BUS_REFUND: '버스 탑승 취소 · 환불 (자동)', BUS_DRIVE: '버스 운행 완료 (자동)', WEEKLY: '주간 포인트 (자동)' };
const MEDAL = [['#F2B84B', '#101218'], ['#C3CBD6', '#101218'], ['#C98A5A', '#101218']];
const DAY = 86400000;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const round2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;
// 도술 필터
const F_KINDS_OLD = ['도술 돌파', '타입 보유 개수', '타입 레벨'];
// 2027.01.06 10:00부터 12계열 강화가 하나로 합쳐져 '타입 레벨' 대신 '도술 강화 레벨' (저장된 '타입 레벨' 조건도 이것으로 본다)
const F_KINDS_UNI = ['도술 돌파', '타입 보유 개수', '도술 강화 레벨'];
type Cond = { id: number; kind: string; style: string; skill: string; n: number };
const condHead = (c: { kind: string; style: string; skill: string; n: number }) =>
  c.kind === '도술 돌파' ? `${c.skill} ${c.n}돌파↑` : c.kind === '타입 보유 개수' ? `${c.style} ${c.n}개↑` : c.kind === '도술 강화 레벨' ? `강화 Lv${c.n}↑` : `${c.style} Lv${c.n}↑`;
const condSig = (mode: string, conds: { kind: string; style: string; skill: string; n: number }[]) =>
  mode + '|' + conds.map((c) => `${c.kind}:${c.style}:${c.kind === '도술 돌파' ? c.skill : ''}:${c.n}`).join(',');
// 주간 콘텐츠 회차 표시
const MARK: Record<string, [string, string, string, string, string, string]> = {
  in: ['참여', '참', '#1F3A33', '#4FC1A6', '#4FC1A6', 'solid'], out: ['미참여', '미', '#3A1F1C', '#E2604E', '#F08A7A', 'solid'],
};

export default function AdminPage() {
  const { me, refresh } = useAuth();
  const isAdmin = !!me?.isAdmin;
  const [tab, setTab] = useState<Tab>('문파원 관리');
  const [busy, setBusy] = useState(false);
  const [costOpen, setCostOpen] = useState(false);

  const apps = useApi<any[]>(isAdmin ? '/api/admin/applications' : null);
  const stats = useApi<any>(isAdmin ? '/api/admin/stats' : null);
  const matching = useApi<any>(isAdmin ? '/api/admin/matching' : null);
  const sync = useApi<any>(isAdmin && tab === '전투력 동기화' ? '/api/admin/sync' : null);
  const members = useApi<any[]>(isAdmin && (tab === '문파원 관리' || tab === '포인트 조정') ? '/api/admin/members' : null);
  const skills = useApi<any[]>(isAdmin && tab === '도술 현황' ? '/api/admin/skills' : null);
  const plog = useApi<any[]>(isAdmin && tab === '포인트 조정' ? '/api/admin/points' : null);
  const [weekStart, setWeekStart] = useState<string | null>(null);
  const weekly = useApi<any>(isAdmin && tab === '주간 포인트 적립' ? '/api/admin/weekly' + (weekStart ? `?weekStart=${weekStart}` : '') : null);
  const catalog = useCatalog();
  const filters = useApi<any[]>(isAdmin && tab === '도술 현황' ? '/api/admin/skill-filters' : null);
  const part = useApi<any>(isAdmin && tab === '콘텐츠 참여 관리' ? '/api/admin/participation' : null);
  const [pFilter, setPFilter] = useState('2주 연속 미참');
  const [pContent, setPContent] = useState('전체');
  const [syncChip, setSyncChip] = useState('전체');
  const [syncEdit, setSyncEdit] = useState<number | null>(null);
  const [matchView, setMatchView] = useState('미연결 기록');

  // 동기화 화면 상태
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState('');
  const [off, setOff] = useState<Record<string, boolean>>({});
  const [links, setLinks] = useState<Record<number, string>>({});
  const [edits, setEdits] = useState<Record<number, { nickname?: string; power?: number }>>({});
  const draft = sync.data?.draft ?? null;
  useEffect(() => { setOff({}); setLinks({}); setEdits({}); }, [draft?.batchId]);
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);

  // 그 외 화면 상태
  const [decided, setDecided] = useState<Record<number, 'ok' | 'no'>>({});
  const [skillView, setSkillView] = useState('전체 강화 리스트');
  const [levelSort, setLevelSort] = useState('전투력순');
  const [typeStyle, setTypeStyle] = useState('강타');
  const [typeSort, setTypeSort] = useState('계열 Lv순');
  const [wkView, setWkView] = useState('전투력 적립');
  const [pf, setPfState] = useState({ accountId: '', sign: '+', amount: '10.00', reason: '' });
  // 문파원 관리
  const [mq, setMq] = useState('');
  const [delId, setDelId] = useState<number | null>(null);
  const [delTyped, setDelTyped] = useState('');
  const [delDone, setDelDone] = useState('');
  const [mFilter, setMFilter] = useState('전체');
  const [memoId, setMemoId] = useState<number | null>(null);
  const [memoDraft, setMemoDraft] = useState('');
  // 동기화 · 주간 캡처 붙여넣기
  const [syncClipMsg, setSyncClipMsg] = useState('');
  const [wkClipMsg, setWkClipMsg] = useState('');
  // 1회차 결과 캡처: 읽은 내용(넣기 전 확인) · 못 맞춘 글자에 고른 사람
  const [wkRead, setWkRead] = useState<any>(null);
  const [wkPicks, setWkPicks] = useState<Record<string, string>>({});
  const [wkDrag, setWkDrag] = useState(false);
  const [wkReading, setWkReading] = useState(false);
  useEffect(() => { setWkRead(null); setWkPicks({}); }, [weekStart]);
  const pasteTo = useRef<((fs: File[]) => void) | null>(null);
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const fn = pasteTo.current; if (!fn) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const fs = pastedImages(e); if (!fs.length) return;
      e.preventDefault(); fn(fs);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, []);
  // 도술 필터
  const [fConds, setFConds] = useState<Cond[]>([{ id: 1, kind: '타입 보유 개수', style: '강타', skill: '', n: 3 }]);
  const [fMode, setFMode] = useState('모두');
  const [fShowAll, setFShowAll] = useState(true);
  const [fSaveOpen, setFSaveOpen] = useState(false);
  const [fSaveName, setFSaveName] = useState('');
  const [fSavedMsg, setFSavedMsg] = useState('');
  const fNext = useRef(100);

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true);
    try { await fn(); if (ok) toast(ok); } catch (e) { toast(errMsg(e), true); } finally { setBusy(false); }
  };

  // ── 도술 현황 (시안 로직 그대로) ──
  const skillVals = useMemo(() => {
    if (!catalog || !skills.data) return null;
    const STYLES: Style[] = catalog.styles;
    const uni = isUnified(catalog);
    const F_KINDS = uni ? F_KINDS_UNI : F_KINDS_OLD;
    const SK = skills.data.map((r: any) => ({ id: r.id, name: r.name, p: r.power, date: r.savedAt, lv: r.savedAt ? (r.styles as Record<string, number>) : null, bt: r.skills as Record<string, number>, level: (r.level ?? 0) as number }));
    const inputs = SK.filter((r) => r.lv);
    const lvOf = (r: any, n: string) => (r.lv ? r.lv[n] || 0 : null);
    const ownedIn = (r: any, s: Style) => s.skills.filter((k) => k.key in r.bt).length;
    const firstOf = GROUPS.map((g) => STYLES.find((s) => s.group === g)?.name);
    const sep = (n: string) => (firstOf.includes(n) ? '1px solid #2A2E3A' : '0');
    const ls = levelSort;
    const isStyle = (n: string) => STYLES.some((s) => s.name === n);
    const ownedAll = (r: any) => Object.keys(r.bt).length;
    const levelSorted = [...SK].sort((a, b) => (ls === '이름순' ? a.name.localeCompare(b.name, 'ko')
      : uni && ls === '강화 레벨순' ? (b.lv ? b.level : -1) - (a.lv ? a.level : -1) : !uni && isStyle(ls) ? (lvOf(b, ls) ?? -1) - (lvOf(a, ls) ?? -1) : b.p - a.p));
    const old = (iso: string | null) => !!iso && Date.now() - new Date(iso).getTime() > 30 * DAY;
    const levelRows = levelSorted.map((r) => ({
      name: r.name, href: `/members/${r.id}`, power: fmt(r.p), date: r.lv ? md(r.date) : '미입력', dateColor: old(r.date) ? '#E2604E' : '#8F8A7E',
      cells: STYLES.map((s) => {
        const v = lvOf(r, s.name); const [bg, fg] = levelTone(v); const k = ownedIn(r, s);
        return { bg, fg, sep: sep(s.name), colBg: s.name === ls ? '#161922' : 'transparent', text: v === null ? '·' : v === 0 ? '–' : v,
          tip: r.name + ' · ' + s.name + ' · ' + (v === null ? '미입력' : 'Lv ' + v + ' · 보유 ' + k + '개') };
      }),
      uni: (() => { const v = r.lv ? r.level : null; const [bg, fg] = levelTone(v);
        return { bg, fg, text: v === null ? '·' : v === 0 ? '–' : v, owned: r.lv ? ownedAll(r) + '개' : '–', tip: r.name + ' · 도술 강화 ' + (v === null ? '미입력' : 'Lv ' + v) }; })(),
    }));
    const uniLvs = inputs.map((r) => r.level).filter((v) => v > 0);
    const uniAvg = uniLvs.length ? Math.round(sum(uniLvs) / uniLvs.length) : '–';
    const uniHigh = inputs.filter((r) => r.level >= 40).length + '명';
    const styleAvg = STYLES.map((s) => { const xs = inputs.map((r) => r.lv![s.name] || 0).filter((v) => v > 0); return xs.length ? Math.round(sum(xs) / xs.length) : '–'; });
    const styleHigh = STYLES.map((s) => inputs.filter((r) => (r.lv![s.name] || 0) >= 40).length + '명');
    const groupCols = GROUPS.map((g) => ({ label: g, span: String(STYLES.filter((s) => s.group === g).length) }));
    const styleCols = STYLES.map((s) => ({ name: s.name, glyph: asset(s.glyph), sep: sep(s.name), fg: s.name === ls ? '#F2B84B' : '#8F8A7E', weight: s.name === ls ? 700 : 500 }));
    const levelSortOpts = (uni ? ['전투력순', '이름순', '강화 레벨순'] : ['전투력순', '이름순', ...STYLES.map((s) => s.name)])
      .map((v) => ({ value: v, label: !uni && isStyle(v) ? v + ' 레벨 높은 순' : v === '강화 레벨순' ? '강화 레벨 높은 순' : v, selected: v === ls }));
    const skillViews = ['전체 강화 리스트', '도술 타입별 돌파 리스트', '도술 필터'].map((label) => {
      const on = label === skillView;
      return { label, on: on ? 'true' : 'false', pick: () => setSkillView(label), bg: on ? '#2A2E3A' : 'transparent', fg: on ? '#F2B84B' : '#B9B3A5', weight: on ? 700 : 500 };
    });
    const tn = isStyle(typeStyle) ? typeStyle : STYLES[0].name;
    const type = STYLES.find((s) => s.name === tn)!;
    const typePicker = GROUPS.map((label, gi) => ({
      label, line: gi ? '#2A2E3A' : 'transparent',
      items: STYLES.filter((s) => s.group === label).map((s) => {
        const on = s.name === tn;
        return { name: s.name, on: on ? 'true' : 'false', pick: () => setTypeStyle(s.name), glyph: asset(on ? s.glyphDark : s.glyph), fill: on ? '#F2B84B' : '#2B2617', border: on ? '#F2B84B' : '#C9973A', fg: on ? '#F2B84B' : '#B9B3A5', weight: on ? 700 : 500 };
      }),
    }));
    const owners = inputs.filter((r) => ownedIn(r, type) > 0);
    const ts = typeSort;
    const lvIn = (r: any) => (uni ? r.level : r.lv![tn] || 0);
    const typeSorted = [...owners].sort((a, b) => (ts === '보유 수순' ? ownedIn(b, type) - ownedIn(a, type) : ts === '전투력순' ? b.p - a.p : lvIn(b) - lvIn(a)));
    const typeCols = type.skills.map((k) => ({ name: k.name, icon: asset(k.icon) }));
    const typeRows = typeSorted.map((r) => ({
      name: r.name, power: fmt(r.p), lv: lvIn(r) || '–', owned: ownedIn(r, type) + '/' + type.skills.length,
      cells: type.skills.map((k) => {
        const has = k.key in r.bt; const v = has ? r.bt[k.key] : 0; const [bg, fg] = has ? btTone(v) : ['transparent', '#5A5E6B'];
        return { bg, fg, text: has ? v : '·', tip: r.name + ' · ' + k.name + ' · ' + (has ? '돌파 ' + v : '미보유') };
      }),
    }));
    const typeOwnCount = type.skills.map((k) => owners.filter((r) => k.key in r.bt).length + '명');
    const typeBtAvg = type.skills.map((k) => { const xs = owners.filter((r) => k.key in r.bt).map((r) => r.bt[k.key]); return xs.length ? (sum(xs) / xs.length).toFixed(1) : '–'; });
    const allBt = owners.flatMap((r) => type.skills.filter((k) => k.key in r.bt).map((k) => r.bt[k.key]));
    const lvs = owners.map(lvIn).filter((v) => v > 0);
    const hiddenN = inputs.length - owners.length;
    // ── 도술 필터 ──
    const styleOf = (n: string) => STYLES.find((x) => x.name === n) ?? STYLES[0];
    const fix = (c: Cond): Cond => { const st = styleOf(c.style);
      const kind = uni && c.kind === '타입 레벨' ? '도술 강화 레벨' : !uni && c.kind === '도술 강화 레벨' ? '타입 레벨' : c.kind;
      return { ...c, kind, style: st.name, skill: st.skills.some((k) => k.name === c.skill) ? c.skill : st.skills[0]?.name ?? '' }; };
    const condVal = (r: any, c: Cond): number | null => {
      const st = styleOf(c.style);
      if (c.kind === '도술 돌파') { const k = st.skills.find((x) => x.name === c.skill); return k && k.key in r.bt ? r.bt[k.key] : null; }
      if (c.kind === '타입 보유 개수') return ownedIn(r, st);
      if (c.kind === '도술 강화 레벨') return r.level;
      return r.lv[st.name] || 0;
    };
    const condOk = (r: any, c: Cond) => { const x = condVal(r, c); return x !== null && x >= c.n; };
    const setCond = (id: number, patch: Partial<Cond>) => setFConds((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    const condsN = fConds.map(fix);
    const fConds2 = condsN.map((c, i) => {
      const st = styleOf(c.style);
      const meta: [string, string, number, number, string] = c.kind === '도술 돌파' ? ['돌파', '이상', 0, 10, '돌파 단계'] : c.kind === '타입 보유 개수' ? ['보유', '개 이상', 1, st.skills.length, '보유 개수'] : ['Lv', '이상', 1, LV_MAX, c.kind];
      return { join: i === 0 ? '조건 1' : fMode === '모두' ? '그리고' : '또는', isSkill: c.kind === '도술 돌파', hasStyle: c.kind !== '도술 강화 레벨', pre: meta[0], post: meta[1], min: meta[2], max: meta[3], nLabel: meta[4], n: c.n,
        kindOpts: F_KINDS.map((value) => ({ value, selected: value === c.kind })), styleOpts: STYLES.map((x) => ({ value: x.name, selected: x.name === c.style })),
        skillOpts: st.skills.map((k) => ({ value: k.name, selected: k.name === c.skill })), hit: inputs.filter((r) => condOk(r, c)).length,
        setKind: (e: ChangeEvent<HTMLSelectElement>) => setCond(c.id, { kind: e.target.value, n: e.target.value === '도술 돌파' ? 4 : e.target.value === '타입 보유 개수' ? 3 : 40 }),
        setStyle: (e: ChangeEvent<HTMLSelectElement>) => setCond(c.id, { style: e.target.value, skill: '' }),
        setSkill: (e: ChangeEvent<HTMLSelectElement>) => setCond(c.id, { skill: e.target.value }),
        setN: (e: any) => setCond(c.id, { n: Math.max(0, Number(e.target.value) || 0) }),
        remove: () => setFConds((cs) => cs.filter((x) => x.id !== c.id)) };
    });
    const fMatch = (r: any) => !condsN.length || (fMode === '모두' ? condsN.every((c) => condOk(r, c)) : condsN.some((c) => condOk(r, c)));
    const fSorted = [...inputs].sort((a, b) => Number(fMatch(b)) - Number(fMatch(a)) || b.p - a.p);
    const fRows = fSorted.filter((r) => fShowAll || fMatch(r)).map((r) => {
      const ok = fMatch(r);
      return { name: r.name, power: fmt(r.p), op: ok ? 1 : 0.45, res: ok ? '맞음' : '아님', resColor: ok ? '#4FC1A6' : '#5A5E6B',
        cells: condsN.map((c) => { const x = condVal(r, c); const hit = condOk(r, c);
          return { text: x === null ? '미보유' : c.kind === '도술 돌파' ? x + '돌파' : c.kind === '타입 보유 개수' ? x + '개' : 'Lv ' + x, bg: hit ? '#23402F' : '#22252F', fg: hit ? '#7FE0B8' : '#8F8A7E' }; }) };
    });
    const mk = (kind: string, style: string, n: number, skill = ''): Cond => ({ id: fNext.current++, kind, style, n, skill });
    const savedList: any[] = (filters.data ?? []).map((f: any) => ({ id: f.id, name: f.name, mode: f.mode === 'ANY' ? '하나라도' : '모두', conds: ((f.conds ?? []) as Cond[]).map(fix) }));
    const curSig = condSig(fMode, condsN);
    const sName = fSaveName.trim();
    const dup = savedList.find((x) => x.name === sName);
    const sBlocked = !sName;
    const filterVals = {
      viewFilter: skillView === '도술 필터', fConds: fConds2, fHeads: condsN.map(condHead),
      fModes: [['모두', '모두 맞아야'], ['하나라도', '하나라도 맞으면']].map(([val, label]) => { const on = val === fMode;
        return { label, on: on ? 'true' : 'false', pick: () => setFMode(val), bg: on ? '#F2B84B' : 'transparent', fg: on ? '#101218' : '#B9B3A5', weight: on ? 700 : 500 }; }),
      fAdd: () => setFConds((cs) => [...cs, mk('타입 보유 개수', '절명', 3)]),
      fRows, fHitCount: inputs.filter(fMatch).length, fTotal: inputs.length, fMissing: SK.length - inputs.length, fNone: inputs.length > 0 && !inputs.some(fMatch),
      fShowAll, fToggleAll: () => setFShowAll(!fShowAll),
      fSaveOff: !condsN.length, fSaveBtnBorder: condsN.length ? '#F2B84B' : '#2A2E3A', fSaveBtnFg: condsN.length ? '#F2B84B' : '#4A5062', fSaveBtnCursor: condsN.length ? 'pointer' : 'default',
      fSaveOpenFn: () => { if (!condsN.length) return; setFSaveName(savedList.find((x) => condSig(x.mode, x.conds) === curSig)?.name ?? ''); setFSavedMsg(''); setFSaveOpen(true); },
      fSaveOpen, fSaveName, fSaveLen: sName.length, fSaveInput: (e: any) => setFSaveName(e.target.value.slice(0, 20)),
      fSaveModeText: (fMode === '모두' ? '모두 맞아야' : '하나라도 맞으면') + ' · 조건 ' + condsN.length + '개',
      fSaveHint: !sName ? '이름을 입력해 주세요.' : dup ? '같은 이름의 조건이 있어요. 저장하면 새 조건으로 바뀌어요.' : '문파 관리 권한이 있는 사람 모두가 함께 써요.',
      fSaveHintColor: dup ? '#F2B84B' : '#8F8A7E', fSaveInputBorder: dup ? '#F2B84B' : '#4A5062',
      fSaveBlocked: sBlocked, fSaveSubmitBg: sBlocked ? '#2A2E3A' : '#F2B84B', fSaveSubmitFg: sBlocked ? '#6B6F7C' : '#101218', fSaveSubmitCursor: sBlocked ? 'default' : 'pointer',
      fSaveSubmitLabel: dup ? '덮어쓰기' : '저장', fSaveCancel: () => setFSaveOpen(false),
      fSaveSubmit: (e: any) => {
        e?.preventDefault?.();
        if (sBlocked) return;
        const conds = condsN.map((c) => ({ kind: c.kind, style: c.style, skill: c.kind === '도술 돌파' ? c.skill : '', n: c.n }));
        api('/api/admin/skill-filters', { body: { name: sName, mode: fMode === '하나라도' ? 'ANY' : 'ALL', conds } })
          .then((list) => { filters.setData(list); setFSaveOpen(false); setFSaveName(''); setFSavedMsg(`‘${sName}’ 조건을 ${dup ? '덮어썼어요.' : '저장했어요.'}`); })
          .catch((err) => toast(errMsg(err), true));
      },
      fSavedMsgOn: !!fSavedMsg, fSavedMsg, fNoSaved: filters.data !== null && !savedList.length,
      fSaved: savedList.map((x) => {
        const on = condSig(x.mode, x.conds) === curSig;
        return { name: x.name, count: x.conds.length, on: on ? 'true' : 'false', bg: on ? '#2A2418' : 'transparent', border: on ? '#F2B84B' : '#3A3F4D', fg: on ? '#F2B84B' : '#EDE6D6',
          tip: (x.mode === '모두' ? '모두 맞아야: ' : '하나라도 맞으면: ') + x.conds.map(condHead).join(' · '), removeLabel: x.name + ' 조건 삭제',
          pick: () => { setFConds(x.conds.map((c: Cond) => ({ ...c, id: fNext.current++ }))); setFMode(x.mode); setFSavedMsg(''); },
          remove: () => {
            if (!confirm(`‘${x.name}’ 조건을 지울까요?`)) return;
            api(`/api/admin/skill-filters/${x.id}`, { method: 'DELETE' }).then((list) => { filters.setData(list); setFSavedMsg(`‘${x.name}’ 조건을 지웠어요.`); }).catch((err) => toast(errMsg(err), true));
          } };
      }),
    };
    return {
      ...filterVals,
      unified: uni, uniAvg, uniHigh, lvColLabel: uni ? '강화 Lv' : '계열 Lv',
      legend: LV_LEGEND, btLegend: BT_LEGEND, skillViews, viewLevel: skillView === '전체 강화 리스트', viewBreak: skillView === '도술 타입별 돌파 리스트',
      groupCols, styleCols, levelRows, styleAvg, styleHigh, levelSortOpts, sortLevel: (e: ChangeEvent<HTMLSelectElement>) => setLevelSort(e.target.value),
      typePicker, type: { n: type.name, tag: type.tagline, desc: type.desc, gd: asset(type.glyphDark) }, typeCols, typeRows, typeOwnCount, typeBtAvg,
      typeAvgBt: allBt.length ? (sum(allBt) / allBt.length).toFixed(1) : '–', typeAvgLv: lvs.length ? Math.round(sum(lvs) / lvs.length) : '–',
      typeOwners: owners.length, typeHidden: hiddenN ? ' (이 계열 도술이 없는 ' + hiddenN + '명 숨김)' : '',
      typeSortOpts: ['계열 Lv순', '보유 수순', '전투력순'].map((v) => ({ value: v, label: uni && v === '계열 Lv순' ? '강화 Lv순' : v, selected: v === ts })),
      sortType: (e: ChangeEvent<HTMLSelectElement>) => setTypeSort(e.target.value), noInput: SK.filter((r) => !r.lv).length,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, skills.data, levelSort, skillView, typeStyle, typeSort, fConds, fMode, fShowAll, fSaveOpen, fSaveName, fSavedMsg, filters.data]);

  if (!me) return <Shell active="관리"><PageMessage>불러오는 중…</PageMessage></Shell>;

  // ── 가입 신청 ──
  const appList = (apps.data ?? []).filter((a) => a.status !== 'CANCELLED');
  const appRows = appList.map((a) => {
    const r = decided[a.id] ?? (a.status === 'APPROVED' ? 'ok' : a.status === 'REJECTED' ? 'no' : null);
    const act = (kind: 'approve' | 'reject') => () => {
      if (kind === 'reject' && !confirm(`${a.nickname} 님의 신청을 거절할까요?`)) return;
      run(async () => { await api(`/api/admin/applications/${a.id}/${kind}`, { method: 'POST' }); setDecided({ ...decided, [a.id]: kind === 'approve' ? 'ok' : 'no' }); matching.reload(); },
        kind === 'approve' ? '승인했습니다. 게임에서 문파 초대를 보내 주세요.' : '거절했습니다.');
    };
    const msg = [a.referrer ? `추천인 ${a.referrer}` : '', a.message ?? ''].filter(Boolean).join(' · ') || '(내용 없음)';
    return { name: a.nickname, power: fmt(a.power), times: a.times.length ? a.times.join(' · ') : '접속 시간 미선택', msg, date: md(a.createdAt), discord: a.discordName,
      pending: !r, decided: !!r, result: r === 'ok' ? '승인됨 · 문파원' : '거절됨', color: r === 'ok' ? '#4FC1A6' : '#E2604E',
      approve: act('approve'), reject: act('reject'), undo: null };
  });
  const pendingCount = appRows.filter((a) => a.pending).length;

  // ── 전투력 동기화 ──
  const addFiles = (list: FileList | File[] | null) => {
    const add = Array.from(list ?? []).filter((f) => f.type.startsWith('image/')).map((file) => ({ file, url: URL.createObjectURL(file) }));
    setFiles((cur) => [...cur, ...add]); setDragging(false); setSyncClipMsg('');
  };
  const draftRows: any[] = draft?.rows ?? [];
  const missing: any[] = draft?.missing ?? [];
  const linkOf = (i: number, r: any): string => {
    if (links[i] !== undefined) return links[i];
    const c = r.candidates?.[0];
    return c && c.similar && c.score >= 0.7 ? String(c.characterId) : 'none';
  };
  const linkedIds = new Set(draftRows.map((r, i) => (r.status === '미연결 저장' ? linkOf(i, r) : 'none')).filter((x) => x !== 'none'));
  const rowsOut: any[] = draftRows.map((r, i) => {
    const e = edits[i] ?? {};
    const name: string = e.nickname ?? r.nickname;
    const power: number = e.power ?? r.power;
    let status = r.status, color = '#8F8A7E', note = '', noteColor = '#8F8A7E', prev: number | null = r.prevPower ?? null;
    let options: any[] = [];
    const hasLink = r.status === '미연결 저장' && (r.candidates?.length ?? 0) > 0;
    const chosen = linkOf(i, r);
    if (r.corrected) note = `캡처 글자 "${r.ocrNickname || '?'}" → 명부 이름으로 고침`;
    if (hasLink) {
      options = [{ value: 'none', label: '다른 사람 · 미연결 저장', selected: chosen === 'none' },
        ...r.candidates.map((c: any) => ({ value: String(c.characterId), label: `${c.nickname}${c.similar ? ' (비슷한 이름)' : ' (전투력 비슷)'}`, selected: chosen === String(c.characterId) }))];
      const c = r.candidates.find((x: any) => String(x.characterId) === chosen);
      if (c) { status = '닉네임 변경'; prev = c.power; note = `${c.nickname} → ${name} 로 바뀜 · 기록 이어짐`; }
    }
    if (status === '미연결 저장') { color = '#8FA8FF'; note = note || '명부에 없음 · 미연결 기록으로 저장'; noteColor = '#8FA8FF'; }
    else if (status === '변경' || status === '닉네임 변경') { color = '#4FC1A6'; if (status === '닉네임 변경') noteColor = '#4FC1A6'; }
    if (status === '일치' && prev !== null && prev !== power) { status = '변경'; color = '#4FC1A6'; }
    const d = prev === null ? 0 : power - prev;
    const key = 'r' + i;
    const checked = !off[key];
    return { name, rank: r.gameRank, rankColor: RANK_COLOR[r.gameRank] ?? '#B9B3A5', status, color, note, noteColor, prev: prev === null ? '—' : fmt(prev), power: fmt(power),
      hasLink, options, link: (ev: ChangeEvent<HTMLSelectElement>) => setLinks({ ...links, [i]: ev.target.value }),
      diff: d === 0 ? '' : (d > 0 ? '+' : '−') + fmt(Math.abs(d)), diffColor: d > 0 ? '#4FC1A6' : '#E2604E', checked,
      toggle: () => setOff({ ...off, [key]: checked }),
      editing: syncEdit === i, toggleEdit: () => setSyncEdit(syncEdit === i ? null : i), powerRaw: power,
      setNick: (ev: ChangeEvent<HTMLInputElement>) => setEdits({ ...edits, [i]: { ...edits[i], nickname: ev.target.value } }),
      setPower: (ev: ChangeEvent<HTMLInputElement>) => { const pv = Number(ev.target.value.replace(/[^0-9]/g, '')); setEdits({ ...edits, [i]: { ...edits[i], power: pv } }); },
      edit: () => {
        const n = prompt('닉네임 고치기', name); if (n === null) return;
        const p = prompt('전투력 고치기', String(power)); if (p === null) return;
        const pv = Number(p.replace(/[^0-9]/g, ''));
        setEdits({ ...edits, [i]: { nickname: n.trim() || name, power: pv || power } });
      },
      _payload: { nickname: name, gameRank: r.gameRank, power, include: checked, linkTo: hasLink && chosen !== 'none' ? Number(chosen) : null },
    };
  });
  const nameCount: Record<string, number> = {};
  rowsOut.forEach((r) => { if (r.checked) nameCount[r.name] = (nameCount[r.name] ?? 0) + 1; });
  rowsOut.forEach((r) => { if (r.checked && nameCount[r.name] > 1) { r.note = '같은 닉네임이 두 줄 있습니다 · 고치거나 한 줄을 빼 주세요'; r.noteColor = '#E2604E'; } });
  missing.filter((m) => !linkedIds.has(String(m.characterId))).forEach((m) => {
    const key = 'm' + m.characterId;
    const checked = !!off[key];
    rowsOut.push({ name: m.nickname, rank: m.gameRank, rankColor: RANK_COLOR[m.gameRank] ?? '#B9B3A5', status: '캡처에 없음', color: '#F2B84B',
      note: '닉네임을 바꿨다면 신규 닉네임 쪽에서 연결 · 체크하면 탈퇴 처리' + (m.linked ? ' (회원 계정은 비회원으로 바뀜)' : ''), noteColor: '#F2B84B',
      prev: fmt(m.power), power: '—', diff: '', diffColor: '#8F8A7E', hasLink: false, options: [], link: () => {}, checked,
      toggle: () => setOff({ ...off, [key]: !checked }), _leave: m.characterId });
  });
  const count = (st: string) => rowsOut.filter((r) => r.status === st).length;
  const summary = draft ? [['일치', '#8F8A7E'], ['변경', '#4FC1A6'], ['닉네임 변경', '#4FC1A6'], ['미연결 저장', '#8FA8FF'], ['캡처에 없음', '#F2B84B']].map(([label, color]) => ({ label, color, n: count(label) })) : [];
  const shots = files.length ? files.map((f) => ({ name: f.file.name, url: f.url, hasUrl: true, noUrl: false }))
    : (draft?.files ?? []).map((u: string, i: number) => ({ name: `캡처 ${i + 1}`, url: u, hasUrl: true, noUrl: false }));
  const lastDone = (sync.data?.history ?? []).find((h: any) => h.status === 'CONFIRMED');
  // 실제 업로드 + 판독 (과금 안내 창에서 확인을 누른 뒤에만 실행)
  const doExtract = () => {
    run(async () => {
      // 한 장씩 나눠 올린다 (화면 서버를 거치는 요청 크기 제한 대비). 첫 장으로 초안을 만들고 나머지는 붙인다.
      let batchId: number | null = null;
      for (let i = 0; i < files.length; i++) {
        setProgress(`${i + 1}/${files.length}`);
        const form = new FormData();
        form.append('files', await shrinkSync(files[i].file).catch(() => files[i].file));
        const r: any = await api(batchId ? `/api/admin/sync/${batchId}/files` : '/api/admin/sync', { form });
        batchId = r.batchId;
      }
      setFiles([]);
      await sync.reload();
    }, '추출했습니다. 결과를 확인하고 반영해 주세요.').finally(() => setProgress(''));
  };
  const chipOf = (st: string) => (st === '닉네임 변경' ? '변경' : st === '미연결 저장' ? '새 캐릭터' : st);
  const syncChips = draft ? [['전체', rowsOut.length], ...(['변경', '새 캐릭터', '캡처에 없음', '일치'].map((l) => [l, rowsOut.filter((r) => chipOf(r.status) === l).length]))].filter(([label, n]) => label === '전체' || Number(n) > 0).map(([label, n]) => {
    const on = syncChip === label;
    return { label, n, on: on ? 'true' : 'false', pick: () => setSyncChip(String(label)), border: on ? '#F2B84B' : '#4A5062', bg: on ? '#2A2620' : 'transparent', fg: on ? '#F2B84B' : '#B9B3A5', weight: on ? 700 : 500 };
  }) : [];
  const syncVals = {
    shots, syncRows: rowsOut, summary, syncChips, syncRowsShown: rowsOut.filter((r) => syncChip === '전체' || chipOf(r.status) === syncChip),
    removeShot: (i: number) => setFiles((cur) => { URL.revokeObjectURL(cur[i]?.url); return cur.filter((_, j) => j !== i); }), hasFiles: files.length > 0, hasDraft: !!draft, checkedCount: rowsOut.filter((r) => r.checked).length, busy,
    extractLabel: progress ? `인식 중… ${progress}` : busy ? '처리 중…' : files.length ? `캡처 ${files.length}장에서 추출` : draft ? '캡처를 더 올리면 새로 추출합니다' : '캡처를 먼저 올려 주세요',
    lastSync: lastDone ? `마지막 동기화: ${ymd(lastDone.confirmedAt)} ${hm(lastDone.confirmedAt)} · ${lastDone.by ?? '—'} · ${lastDone.records}명` : '아직 동기화 기록이 없습니다.',
    extract: () => {
      if (!files.length) return toast('캡처 이미지를 먼저 올려 주세요.', true);
      if (busy) return;
      setCostOpen(true);
    },
    pickFiles: (e: ChangeEvent<HTMLInputElement>) => { addFiles(e.target.files); e.target.value = ''; },
    dragOver: (e: DragEvent) => { e.preventDefault(); if (!dragging) setDragging(true); },
    dragLeave: () => setDragging(false),
    drop: (e: DragEvent) => { e.preventDefault(); addFiles(e.dataTransfer.files); },
    dzBorder: dragging ? '#F2B84B' : '#4A5062', dzBg: dragging ? '#2A2620' : '#1A1D26',
    syncClip: async () => {
      try { const fs = await readClipboardImages('붙여넣은 캡처.png'); if (fs.length) addFiles(fs); else setSyncClipMsg(CLIP_EMPTY); } catch { setSyncClipMsg(CLIP_BLOCKED); }
    },
    syncClipMsgOn: !!syncClipMsg, syncClipMsg,
    confirmSync: () => {
      if (!draft) return;
      const leave = rowsOut.filter((r) => r._leave && r.checked).map((r) => r._leave);
      if (leave.length && !confirm(`캡처에 없는 ${leave.length}명을 탈퇴 처리합니다. 계속할까요?`)) return;
      run(async () => {
        const r: any = await api(`/api/admin/sync/${draft.batchId}/confirm`, { body: { rows: rowsOut.filter((x) => x._payload).map((x) => x._payload), leave } });
        toast(`반영했습니다 · 기록 ${r.recorded}건, 새 기록 ${r.created}건, 닉네임 변경 ${r.renamed}건, 탈퇴 ${r.left}건`);
        await Promise.all([sync.reload(), matching.reload()]);
      });
    },
    discardSync: () => {
      if (!draft || !confirm('추출 결과를 버릴까요?')) return;
      run(async () => { await api(`/api/admin/sync/${draft.batchId}/discard`, { method: 'POST' }); await sync.reload(); }, '버렸습니다.');
    },
  };

  // ── 기록 매칭 ──
  const chars: any[] = matching.data?.characters ?? [];
  const accs: any[] = matching.data?.accounts ?? [];
  const targets: any[] = matching.data?.targets ?? [];
  const accountOpts = accs.map((a) => ({ id: String(a.id), value: String(a.id), label: `${a.discordName} (가입 닉네임: ${a.nickname ?? '—'})`, date: md(a.joinedAt), selected: false }));
  const unlinked = chars.map((c) => ({
    name: c.nickname + (c.active ? '' : ' · 탈퇴/미확인'), rank: c.gameRank, power: fmt(c.power), first: md(c.firstSeenAt), count: c.recordCount, open: true, done: false, doneText: '',
    pick: (e: ChangeEvent<HTMLSelectElement>) => {
      const id = e.target.value; if (!id) return;
      const a = accs.find((x) => String(x.id) === id);
      if (!confirm(`${c.nickname} 기록을 ${a?.discordName} 계정과 연결할까요?`)) return;
      run(async () => { await api('/api/admin/matching/link', { body: { characterId: c.id, accountId: Number(id) } }); await matching.reload(); }, '연결했습니다.');
    },
    mergeOpts: targets.filter((t) => t.id !== c.id).sort((a, b) => Number(a.active) - Number(b.active) || a.nickname.localeCompare(b.nickname, 'ko'))
      .map((t) => ({ value: String(t.id), label: `${t.nickname}${t.linked ? ' (회원 연결됨)' : ''}${t.active ? '' : ' · 최근 캡처에 없음'}` })),
    merge: (e: ChangeEvent<HTMLSelectElement>) => {
      const id = e.target.value; if (!id) return;
      const t = targets.find((x) => String(x.id) === id);
      if (!confirm(`${c.nickname} 기록을 ${t?.nickname} 기록에 합칩니다. 되돌릴 수 없습니다. 계속할까요?`)) return;
      run(async () => { await api('/api/admin/matching/merge', { body: { fromId: c.id, intoId: Number(id) } }); await matching.reload(); }, '합쳤습니다.');
    },
    undo: () => {},
  }));
  const linkChar = (charId: number, accId: number, what: string) => {
    if (!confirm(what)) return;
    run(async () => { await api('/api/admin/matching/link', { body: { characterId: charId, accountId: accId } }); await matching.reload(); }, '연결했습니다.');
  };
  unlinked.forEach((u: any, i: number) => {
    const c = chars[i];
    const h = accs.find((a) => a.hint === c.nickname && !a.hintTaken);
    u.id = c.id; u.unreg = true; u.hasHint = !!h; u.hintLabel = h ? `${h.discordName} (가입 닉네임: ${h.nickname ?? '—'})` : '';
    u.quick = () => { if (h) linkChar(c.id, h.id, `${c.nickname} 기록을 ${h.discordName} 계정과 연결할까요?`); };
  });
  const accounts = accs.map((a, i) => ({ ...accountOpts[i], linkTo: (e: ChangeEvent<HTMLSelectElement>) => {
      const id = e.target.value; if (!id) return; const c = chars.find((x) => String(x.id) === id);
      linkChar(Number(id), a.id, `${c?.nickname} 기록을 ${a.discordName} 계정과 연결할까요?`); e.target.value = '';
    }, hint: a.hint ? `비슷한 기록: ${a.hint}${a.hintTaken ? ' (이미 다른 계정과 연결됨) · 운영진 확인 필요' : ''}` : '비슷한 기록 없음',
    hintColor: !a.hint ? '#8F8A7E' : a.hintTaken ? '#E2604E' : '#8FA8FF' }));

  // ── 문파원 관리 ──
  const allMembers: any[] = members.data ?? [];
  const q = mq.trim().toLowerCase();
  const regCount = allMembers.filter((m) => !m.unreg).length, unregCount = allMembers.length - regCount;
  const memberRows = allMembers.filter((m) => (mFilter === '전체' || (mFilter === '미가입') === !!m.unreg) && (!q || String(m.name).toLowerCase().includes(q))).map((m) => {
    const unreg = !!m.unreg;
    const blocked = unreg ? '' : m.role === 'MASTER' ? '문주는 다른 사람에게 문주를 넘긴 뒤에 삭제할 수 있어요.' : m.role === 'SUPER' ? '관리자는 화면에서 삭제할 수 없어요.' : m.id === me.id ? '자기 자신은 삭제할 수 없어요.' : '';
    const gameRank = m.gameRank ?? '문파원';
    const editing = memoId === m.id;
    return {
      id: m.id, name: m.name, unreg, power: fmt(m.power), points: pt(m.points), joined: m.joinedAt ? ymd(m.joinedAt) : '—', account: m.linked ? '계정 연결됨' : '계정 미연결',
      sub: unreg ? `첫 동기화 ${m.firstSeenAt ? ymd(m.firstSeenAt) : '—'} · 동기화 ${m.syncs}회` : `가입 ${m.joinedAt ? ymd(m.joinedAt) : '—'} · ${m.linked ? '계정 연결됨' : '계정 미연결'}`,
      first: m.firstSeenAt ? ymd(m.firstSeenAt) : '—', syncs: m.syncs,
      memo: m.memo ?? '', hasMemo: unreg && !!m.memo, showMemo: unreg && !!m.memo && !editing, editing,
      memoOpen: () => { setMemoId(m.id); setMemoDraft(m.memo ?? ''); setDelId(null); },
      toggleMemo: () => { if (editing) setMemoId(null); else { setMemoId(m.id); setMemoDraft(m.memo ?? ''); } },
      del: () => { if (blocked) return; setDelId(m.id); setDelTyped(''); setDelDone(''); setMemoId(null); }, delOff: !!blocked, delTip: blocked || `${m.name} ${unreg ? '미가입 캐릭터' : '문파원'} 기록 삭제`,
      delBorder: blocked ? '#2A2E3A' : '#6A2E28', delFg: blocked ? '#4A5062' : '#E2604E', delCursor: blocked ? 'not-allowed' : 'pointer',
      opts: unreg
        ? (['문주', '부문주', '문파원'] as const).map((label) => {
          const on = gameRank === label;
          return { label, on: on ? 'true' : 'false', bg: on ? RANK_COLOR[label] : 'transparent', fg: on ? '#101218' : '#8F8A7E', border: on ? RANK_COLOR[label] : '#2A2E3A',
            pick: () => { if (on) return; run(async () => { await api(`/api/admin/members/${m.id}/game-rank`, { method: 'PUT', body: { gameRank: label } }); await members.reload(); }, `${m.name} 게임 직위 → ${label}`); } };
        })
        : m.role === 'SUPER'
        ? [{ label: '관리자', on: 'true', pick: () => toast('관리자 권한은 화면에서 바꿀 수 없습니다.', true), bg: RANK_COLOR['관리자'], fg: '#101218', border: RANK_COLOR['관리자'] }]
        : ROLE_OPTS.map(([label, code]) => {
          const on = m.role === code;
          return { label, on: on ? 'true' : 'false', bg: on ? RANK_COLOR[label] : 'transparent', fg: on ? '#101218' : '#8F8A7E', border: on ? RANK_COLOR[label] : '#2A2E3A',
            pick: () => { if (on) return; run(async () => { await api(`/api/admin/members/${m.id}/role`, { method: 'PUT', body: { role: code } }); await members.reload(); if (m.id === me.id) await refresh(); }, `${m.name} → ${label}`); } };
        }),
    };
  });
  const delT = allMembers.find((m) => m.id === delId);
  const delOk = !!delT && delTyped.trim() === delT.name;
  const memoT = allMembers.find((m) => m.id === memoId);
  const saveMemo = (memo: string) => {
    if (!memoT) return;
    run(async () => {
      await api(`/api/admin/members/${memoT.id}/memo`, { method: 'PUT', body: { memo } });
      setMemoId(null); setMemoDraft('');
      await members.reload();
    }, memo ? '메모를 저장했어요.' : '메모를 지웠어요.');
  };
  const delVals = {
    memberCount: allMembers.length, regCount, unregCount, mq, setMq: (e: any) => setMq(e.target.value),
    mNone: members.data !== null && memberRows.length === 0,
    mNoneText: mFilter === '미가입' && !q ? '미가입 캐릭터가 없어요. 전투력 동기화에서 명부에 없는 캐릭터가 나오면 여기에 자동으로 추가돼요.' : '조건에 맞는 문파원이 없어요.',
    mFilters: ([['전체', allMembers.length], ['가입', regCount], ['미가입', unregCount]] as [string, number][]).map(([label, n]) => {
      const on = mFilter === label;
      return { label, n, on: on ? 'true' : 'false', pick: () => { setMFilter(label); setMemoId(null); }, bg: on ? '#F2B84B' : 'transparent', fg: on ? '#101218' : '#B9B3A5', weight: on ? 700 : 500 };
    }),
    memoOn: !!memoT, memoName: memoT?.name ?? '', memoDraft, memoLen: memoDraft.length,
    memoInput: (e: any) => setMemoDraft(String(e.target.value).slice(0, 100)), memoCancel: () => setMemoId(null),
    memoClear: () => saveMemo(''), memoSave: (e: any) => { e?.preventDefault?.(); saveMemo(memoDraft.trim()); },
    delOpen: !!delT, delTarget: delT ?? { name: '' }, delTyped, delUnreg: !!delT?.unreg,
    delTitle: delT ? `${delT.name} ${delT.unreg ? '미가입 캐릭터를' : '문파원을'} 삭제할까요?` : '', delWho: delT?.unreg ? '캐릭터' : '문파원',
    delItems: delT ? (delT.unreg ? ([['전투력 동기화 기록', delT.syncs + '건'], ['포인트 ' + pt(delT.points) + 'P와 포인트 내역', ''], ['주간 포인트 적립 기록', ''], ['닉네임 이력', ''], ['운영진 메모', '']] as [string, string][]) : ([['전투력 동기화 기록', delT.syncs + '건'], ['포인트 ' + pt(delT.points) + 'P와 포인트 내역', ''], ['주간 포인트 적립 기록', ''], ['레이드 버스 신청 · 탑승 · 운행 기록', ''],
      ['도술 현황 · 캐릭터 이미지', ''], ['닉네임 이력', ''], ['로그인 계정 연결', '계정도 함께 삭제']] as [string, string][])).map(([label, n]) => ({ label, n })) : [],
    delInput: (e: any) => setDelTyped(e.target.value), delCancel: () => { setDelId(null); setDelTyped(''); },
    delConfirm: (e: any) => {
      e?.preventDefault?.();
      if (!delOk || !delT) return;
      run(async () => {
        await api(`/api/admin/members/${delT.id}`, { method: 'DELETE', body: { confirm: delTyped.trim() } });
        setDelId(null); setDelTyped(''); setDelDone(`${delT.name} ${delT.unreg ? '미가입 캐릭터의' : '문파원의'} 기록을 모두 삭제했어요.`);
        await Promise.all([members.reload(), matching.reload()]);
      });
    },
    delBlocked: !delOk || busy, delBtnBg: delOk ? '#E2604E' : '#2A2E3A', delBtnFg: delOk ? '#101218' : '#5A5E6B', delBtnCursor: delOk ? 'pointer' : 'not-allowed',
    delInputBorder: delOk ? '#E2604E' : '#4A5062', delDoneOn: !!delDone, delDone,
  };

  // ── 주간 포인트 ──
  const wk = weekly.data;
  const contents: any[] = wk?.contents ?? [];
  const wkRows: any[] = wk?.rows ?? [];
  const cur = contents.find((c) => c.name === wkView);
  const locked = !!wk?.confirmed;
  const roleColor = (r: any) => RANK_COLOR[r.roleLabel] ?? '#B9B3A5';
  const byPower = [...wkRows].sort((a, b) => a.place - b.place);
  const wkViews = [['전투력 적립', '1~50위'], ...contents.map((c) => [c.name, pt(c.points).replace(/\.?0+$/, '') + 'P']), ['합계', '']].map(([label, sub]) => {
    const on = wkView === label;
    return { label, sub, on: on ? 'true' : 'false', pick: () => { setWkView(label); setWkClipMsg(''); }, bg: on ? '#F2B84B' : 'transparent', fg: on ? '#101218' : '#B9B3A5', weight: on ? 700 : 500 };
  });
  const wkPowerRows = byPower.map((m) => ({ place: m.place, name: m.name, unreg: !!m.unreg, rank: m.roleLabel, rankColor: roleColor(m), power: fmt(m.power), pt: Number(m.powerPoints),
    ptColor: Number(m.powerPoints) ? '#F2B84B' : '#5A5E6B', sep: m.place > 1 && (m.place - 1) % 10 === 0 ? '#4A5062' : 'transparent', sepTop: 'none' }));
  const wkGuard = () => { if (locked) { toast('확정된 주는 바꿀 수 없습니다.', true); return false; } return true; };
  const wkCall = (path: string, opts: any) => api(`/api/admin/weekly/${wk.weekStart}/${path}`, opts).then((d) => weekly.setData(d)).catch((e) => { toast(errMsg(e), true); weekly.reload(); });
  // 결과 캡처 한 장 → 글자 읽기 → 콘텐츠별 이름 확인 → 1회차에 넣기
  const readShot = (file?: File) => {
    if (!file || !wkGuard()) return;
    setWkReading(true); setWkDrag(false); setWkClipMsg('');
    (async () => {
      const fd = new FormData();
      fd.append('image', await shrinkSync(file).catch(() => file), file.name || '붙여넣은 캡처.png');
      const d: any = await api(`/api/admin/weekly/${wk.weekStart}/capture/read`, { form: fd });
      setWkRead(d); setWkPicks({});
      const n = (d.contents ?? []).filter((x: any) => x.found).length;
      toast(n ? `캡처에서 콘텐츠 ${n}개를 읽었어요. 확인하고 넣어 주세요.` : '캡처에서 콘텐츠 이름을 찾지 못했어요.', !n);
    })().catch((e) => toast(errMsg(e), true)).finally(() => setWkReading(false));
  };
  const clipTo = (fn: (fs: File[]) => void) => async () => {
    try { const fs = await readClipboardImages('붙여넣은 캡처.png'); if (fs.length) fn(fs); else setWkClipMsg(CLIP_EMPTY); } catch { setWkClipMsg(CLIP_BLOCKED); }
  };
  const pickShot = (e: any) => { const f = Array.from((e.target.files ?? []) as File[])[0]; e.target.value = ''; if (f) readShot(f); };
  const firstCaps = contents.map((c) => ({ c, cap: (c.captures ?? [])[0] as any }));
  const latest = firstCaps.filter((x) => x.cap).sort((x, y) => String(y.cap.createdAt ?? '').localeCompare(String(x.cap.createdAt ?? '')))[0]?.cap;
  // 넣은 캡처 다시 보기: 가장 최근에 넣은 캡처에 들어 있던 콘텐츠만 '읽음'으로
  const reviewShot = () => {
    if (!latest) return;
    const picks: Record<string, string> = {};
    const cs = firstCaps.map(({ c, cap }) => {
      const same = !!cap && cap.fileId === latest.fileId && cap.fileName === latest.fileName && (cap.read?.raw ?? '') === (latest.read?.raw ?? '');
      const unknown = same ? (cap.read?.unknown ?? []) : [];
      unknown.forEach((u: any) => { picks[u.text] = u.accountId == null ? '-' : String(u.accountId); });
      return { key: c.key, name: c.name, found: same, names: same ? (cap.read?.names ?? []) : [], unknown: unknown.map((u: any) => ({ text: u.text, accountId: null })) };
    });
    setWkPicks(picks); setWkRead({ fileId: latest.fileId, fileName: latest.fileName, raw: latest.read?.raw ?? '', contents: cs, review: true });
  };
  const applyShot = () => {
    if (!wkRead || !wkGuard()) return;
    const found = (wkRead.contents ?? []).filter((x: any) => x.found);
    if (!found.length) return;
    const body = { fileId: wkRead.fileId ?? null, fileName: wkRead.fileName ?? '', raw: wkRead.raw ?? '',
      contents: found.map((x: any) => ({ key: x.key, accountIds: (x.names ?? []).map((n: any) => n.accountId),
        unknown: (x.unknown ?? []).map((u: any) => { const v = wkPicks[u.text]; return { text: u.text, accountId: v && v !== '-' ? Number(v) : null }; }) })) };
    run(async () => { weekly.setData(await api(`/api/admin/weekly/${wk.weekStart}/capture/apply`, { method: 'POST', body })); setWkRead(null); setWkPicks({}); },
      `1회차에 넣었어요 · 콘텐츠 ${found.length}개`);
  };
  const memberOpts = byPower.map((m) => ({ v: String(m.accountId), label: m.name }));
  const unknownLeft = (wkRead?.contents ?? []).filter((x: any) => x.found).flatMap((x: any) => x.unknown ?? []).filter((u: any) => !wkPicks[u.text] || wkPicks[u.text] === '-').length;
  const capState = wkReading ? 'reading' : wkRead ? 'preview' : latest ? 'applied' : 'none';
  const wkCap = {
    none: capState === 'none' && !locked, reading: capState === 'reading', preview: capState === 'preview', applied: capState === 'applied', lockedNone: capState === 'none' && locked,
    ring: capState === 'preview' ? '#8A7340' : '#2A2E3A',
    statusText: capState === 'reading' ? '읽는 중…' : capState === 'preview' ? '읽었어요 · 확인 후 넣기' : capState === 'applied' ? '1회차에 넣었어요' : '캡처 전 · 직접 표시도 돼요',
    statusColor: capState === 'reading' || capState === 'preview' ? '#8FA8FF' : capState === 'applied' ? '#4FC1A6' : '#F2B84B',
    dzBorder: wkDrag ? '#F2B84B' : '#8A7340', dzBg: wkDrag ? '#2A2620' : '#1A1D26',
    pick: pickShot, clip: clipTo((fs) => readShot(fs[0])),
    dragOver: (e: any) => { e.preventDefault(); if (!wkDrag) setWkDrag(true); }, dragLeave: () => setWkDrag(false),
    drop: (e: any) => { e.preventDefault(); const f = Array.from((e.dataTransfer.files ?? []) as File[]).find((x) => x.type.startsWith('image/')); if (f) readShot(f); else setWkDrag(false); },
    raw: wkRead?.raw || '(읽은 글자가 없어요)', fileName: wkRead?.fileName ?? '', hasUrl: !!wkRead?.fileId, url: wkRead?.fileId ? `/api/files/${wkRead.fileId}` : '',
    review: !!wkRead?.review, close: () => { setWkRead(null); setWkPicks({}); },
    rows: ((wkRead?.contents ?? []) as any[]).map((x: any) => {
      const names: string[] = (x.names ?? []).map((n: any) => n.name);
      const unknown = (x.unknown ?? []) as any[];
      return { name: x.name, nameFg: x.found ? '#EDE6D6' : '#8F8A7E', status: x.found ? `미참여 ${names.length + unknown.length}명` : '캡처에 없음', statusFg: x.found ? '#E2604E' : '#5A5E6B', names,
        unknown: unknown.map((u: any) => ({ text: u.text, value: wkPicks[u.text] ?? '', pick: (e: any) => { const v = e.target.value; setWkPicks((p) => ({ ...p, [u.text]: v })); },
          opts: [{ v: '', label: '누구인가요?' }, ...memberOpts, { v: '-', label: '빼기' }] })),
        empty: !x.found || (!names.length && !unknown.length), emptyText: x.found ? '없음 · 모두 참여' : '1회차 그대로 두고 직접 표시' };
    }),
    hasUnknown: unknownLeft > 0, unknownN: unknownLeft,
    foundN: (wkRead?.contents ?? []).filter((x: any) => x.found).length,
    applyLabel: (wkRead?.contents ?? []).some((x: any) => x.found) ? `1회차에 넣기 · 콘텐츠 ${(wkRead?.contents ?? []).filter((x: any) => x.found).length}개` : '읽은 콘텐츠가 없어요',
    apply: applyShot, reviewShot,
    appliedUrl: latest?.fileId ? `/api/files/${latest.fileId}` : '', appliedHasUrl: !!latest?.fileId,
    summary: firstCaps.map(({ c, cap }) => ({ name: c.name, n: cap ? `미참여 ${byPower.filter((m) => m.contents?.[c.key]?.marks?.[0] === 'out').length}명` : '캡처에 없음', fg: cap ? '#EDE6D6' : '#8F8A7E', border: cap ? '#2F5A4E' : '#2A2E3A' })),
  };
  let wkPasteTo: ((fs: File[]) => void) | null = null;
  if (cur && !locked && !wkReading) wkPasteTo = (fs) => readShot(fs[0]);
  const wkC = cur ? (() => {
    const c = cur;
    const n: number = c.attempts;
    const caps: any[] = c.captures ?? [];
    const cards = Array.from({ length: n }, (_, i) => {
      const outs = byPower.filter((m) => m.contents?.[c.key]?.marks?.[i] === 'out').map((m) => m.name);
      let tag: string, tagFg: string, desc: string;
      if (i > 0) { tag = '직접 표시'; tagFg = '#8FA8FF'; desc = `${i + 1}회차는 캡처가 없어요. 기본은 모두 참여예요. 아래 명단에서 ${i + 1}번 칸을 눌러 미참여를 표시하세요.`; }
      else if (caps[0]) { tag = '캡처로 넣음'; tagFg = '#4FC1A6'; desc = '1회차 결과 캡처에서 읽었어요. 틀린 칸은 아래 명단에서 바꾸세요.'; }
      else { tag = '직접 표시'; tagFg = '#8FA8FF'; desc = '위에 결과 캡처를 넣거나, 아래 명단에서 1번 칸을 눌러 직접 표시하세요. 기본은 모두 참여예요.'; }
      return { label: n > 1 ? (i + 1) + '회차' : '결과', tag, tagFg, desc, outs, outN: outs.length, noOuts: !outs.length };
    });
    const rows = byPower.map((m) => {
      const x = m.contents?.[c.key] ?? { marks: [], attended: n, attempts: n, points: c.points };
      const full = x.attended === x.attempts; const zero = x.attended === 0;
      return { name: m.name, unreg: !!m.unreg, rank: m.roleLabel, rankColor: roleColor(m), pt: pt(x.points), frac: `${x.attended}/${x.attempts}회`, ptColor: zero ? '#5A5E6B' : full ? '#F2B84B' : '#EDE6D6',
        bg: zero ? '#14161C' : '#1A1D26', border: zero ? '#2A2E3A' : '#3A3F4D', fg: zero ? '#8F8A7E' : '#EDE6D6', full, zero, _pt: Number(x.points),
        marks: (x.marks as string[]).map((k, i) => { const [t, short, bg, border, fg, bs] = MARK[k] ?? MARK.in;
          return { num: i + 1, short, bg, border, fg, borderStyle: bs, label: `${m.name} ${i + 1}회차 ${t}${locked ? '' : ' · 눌러서 바꾸기'}`, disabled: locked, cursor: locked ? 'default' : 'pointer',
            toggle: () => { if (!wkGuard()) return; wkCall('absence', { method: 'PUT', body: { accountId: m.accountId, content: c.key, attempt: i + 1, absent: k !== 'out' } }); } }; }) };
    });
    const pLabel = pt(c.points).replace(/\.?0+$/, '');
    return { name: c.name, pLabel, retry: c.retry, noRetry: !c.retry, cards, cardCols: n, rows, locked,
      desc: c.retry ? '재도전이 가능해 한 주에 최대 3번까지 참여할 수 있어요. 문파가 도전한 횟수를 고르세요.' : '한 주에 한 번 열리는 콘텐츠예요.',
      attemptOpts: [1, 2, 3].map((k) => { const on = k === n;
        return { label: k + '회', on: on ? 'true' : 'false', bg: on ? '#F2B84B' : 'transparent', fg: on ? '#101218' : '#B9B3A5', weight: on ? 700 : 500,
          pick: () => { if (on || !wkGuard()) return; wkCall('attempts', { method: 'PUT', body: { content: c.key, attempts: k } }); } }; }),
      hasPending: !caps[0] && !locked, pendingText: '1회차 결과 캡처를 아직 넣지 않았어요. 캡처 없이 명단에서 1번 칸을 눌러 직접 표시해도 돼요.',
      clipMsgOn: !!wkClipMsg, clipMsg: wkClipMsg,
      fullN: rows.filter((r) => r.full).length, partN: rows.filter((r) => !r.full && !r.zero).length, zeroN: rows.filter((r) => r.zero).length,
      sum: pt(sum(rows.map((r) => r._pt))), canReset: !!caps[0] && !locked,
      resetAll: () => { if (!caps[0] || !wkGuard()) return; run(async () => { weekly.setData(await api(`/api/admin/weekly/${wk.weekStart}/reset/${c.key}`, { method: 'POST' })); }, '1회차를 캡처대로 되돌렸어요.'); } };
  })() : { name: '', pLabel: '', rows: [], cards: [], attemptOpts: [], cardCols: 1, locked: true, canReset: false, resetAll: () => {} };
  pasteTo.current = tab === '전투력 동기화' ? (fs) => addFiles(fs) : tab === '주간 포인트 적립' ? wkPasteTo : null;
  const totals = [...byPower].sort((a, b) => Number(b.total) - Number(a.total) || a.place - b.place);
  const wkTotalRows = totals.map((m, i) => ({ place: i + 1, name: m.name, unreg: !!m.unreg, rank: m.roleLabel, rankColor: roleColor(m), powerPt: Number(m.powerPoints), bus: pt(m.busPoints), total: pt(m.total),
    cells: contents.map((c) => { const x = Number(m.contents?.[c.key]?.points ?? 0); return { v: pt(x), fg: !x ? '#5A5E6B' : x < Number(c.points) ? '#E8A25C' : '#B9B3A5' }; }),
    medalBg: i < 3 ? MEDAL[i][0] : 'transparent', medalFg: i < 3 ? MEDAL[i][1] : '#8F8A7E' }));
  const grand = round2(sum(totals.map((m) => Number(m.total))));
  const payNow = round2(sum(totals.map((m) => Number(m.total) - Number(m.busPoints))));
  const shiftWeek = (days: number) => {
    if (!wk) return;
    const d = new Date(wk.weekStart + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days);
    setWeekStart(d.toISOString().slice(0, 10));
  };
  const weeklyVals = {
    tabWeekly: tab === '주간 포인트 적립',
    wkPeriod: wk ? `${mdDowHm(wk.begin)} – ${mdDowHm(wk.end)}` : '불러오는 중…',
    wkStatus: !wk ? '' : wk.confirmed ? `확정됨 · ${mdDowHm(wk.confirmedAt)}` : wk.ended ? '마감 · 확정 전' : '집계 중 · 마감 전',
    wkViews, wkIsPower: wkView === '전투력 적립', wkIsContent: !!cur, wkIsTotal: wkView === '합계',
    wkTiers: (wk?.tiers ?? []).map(([a, b, p]: number[]) => ({ label: a + '~' + b + '위', p })), wkPowerRows, wkC, wkCap,
    wkContentHeads: contents.map((c) => c.name), wkTotalRows, wkGrand: pt(grand), wkMemberCount: wkRows.length,
    prevWeek: () => shiftWeek(-7), nextWeek: () => shiftWeek(7),
    atLatest: !wk || new Date(wk.begin).getTime() + 7 * DAY > Date.now(),
    wkLocked: !wk || locked || !wk.ended || busy,
    confirmLabel: !wk ? '주간 포인트 확정' : locked ? '확정 완료' : wk.ended ? '주간 포인트 확정' : '마감 후 확정 가능',
    confirmWeek: () => {
      if (!wk || !confirm(`이 주 포인트를 확정하고 지급합니다 (전투력 + 콘텐츠 ${pt(payNow)}P). 확정 후에는 바꿀 수 없습니다.`)) return;
      run(async () => { await api(`/api/admin/weekly/${wk.weekStart}/confirm`, { method: 'POST' }); await weekly.reload(); }, '확정했습니다.');
    },
  };

  // ── 포인트 조정 ──
  const plogRows = (plog.data ?? []).map((l) => ({
    date: md(l.at), who: l.who, unreg: !!l.unreg, delta: (l.amount > 0 ? '+' : '−') + pt(Math.abs(l.amount)), color: l.amount > 0 ? '#4FC1A6' : '#E2604E',
    text: l.type === 'MANUAL' ? `${l.reason}${l.by ? ' · 처리 ' + l.by : ''}` : TX_TEXT[l.type] ? `${TX_TEXT[l.type]}${l.reason ? ' · ' + l.reason : ''}` : l.reason,
  }));
  const pointVals = {
    pf, setPf: (k: string, val: string) => setPfState({ ...pf, [k]: val }),
    pointMembers: (members.data ?? []).filter((m) => !m.unreg).map((m) => ({ id: String(m.id), label: `${m.name} (${pt(m.points)}P)` })),
    pointUnreg: (members.data ?? []).filter((m) => m.unreg).map((m) => ({ id: String(m.id), label: `${m.name} · 미가입 (${pt(m.points)}P)` })),
    plog: plogRows, plogEmpty: plog.data !== null && plogRows.length === 0,
    applyPoint: () => {
      const amount = round2(Number(pf.amount));
      if (!pf.accountId) return toast('대상 문파원을 골라 주세요.', true);
      if (!amount || amount <= 0) return toast('포인트를 0.01 이상으로 적어 주세요.', true);
      if (Math.abs(Number(pf.amount) - amount) > 1e-9) return toast('포인트는 소수점 둘째 자리까지 적을 수 있습니다.', true);
      if (!pf.reason.trim()) return toast('사유를 적어 주세요.', true);
      run(async () => {
        await api('/api/admin/points', { body: { accountId: Number(pf.accountId), amount: pf.sign === '-' ? -amount : amount, reason: pf.reason.trim() } });
        setPfState({ ...pf, reason: '' });
        await Promise.all([plog.reload(), members.reload()]);
        if (Number(pf.accountId) === me.id) await refresh();
      }, '적용했습니다.');
    },
  };

  // ── 콘텐츠 참여 관리 ──
  const pd = part.data;
  const alertN = part.data ? Number(part.data.flaggedCount) : Number(me.participationAlert ?? 0);
  const P_CELL: Record<string, [string, string, string, string, string]> = { o: ['참', '#16302A', '#4FC1A6', '#2F5A4E', '참여'], x: ['미', '#3A1F1C', '#F08A7C', '#6A2E28', '미참'],
    '-': ['–', 'transparent', '#5A5E6B', '#2A2E3A', '기록 없음'], ' ': ['', 'transparent', '#5A5E6B', '#22252E', '가입 전'] };
  const pContents: any[] = pd?.contents ?? [];
  const pWeeks: string[] = (pd?.weeks ?? []).map((w: any) => w.label);
  const pAll: any[] = pd?.rows ?? [];
  const pFlagged = pAll.filter((r) => r.flagged.length);
  const pRows = pAll.filter((r) => pFilter === '전체' || (r.flagged.length && (pContent === '전체' || r.flagged.includes(pContent)))).map((r) => ({
    name: r.name, unreg: !!r.unreg, rank: r.roleLabel, rankColor: RANK_COLOR[r.roleLabel] ?? '#B9B3A5', cardBorder: r.flagged.length ? '#6A2E28' : '#2A2E3A',
    cs: pContents.map((c) => { const w: string = r.weeks[c.key] ?? ''; const st: number = r.streaks[c.key] ?? 0; const fl = r.flagged.includes(c.key);
      return { name: c.name, flagged: fl, streak: st, box: fl ? '#6A2E28' : 'transparent', boxBg: fl ? '#221412' : 'transparent', nameColor: fl ? '#F08A7C' : '#B9B3A5',
        cells: w.split('').map((ch, wi) => { const k = P_CELL[ch] ?? P_CELL[' ']; return { t: k[0], bg: k[1], fg: k[2], border: k[3], tip: `${pWeeks[wi] ?? ''} 주간 · ${k[4]}` }; }) }; }),
  }));
  const partVals = {
    tabPart: tab === '콘텐츠 참여 관리', absNeed: alertN, absBanner: alertN > 0 && tab !== '콘텐츠 참여 관리',
    absGo: () => { setTab('콘텐츠 참여 관리'); setPFilter('2주 연속 미참'); },
    absBasis: pd ? (pd.basis ?? '') : '', absNoWeeks: !!pd && !pWeeks.length, absWeeks: pWeeks.join(' · '),
    absFilters: ([['2주 연속 미참', pFlagged.length], ['전체', pAll.length]] as [string, number][]).map(([label, n]) => { const on = pFilter === label;
      return { label, n, on: on ? 'true' : 'false', pick: () => setPFilter(label), bg: on ? (label === '전체' ? '#F2B84B' : '#E2604E') : 'transparent', fg: on ? '#101218' : '#B9B3A5', weight: on ? 700 : 500 }; }),
    absShowContents: pFilter !== '전체',
    absContents: [{ key: '전체', name: '전체' }, ...pContents].map((c) => { const on = pContent === c.key; const n = c.key === '전체' ? pFlagged.length : pFlagged.filter((r) => r.flagged.includes(c.key)).length;
      return { label: c.name, n, on: on ? 'true' : 'false', pick: () => setPContent(c.key), bg: on ? '#EDE6D6' : 'transparent', fg: on ? '#101218' : '#EDE6D6', border: on ? '#EDE6D6' : '#4A5062', weight: on ? 700 : 400 }; }),
    absLegend: ['o', 'x', '-', ' '].map((c) => ({ t: P_CELL[c][0], bg: P_CELL[c][1], fg: P_CELL[c][2], border: P_CELL[c][3], label: P_CELL[c][4] })),
    absHeads: pContents.map((c) => ({ name: c.name, weeks: pWeeks.join(' · ') })), absRows: pRows, absLoading: isAdmin && tab === '콘텐츠 참여 관리' && !pd,
    absNone: !!pd && pWeeks.length > 0 && !pRows.length, absNoneText: pFilter === '전체' ? '문파원이 없어요.' : '2주 연속 미참한 문파원이 없어요.',
  };

  const tabOf = (label: Tab) => {
    const badge = label === '기록 매칭' ? (chars.length ? String(chars.length) : '') : label === '가입 신청' ? (pendingCount ? String(pendingCount) : '') : label === '콘텐츠 참여 관리' ? (alertN ? String(alertN) : '') : '';
    const on = label === tab;
    return { label, badge, selected: on ? 'true' : 'false', pick: () => setTab(label), line: on ? '#F2B84B' : 'transparent', fg: on ? '#EDE6D6' : '#8F8A7E', weight: on ? 700 : 500, badgeColor: label === '콘텐츠 참여 관리' ? '#F08A7C' : '#F2B84B',
      mBorder: on ? '#F2B84B' : '#2A2E3A', mBg: on ? '#2A2620' : '#1A1D26', mFg: on ? '#F2B84B' : '#B9B3A5' };
  };
  const tabs = TABS.map(tabOf);
  const mTabs = M_TABS.map(tabOf);

  const emptySkill = {
    legend: LV_LEGEND, btLegend: BT_LEGEND, skillViews: [], viewLevel: false, viewBreak: false, groupCols: [], styleCols: [], levelRows: [], styleAvg: [], styleHigh: [],
    levelSortOpts: [], sortLevel: () => {}, typePicker: [], type: { n: '', tag: '', desc: '', gd: '' }, typeCols: [], typeRows: [], typeOwnCount: [], typeBtAvg: [],
    typeAvgBt: '–', typeAvgLv: '–', typeOwners: 0, typeHidden: '', typeSortOpts: [], sortType: () => {}, noInput: 0, viewFilter: false,
  };

  const v: any = {
    dbUsage: stats.data ? (() => {
      const mb = (b: number) => (b / 1024 / 1024).toFixed(b < 100 * 1024 * 1024 ? 1 : 0);
      const pct = Math.round((stats.data.dbBytes / stats.data.limitBytes) * 100);
      return { text: `DB 사용량 ${mb(stats.data.dbBytes)}MB / ${mb(stats.data.limitBytes)}MB (${pct}%) · 이미지 ${mb(stats.data.imageBytes)}MB`
        + (pct >= 80 ? ' · 무료 한도에 가까워요. 오래된 캡처를 정리하거나 보관 기간을 줄여 주세요.' : ''), color: pct >= 80 ? '#E2604E' : '#8F8A7E' };
    })() : null,
    role: roleName(me), isAdmin, denied: !isAdmin, tabs, mTabs, tabTitle: tab, ...partVals, matchView, matchViews: ([['미연결 기록', chars.length], ['캐릭터 없는 회원', accs.length]] as [string, number][]).map(([label, n]) => { const on = matchView === label;
      return { label, n, on: on ? 'true' : 'false', pick: () => setMatchView(label), bg: on ? '#F2B84B' : 'transparent', fg: on ? '#101218' : '#B9B3A5', weight: on ? 700 : 500 }; }),
    tabApply: tab === '가입 신청', tabRole: tab === '문파원 관리', tabPoint: tab === '포인트 조정', tabSync: tab === '전투력 동기화', tabMatch: tab === '기록 매칭', tabSkill: tab === '도술 현황',
    apps: appRows, appsEmpty: apps.data !== null && appRows.length === 0,
    members: memberRows, ...delVals,
    unlinked, unlinkedCount: chars.length, unlinkedEmpty: matching.data !== null && chars.length === 0, accounts, accountOpts,
    ...(skillVals ?? emptySkill),
    ...syncVals, ...weeklyVals, ...pointVals, busy,
  };
  return (
    <>
      <AdminView v={v} />
      {costOpen ? <CostNotice count={files.length} onCancel={() => setCostOpen(false)} onConfirm={() => { setCostOpen(false); doExtract(); }} /> : null}
    </>
  );
}
