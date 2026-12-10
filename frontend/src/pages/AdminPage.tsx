/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState, type ChangeEvent, type DragEvent } from 'react';
import AdminView from '../views/AdminView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { api, errMsg } from '../lib/api';
import { shrinkSync } from '../lib/image';
import { fmt, md, mdDowHm, RANK_COLOR, ymd, hm } from '../lib/fmt';
import { asset, BT_LEGEND, btTone, GROUPS, levelTone, LV_LEGEND, useCatalog, type Style } from '../lib/skills';
import { PageMessage, Shell, toast } from '../components/ui';
import CostNotice from '../components/CostNotice';

const TABS = ['전투력 동기화', '기록 매칭', '도술 현황', '가입 신청', '문파원 권한', '주간 포인트 적립', '포인트 조정'] as const;
type Tab = (typeof TABS)[number];

const ROLE_OPTS: [string, string][] = [['문주', 'MASTER'], ['부문주', 'VICE_MASTER'], ['기사', 'DRIVER'], ['문파원', 'MEMBER']];
const TX_TEXT: Record<string, string> = { BUS_RIDE: '버스 탑승 (자동)', BUS_REFUND: '버스 탑승 취소 · 환불 (자동)', BUS_DRIVE: '버스 운행 완료 (자동)', WEEKLY: '주간 포인트 (자동)' };
const MEDAL = [['#F2B84B', '#101218'], ['#C3CBD6', '#101218'], ['#C98A5A', '#101218']];
const DAY = 86400000;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export default function AdminPage() {
  const { me, refresh } = useAuth();
  const isAdmin = !!me?.isAdmin;
  const [tab, setTab] = useState<Tab>('전투력 동기화');
  const [busy, setBusy] = useState(false);
  const [costOpen, setCostOpen] = useState(false);

  const apps = useApi<any[]>(isAdmin ? '/api/admin/applications' : null);
  const stats = useApi<any>(isAdmin ? '/api/admin/stats' : null);
  const matching = useApi<any>(isAdmin ? '/api/admin/matching' : null);
  const sync = useApi<any>(isAdmin && tab === '전투력 동기화' ? '/api/admin/sync' : null);
  const members = useApi<any[]>(isAdmin && (tab === '문파원 권한' || tab === '포인트 조정') ? '/api/admin/members' : null);
  const skills = useApi<any[]>(isAdmin && tab === '도술 현황' ? '/api/admin/skills' : null);
  const plog = useApi<any[]>(isAdmin && tab === '포인트 조정' ? '/api/admin/points' : null);
  const [weekStart, setWeekStart] = useState<string | null>(null);
  const weekly = useApi<any>(isAdmin && tab === '주간 포인트 적립' ? '/api/admin/weekly' + (weekStart ? `?weekStart=${weekStart}` : '') : null);
  const catalog = useCatalog();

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
  const [pf, setPfState] = useState({ accountId: '', sign: '+', amount: '10', reason: '' });

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true);
    try { await fn(); if (ok) toast(ok); } catch (e) { toast(errMsg(e), true); } finally { setBusy(false); }
  };

  // ── 도술 현황 (시안 로직 그대로) ──
  const skillVals = useMemo(() => {
    if (!catalog || !skills.data) return null;
    const STYLES: Style[] = catalog.styles;
    const SK = skills.data.map((r: any) => ({ name: r.name, p: r.power, date: r.savedAt, lv: r.savedAt ? (r.styles as Record<string, number>) : null, bt: r.skills as Record<string, number> }));
    const inputs = SK.filter((r) => r.lv);
    const lvOf = (r: any, n: string) => (r.lv ? r.lv[n] || 0 : null);
    const ownedIn = (r: any, s: Style) => s.skills.filter((k) => k.key in r.bt).length;
    const firstOf = GROUPS.map((g) => STYLES.find((s) => s.group === g)?.name);
    const sep = (n: string) => (firstOf.includes(n) ? '1px solid #2A2E3A' : '0');
    const ls = levelSort;
    const isStyle = (n: string) => STYLES.some((s) => s.name === n);
    const levelSorted = [...SK].sort((a, b) => (ls === '이름순' ? a.name.localeCompare(b.name, 'ko') : isStyle(ls) ? (lvOf(b, ls) ?? -1) - (lvOf(a, ls) ?? -1) : b.p - a.p));
    const old = (iso: string | null) => !!iso && Date.now() - new Date(iso).getTime() > 30 * DAY;
    const levelRows = levelSorted.map((r) => ({
      name: r.name, power: fmt(r.p), date: r.lv ? md(r.date) : '미입력', dateColor: old(r.date) ? '#E2604E' : '#8F8A7E',
      cells: STYLES.map((s) => {
        const v = lvOf(r, s.name); const [bg, fg] = levelTone(v); const k = ownedIn(r, s);
        return { bg, fg, sep: sep(s.name), colBg: s.name === ls ? '#161922' : 'transparent', text: v === null ? '·' : v === 0 ? '–' : v, sub: v === null || !k ? '' : k + '개',
          tip: r.name + ' · ' + s.name + ' · ' + (v === null ? '미입력' : 'Lv ' + v + ' · 보유 ' + k + '개') };
      }),
    }));
    const styleAvg = STYLES.map((s) => { const xs = inputs.map((r) => r.lv![s.name] || 0).filter((v) => v > 0); return xs.length ? Math.round(sum(xs) / xs.length) : '–'; });
    const styleHigh = STYLES.map((s) => inputs.filter((r) => (r.lv![s.name] || 0) >= 40).length + '명');
    const groupCols = GROUPS.map((g) => ({ label: g, span: String(STYLES.filter((s) => s.group === g).length) }));
    const styleCols = STYLES.map((s) => ({ name: s.name, glyph: asset(s.glyph), sep: sep(s.name), fg: s.name === ls ? '#F2B84B' : '#8F8A7E', weight: s.name === ls ? 700 : 500 }));
    const levelSortOpts = ['전투력순', '이름순', ...STYLES.map((s) => s.name)].map((v) => ({ value: v, label: isStyle(v) ? v + ' 레벨 높은 순' : v, selected: v === ls }));
    const skillViews = ['전체 강화 리스트', '도술 타입별 돌파 리스트'].map((label) => {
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
    const typeSorted = [...owners].sort((a, b) => (ts === '보유 수순' ? ownedIn(b, type) - ownedIn(a, type) : ts === '전투력순' ? b.p - a.p : (b.lv![tn] || 0) - (a.lv![tn] || 0)));
    const typeCols = type.skills.map((k) => ({ name: k.name, icon: asset(k.icon) }));
    const typeRows = typeSorted.map((r) => ({
      name: r.name, power: fmt(r.p), lv: r.lv![tn] || '–', owned: ownedIn(r, type) + '/' + type.skills.length,
      cells: type.skills.map((k) => {
        const has = k.key in r.bt; const v = has ? r.bt[k.key] : 0; const [bg, fg] = has ? btTone(v) : ['transparent', '#5A5E6B'];
        return { bg, fg, text: has ? v : '·', tip: r.name + ' · ' + k.name + ' · ' + (has ? '돌파 ' + v : '미보유') };
      }),
    }));
    const typeOwnCount = type.skills.map((k) => owners.filter((r) => k.key in r.bt).length + '명');
    const typeBtAvg = type.skills.map((k) => { const xs = owners.filter((r) => k.key in r.bt).map((r) => r.bt[k.key]); return xs.length ? (sum(xs) / xs.length).toFixed(1) : '–'; });
    const allBt = owners.flatMap((r) => type.skills.filter((k) => k.key in r.bt).map((k) => r.bt[k.key]));
    const lvs = owners.map((r) => r.lv![tn] || 0).filter((v) => v > 0);
    const hiddenN = inputs.length - owners.length;
    return {
      legend: LV_LEGEND, btLegend: BT_LEGEND, skillViews, viewLevel: skillView === '전체 강화 리스트', viewBreak: skillView === '도술 타입별 돌파 리스트',
      groupCols, styleCols, levelRows, styleAvg, styleHigh, levelSortOpts, sortLevel: (e: ChangeEvent<HTMLSelectElement>) => setLevelSort(e.target.value),
      typePicker, type: { n: type.name, tag: type.tagline, desc: type.desc, gd: asset(type.glyphDark) }, typeCols, typeRows, typeOwnCount, typeBtAvg,
      typeAvgBt: allBt.length ? (sum(allBt) / allBt.length).toFixed(1) : '–', typeAvgLv: lvs.length ? Math.round(sum(lvs) / lvs.length) : '–',
      typeOwners: owners.length, typeHidden: hiddenN ? ' (이 계열 도술이 없는 ' + hiddenN + '명 숨김)' : '',
      typeSortOpts: ['계열 Lv순', '보유 수순', '전투력순'].map((v) => ({ value: v, label: v, selected: v === ts })),
      sortType: (e: ChangeEvent<HTMLSelectElement>) => setTypeSort(e.target.value), noInput: SK.filter((r) => !r.lv).length,
    };
  }, [catalog, skills.data, levelSort, skillView, typeStyle, typeSort]);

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
  const addFiles = (list: FileList | null) => {
    const add = Array.from(list ?? []).filter((f) => f.type.startsWith('image/')).map((file) => ({ file, url: URL.createObjectURL(file) }));
    setFiles((cur) => [...cur, ...add]); setDragging(false);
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
  const syncVals = {
    shots, syncRows: rowsOut, summary, hasDraft: !!draft, checkedCount: rowsOut.filter((r) => r.checked).length, busy,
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
  const accounts = accs.map((a, i) => ({ ...accountOpts[i], hint: a.hint ? `비슷한 기록: ${a.hint}${a.hintTaken ? ' (이미 다른 계정과 연결됨) · 운영진 확인 필요' : ''}` : '비슷한 기록 없음',
    hintColor: !a.hint ? '#8F8A7E' : a.hintTaken ? '#E2604E' : '#8FA8FF' }));

  // ── 문파원 권한 ──
  const memberRows = (members.data ?? []).map((m) => ({
    name: m.name, power: fmt(m.power), points: m.points,
    opts: m.role === 'SUPER'
      ? [{ label: '관리자', on: 'true', pick: () => toast('관리자 권한은 화면에서 바꿀 수 없습니다.', true), bg: RANK_COLOR['관리자'], fg: '#101218', border: RANK_COLOR['관리자'] }]
      : ROLE_OPTS.map(([label, code]) => {
        const on = m.role === code;
        return { label, on: on ? 'true' : 'false', bg: on ? RANK_COLOR[label] : 'transparent', fg: on ? '#101218' : '#8F8A7E', border: on ? RANK_COLOR[label] : '#2A2E3A',
          pick: () => { if (on) return; run(async () => { await api(`/api/admin/members/${m.id}/role`, { method: 'PUT', body: { role: code } }); await members.reload(); if (m.id === me.id) await refresh(); }, `${m.name} → ${label}`); } };
      }),
  }));

  // ── 주간 포인트 ──
  const wk = weekly.data;
  const contents: any[] = wk?.contents ?? [];
  const wkRows: any[] = wk?.rows ?? [];
  const cur = contents.find((c) => c.name === wkView);
  const locked = !!wk?.confirmed;
  const roleColor = (r: any) => RANK_COLOR[r.roleLabel] ?? '#B9B3A5';
  const byPower = [...wkRows].sort((a, b) => a.place - b.place);
  const wkViews = [['전투력 적립', '1~50위'], ...contents.map((c) => [c.name, c.points + 'P']), ['합계', '']].map(([label, sub]) => {
    const on = wkView === label;
    return { label, sub, on: on ? 'true' : 'false', pick: () => setWkView(label), bg: on ? '#F2B84B' : 'transparent', fg: on ? '#101218' : '#B9B3A5', weight: on ? 700 : 500 };
  });
  const wkPowerRows = byPower.map((m) => ({ place: m.place, name: m.name, rank: m.roleLabel, rankColor: roleColor(m), power: fmt(m.power), pt: m.powerPoints,
    ptColor: m.powerPoints ? '#F2B84B' : '#5A5E6B', sep: m.place > 1 && (m.place - 1) % 10 === 0 ? '#4A5062' : 'transparent', sepTop: 'none' }));
  const setAbsent = (m: any, key: string, absent: boolean) => {
    if (locked) return toast('확정된 주는 바꿀 수 없습니다.', true);
    weekly.setData({ ...wk, rows: wkRows.map((r) => (r.accountId === m.accountId ? { ...r, attend: { ...r.attend, [key]: !absent } } : r)) });
    api(`/api/admin/weekly/${wk.weekStart}/absence`, { method: 'PUT', body: { accountId: m.accountId, content: key, absent } })
      .then((d) => weekly.setData(d)).catch((e) => { toast(errMsg(e), true); weekly.reload(); });
  };
  const wkC = cur ? (() => {
    const rows = byPower.map((m) => {
      const out = !m.attend[cur.key];
      return { name: m.name, rank: m.roleLabel, rankColor: roleColor(m), checked: out ? 'false' : 'true', label: m.name + ' ' + cur.name + ' 참여', toggle: () => setAbsent(m, cur.key, !out),
        bg: out ? '#14161C' : '#1A1D26', border: out ? '#2A2E3A' : '#3A3F4D', fg: out ? '#8F8A7E' : '#EDE6D6', pt: out ? 0 : cur.points, ptColor: out ? '#5A5E6B' : '#F2B84B',
        track: out ? '#3A3E4A' : '#4FC1A6', knob: out ? 3 : 21, state: out ? '미참여' : '참여', stateColor: out ? '#E2604E' : '#4FC1A6' };
    });
    const outCount = rows.filter((r) => r.checked === 'false').length;
    return { name: cur.name, p: cur.points, rows, outCount, inCount: rows.length - outCount, sum: (rows.length - outCount) * cur.points,
      resetAll: () => { if (locked) return; run(async () => { weekly.setData(await api(`/api/admin/weekly/${wk.weekStart}/reset/${cur.key}`, { method: 'POST' })); }); } };
  })() : { name: '', p: 0, rows: [], outCount: 0, inCount: 0, sum: 0, resetAll: () => {} };
  const totals = byPower.map((m) => {
    const cells = contents.map((c) => (m.attend[c.key] ? c.points : 0));
    return { m, cells, total: m.powerPoints + sum(cells) + m.busPoints };
  }).sort((a, b) => b.total - a.total || a.m.place - b.m.place);
  const wkTotalRows = totals.map((r, i) => ({ place: i + 1, name: r.m.name, rank: r.m.roleLabel, rankColor: roleColor(r.m), powerPt: r.m.powerPoints, bus: r.m.busPoints, total: r.total,
    cells: r.cells.map((v) => ({ v, fg: v ? '#B9B3A5' : '#5A5E6B' })), medalBg: i < 3 ? MEDAL[i][0] : 'transparent', medalFg: i < 3 ? MEDAL[i][1] : '#8F8A7E' }));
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
    wkTiers: (wk?.tiers ?? []).map(([a, b, p]: number[]) => ({ label: a + '~' + b + '위', p })), wkPowerRows, wkC,
    wkContentHeads: contents.map((c) => c.name), wkTotalRows, wkGrand: sum(totals.map((r) => r.total)), wkMemberCount: wkRows.length,
    prevWeek: () => shiftWeek(-7), nextWeek: () => shiftWeek(7),
    atLatest: !wk || new Date(wk.begin).getTime() + 7 * DAY > Date.now(),
    wkLocked: !wk || locked || !wk.ended || busy,
    confirmLabel: !wk ? '주간 포인트 확정' : locked ? '확정 완료' : wk.ended ? '주간 포인트 확정' : '마감 후 확정 가능',
    confirmWeek: () => {
      if (!wk || !confirm(`이 주 포인트를 확정하고 지급합니다 (전투력 + 콘텐츠 ${sum(totals.map((r) => r.total - r.m.busPoints))}P). 확정 후에는 바꿀 수 없습니다.`)) return;
      run(async () => { await api(`/api/admin/weekly/${wk.weekStart}/confirm`, { method: 'POST' }); await weekly.reload(); }, '확정했습니다.');
    },
  };

  // ── 포인트 조정 ──
  const plogRows = (plog.data ?? []).map((l) => ({
    date: md(l.at), who: l.who, delta: (l.amount > 0 ? '+' : '−') + Math.abs(l.amount), color: l.amount > 0 ? '#4FC1A6' : '#E2604E',
    text: l.type === 'MANUAL' ? `${l.reason}${l.by ? ' · 처리 ' + l.by : ''}` : TX_TEXT[l.type] ? `${TX_TEXT[l.type]}${l.reason ? ' · ' + l.reason : ''}` : l.reason,
  }));
  const pointVals = {
    pf, setPf: (k: string, val: string) => setPfState({ ...pf, [k]: val }),
    pointMembers: (members.data ?? []).map((m) => ({ id: String(m.id), label: `${m.name} (${m.points}P)` })),
    plog: plogRows, plogEmpty: plog.data !== null && plogRows.length === 0,
    applyPoint: () => {
      const amount = Math.floor(Number(pf.amount));
      if (!pf.accountId) return toast('대상 문파원을 골라 주세요.', true);
      if (!amount || amount < 1) return toast('포인트를 1 이상으로 적어 주세요.', true);
      if (!pf.reason.trim()) return toast('사유를 적어 주세요.', true);
      run(async () => {
        await api('/api/admin/points', { body: { accountId: Number(pf.accountId), amount: pf.sign === '-' ? -amount : amount, reason: pf.reason.trim() } });
        setPfState({ ...pf, reason: '' });
        await Promise.all([plog.reload(), members.reload()]);
        if (Number(pf.accountId) === me.id) await refresh();
      }, '적용했습니다.');
    },
  };

  const tabs = TABS.map((label) => {
    const badge = label === '기록 매칭' ? (chars.length ? String(chars.length) : '') : label === '가입 신청' ? (pendingCount ? String(pendingCount) : '') : '';
    const on = label === tab;
    return { label, badge, selected: on ? 'true' : 'false', pick: () => setTab(label), line: on ? '#F2B84B' : 'transparent', fg: on ? '#EDE6D6' : '#8F8A7E', weight: on ? 700 : 500 };
  });

  const emptySkill = {
    legend: LV_LEGEND, btLegend: BT_LEGEND, skillViews: [], viewLevel: false, viewBreak: false, groupCols: [], styleCols: [], levelRows: [], styleAvg: [], styleHigh: [],
    levelSortOpts: [], sortLevel: () => {}, typePicker: [], type: { n: '', tag: '', desc: '', gd: '' }, typeCols: [], typeRows: [], typeOwnCount: [], typeBtAvg: [],
    typeAvgBt: '–', typeAvgLv: '–', typeOwners: 0, typeHidden: '', typeSortOpts: [], sortType: () => {}, noInput: 0,
  };

  const v: any = {
    dbUsage: stats.data ? (() => {
      const mb = (b: number) => (b / 1024 / 1024).toFixed(b < 100 * 1024 * 1024 ? 1 : 0);
      const pct = Math.round((stats.data.dbBytes / stats.data.limitBytes) * 100);
      return { text: `DB 사용량 ${mb(stats.data.dbBytes)}MB / ${mb(stats.data.limitBytes)}MB (${pct}%) · 이미지 ${mb(stats.data.imageBytes)}MB`
        + (pct >= 80 ? ' · 무료 한도에 가까워요. 오래된 캡처를 정리하거나 보관 기간을 줄여 주세요.' : ''), color: pct >= 80 ? '#E2604E' : '#8F8A7E' };
    })() : null,
    role: roleName(me), isAdmin, denied: !isAdmin, tabs,
    tabApply: tab === '가입 신청', tabRole: tab === '문파원 권한', tabPoint: tab === '포인트 조정', tabSync: tab === '전투력 동기화', tabMatch: tab === '기록 매칭', tabSkill: tab === '도술 현황',
    apps: appRows, appsEmpty: apps.data !== null && appRows.length === 0,
    members: memberRows,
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
