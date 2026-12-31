/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import MemberDetailView from '../views/MemberDetailView';
import { PageMessage, Shell, toast } from '../components/ui';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { CLIP_BLOCKED, CLIP_EMPTY, pastedImages, readClipboardImages, shrinkChar } from '../lib/image';
import { api, errMsg } from '../lib/api';
import { fmt, md, pt, RANK_COLOR, ymd } from '../lib/fmt';
import { charInit, place, SAMPLE_CHAR, type CharImage } from '../lib/char';
import { asset, BT_LEGEND, btTone, GROUPS, isUnified, LV_MAX, useCatalog } from '../lib/skills';

const DAY = 86400000;

export default function MemberDetailPage() {
  const { me, refresh } = useAuth();
  const params = useParams();
  const id = params.id ?? (me?.id ? String(me.id) : null);
  const allowed = me?.status === 'ACTIVE';
  const { data: d, error, reload } = useApi(allowed && id ? `/api/members/${id}` : null);
  const catalog = useCatalog();

  const [range, setRange] = useState<'3개월' | '6개월' | '전체'>('6개월');
  const [hover, setHover] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [bt, setBtMap] = useState<Record<string, number>>({});
  const [lv, setLvMap] = useState<Record<string, number>>({});
  const [lvAll, setLvAll] = useState(0);
  const [focus, setFocus] = useState<string | null>(null);
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [saving, setSaving] = useState(false);
  // 캐릭터 이미지 자르기
  const [cropOpen, setCropOpen] = useState(false);
  const [draft, setDraft] = useState<CharImage | null>(null);
  const [draftBase, setDraftBase] = useState<CharImage | null>(null);
  const [draftFile, setDraftFile] = useState<File | null>(null);
  const [drag, setDrag] = useState<{ px: number; py: number; x0: number; y0: number } | null>(null);
  const objUrl = useRef<string | null>(null);
  const [clipMsg, setClipMsg] = useState('');
  const loadCharRef = useRef<(f?: File) => void>(() => {});
  // 닉네임 수정
  const [nickEdit, setNickEdit] = useState(false);
  const [nickDraft, setNickDraft] = useState('');
  const [nickSaved, setNickSaved] = useState(false);
  const [nickFade, setNickFade] = useState(false);
  const [nickBusy, setNickBusy] = useState(false);
  const nickTimers = useRef<number[]>([]);
  const others = useApi<any[]>(nickEdit ? '/api/members' : null);
  useEffect(() => () => nickTimers.current.forEach((t) => clearTimeout(t)), []);
  useEffect(() => {
    if (!cropOpen) return;
    const onPaste = (e: ClipboardEvent) => { const fs = pastedImages(e); if (!fs.length) return; e.preventDefault(); loadCharRef.current(fs[0]); };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [cropOpen]);

  useEffect(() => {
    if (d && !editing) {
      setBtMap(d.skills ?? {});
      setLvMap(d.styles ?? {});
      setLvAll(d.skillLevel ?? 0);
    }
  }, [d, editing]);
  useEffect(() => () => { if (objUrl.current) URL.revokeObjectURL(objUrl.current); }, []);

  const role = roleName(me);
  if (!me) return <Shell active="문파원"><PageMessage>불러오는 중…</PageMessage></Shell>;
  if (!allowed || !id) return <MemberDetailView v={{ role, denied: true, allowed: false }} />;
  if (error) return <Shell active="문파원"><PageMessage>{error}</PageMessage></Shell>;
  if (!d || !catalog) return <Shell active="문파원"><PageMessage>불러오는 중…</PageMessage></Shell>;

  const isMe = !!d.isMe;
  // ── 전투력 추이 ──
  const hist: { power: number; at: string }[] = d.history ?? [];
  const cut = range === '전체' ? 0 : Date.now() - (range === '3개월' ? 92 : 183) * DAY;
  let series = hist.filter((h) => new Date(h.at).getTime() >= cut);
  if (series.length === 0 && hist.length) series = hist.slice(-1);
  const vals = series.map((h) => h.power);
  const ds = series.map((h) => md(h.at));
  const noHistory = vals.length === 0;
  const mn = noHistory ? 0 : Math.min(...vals), mx = noHistory ? 1 : Math.max(...vals);
  let lo = Math.floor(mn / 10000) * 10000, hi = Math.ceil(mx / 10000) * 10000;
  if (hi === lo) { lo -= 10000; hi += 10000; }
  const step = (hi - lo) / 4;
  const X = (i: number) => (vals.length === 1 ? 0.5 : i / (vals.length - 1));
  const Y = (val: number) => 1 - (val - lo) / (hi - lo);
  const linePts = vals.map((val, i) => (X(i) * 1000).toFixed(1) + ',' + (Y(val) * 300).toFixed(1)).join(' ');
  const yTicks = [0, 1, 2, 3, 4].map((k) => ({ label: fmt(lo + step * k), top: Y(lo + step * k) * 100 + '%' }));
  const gridPath = [0, 1, 2, 3, 4].map((k) => 'M0 ' + (Y(lo + step * k) * 300).toFixed(1) + ' H1000').join(' ');
  const pos = (i: number) => ({ left: X(i) * 100 + '%', top: Y(vals[i]) * 100 + '%' });
  const pts = vals.map((val, i) => ({ date: ds[i], value: fmt(val), enter: () => setHover(i) }));
  const hov = hover === null || hover >= vals.length ? null : {
    ...pos(hover), date: ymd(series[hover].at), value: fmt(vals[hover]),
    delta: hover === 0 ? '기간 첫 기록' : '이전 동기화 대비 ' + (vals[hover] - vals[hover - 1] >= 0 ? '+' : '−') + fmt(Math.abs(vals[hover] - vals[hover - 1])),
    shift: X(hover) > 0.8 ? '-100%' : X(hover) < 0.2 ? '0%' : '-50%',
  };
  const gain = noHistory ? 0 : vals[vals.length - 1] - vals[0];
  const ranges = (['3개월', '6개월', '전체'] as const).map((label) => {
    const on = label === range;
    return { label, on: on ? 'true' : 'false', pick: () => { setRange(label); setHover(null); }, bg: on ? '#2A2E3A' : 'transparent', fg: on ? '#F2B84B' : '#B9B3A5', weight: on ? 700 : 400 };
  });
  const xi = noHistory ? [] : [...new Set([0, Math.round((vals.length - 1) / 3), Math.round(((vals.length - 1) * 2) / 3), vals.length - 1])];
  const rangeText = noHistory ? '' : `${range} 동안 ${gain >= 0 ? '+' : '−'}${fmt(Math.abs(gain))} (${ds[0]} ${fmt(vals[0])} → ${ds[ds.length - 1]} ${fmt(vals[vals.length - 1])})`;

  // ── 도술 ──
  const STYLES = catalog.styles;
  const canEdit = isMe;
  const ed = canEdit && editing;
  // 2027.01.06 10:00부터 12계열 강화가 하나로: 도술 강화 레벨 하나만 넣는다
  const uni = isUnified(catalog);
  const clampLv = (val: number) => Math.max(0, Math.min(LV_MAX, Number.isFinite(val) ? Math.round(val) : 0));
  const hasAll = d.skillLevel !== null && d.skillLevel !== undefined;
  const setLv = (s: string, val: number) => setLvMap({ ...lv, [s]: Math.max(0, Math.min(LV_MAX, Number.isFinite(val) ? Math.round(val) : 0)) });
  const flip = (key: string) => { const next = { ...bt }; if (key in next) delete next[key]; else next[key] = 0; setBtMap(next); };
  const only = onlyOwned && !ed;
  const ownedIn = (n: string) => STYLES.find((s) => s.name === n)!.skills.filter((k) => k.key in bt).length;
  const overview = GROUPS.map((label, gi) => ({
    label, line: gi ? '#2A2E3A' : 'transparent',
    items: STYLES.filter((s) => s.group === label).map((s) => {
      const l = uni ? ownedIn(s.name) : lv[s.name] || 0; const on = focus === s.name;
      return { name: s.name, label: uni ? `${s.name} 계열만 보기, 보유 ${l}개` : `${s.name} 계열만 보기, 레벨 ${l}`, on: on ? 'true' : 'false', pick: () => setFocus(on ? null : s.name),
        glyph: asset(on ? s.glyphDark : s.glyph), fill: on ? '#F2B84B' : l ? '#2B2617' : '#161922', border: on ? '#F2B84B' : l ? '#C9973A' : '#3A3E4A',
        halo: on ? '#F2B84B' : 'transparent', glyphOpacity: on || l ? 1 : 0.45, lvText: uni ? (l ? `보유 ${l}개` : '없음') : l ? `Lv ${l} · ${ownedIn(s.name)}개` : '미입력', lvColor: l ? '#F2B84B' : '#8F8A7E' };
    }),
  }));
  const styles = STYLES.filter((s) => !focus || s.name === focus).map((s) => {
    const l = uni ? ownedIn(s.name) : lv[s.name] || 0;
    const tiles = s.skills.filter((k) => !only || k.key in bt).map((k) => {
      const on = k.key in bt; const b = on ? bt[k.key] : 0; const [bg, badgeFg] = btTone(b);
      return { name: k.name, icon: asset(k.icon), on: on ? 'true' : 'false', locked: !ed, cursor: ed ? 'pointer' : 'default', fg: on ? '#EDE6D6' : '#8F8A7E', weight: on ? 700 : 400,
        ring: on ? '#C9973A' : '#2A2E3A', opacity: on ? 1 : 0.35, filter: on ? 'none' : 'grayscale(1)', showCheck: on && ed, showBadge: on && !ed, badge: '돌파 ' + b, bg, badgeFg,
        showSelect: on && ed, btValue: String(b), opts: Array.from({ length: 11 }, (_, n) => ({ v: String(n), label: '돌파 ' + n })),
        setBt: (e: any) => setBtMap({ ...bt, [k.key]: parseInt(e.target.value, 10) || 0 }),
        tip: `${s.name} · ${k.name} · ${on ? '보유, 돌파 ' + b : '미보유'}`, toggle: () => ed && flip(k.key) };
    });
    const own = ownedIn(s.name), ultOn = own >= catalog.ultimateUnlock;
    return { name: s.name, group: s.group, tag: s.tagline, desc: s.desc, glyph: asset(s.glyph), fill: l ? '#2B2617' : '#161922', border: l ? '#C9973A' : '#3A3E4A',
      owned: own, total: s.skills.length, level: l, levelText: uni ? '' : l ? 'Lv ' + l : '—', lvColor: l ? '#F2B84B' : '#8F8A7E', view: !ed && !uni, edit: ed && !uni, ownView: uni && !ed,
      dec: () => setLv(s.name, l - 1), inc: () => setLv(s.name, l + 1), setLevel: (e: any) => setLv(s.name, parseInt(e.target.value, 10)), tiles, empty: tiles.length === 0,
      ultName: s.ultimate.name, ultIcon: asset(s.ultimate.icon), ultBorder: ultOn ? '#4FC1A6' : '#2A2E3A', ultOpacity: ultOn ? 1 : 0.35, ultFilter: ultOn ? 'none' : 'grayscale(1)',
      ultFg: ultOn ? '#EDE6D6' : '#8F8A7E', ultTip: `${s.name} 궁극기 ${s.ultimate.name} · ${ultOn ? `활성 (일반 도술 ${own}개 보유)` : '비활성 · 일반 도술 3개 이상 보유 시 활성'}` };
  });
  const save = async () => {
    setSaving(true);
    try {
      await api('/api/me/skills', { method: 'PUT', body: uni ? { level: lvAll, skills: bt } : { styles: lv, skills: bt } });
      setEditing(false);
      toast('도술을 저장했습니다.');
      await reload();
    } catch (e) {
      toast(errMsg(e), true);
    } finally {
      setSaving(false);
    }
  };

  // ── 캐릭터 이미지 ──
  const saved: CharImage = d.charImage ?? SAMPLE_CHAR;
  const dr = draft ?? saved;
  const patch = (p: Partial<CharImage>) => setDraft({ ...dr, ...p });
  const zoomTo = (ns: number) => { ns = Math.max(1, Math.min(8, Math.round(ns * 10) / 10)); const r = ns / dr.s; patch({ s: ns, x: Math.round(160 - (160 - dr.x) * r), y: Math.round(320 - (320 - dr.y) * r) }); };
  const nudge = (dx: number, dy: number) => patch({ x: dr.x + dx, y: dr.y + dy });
  const loadChar = async (file0?: File) => {
    if (!file0 || !file0.type.startsWith('image/')) return;
    if (file0.size > 20 * 1024 * 1024) { toast('이미지는 20MB까지 올릴 수 있습니다.', true); return; }
    // 브라우저에서 먼저 줄인 뒤 그 크기를 기준으로 자르기 위치를 잡는다
    const file = await shrinkChar(file0).catch(() => file0);
    if (file.size > 3 * 1024 * 1024) { toast('이미지가 너무 큽니다. 3MB 이하로 올려 주세요.', true); return; }
    if (objUrl.current) URL.revokeObjectURL(objUrl.current);
    const url = URL.createObjectURL(file); objUrl.current = url;
    const img = new Image();
    img.onload = () => { const c = charInit(url, img.naturalWidth, img.naturalHeight); setDraft(c); setDraftBase(c); setDraftFile(file); };
    img.src = url;
    setClipMsg('');
  };
  loadCharRef.current = loadChar;
  const saveCrop = async () => {
    if (!d.charImage && !draftFile) { toast('캐릭터 이미지를 먼저 올려 주세요.', true); return; }
    const f = new FormData();
    if (draftFile) f.append('file', draftFile);
    (['nw', 'nh', 's', 'x', 'y'] as const).forEach((k) => f.append(k, String(dr[k])));
    try {
      await api('/api/me/character-image', { form: f });
      setCropOpen(false); setDraft(null); setDraftFile(null); setDrag(null);
      toast('캐릭터 이미지를 저장했습니다.');
      await reload();
    } catch (e) {
      toast(errMsg(e), true);
    }
  };

  const nicknames = (d.nicknames ?? []).map((n: any) => ({ date: ymd(n.at), old: n.old, new: n.new, self: !!n.self }));
  // ── 닉네임 수정 ──
  const nd = nickDraft.trim();
  const taken = (others.data ?? []).some((m: any) => m.id !== d.id && String(m.nickname ?? '').toLowerCase() === nd.toLowerCase());
  const nickState = !nd ? 'empty' : nd === d.nickname ? 'same' : /[\s<>]/.test(nd) ? 'bad' : taken ? 'taken' : 'ok';
  const NS: Record<string, [string, string]> = {
    empty: ['새 닉네임을 적어 주세요.', '#8F8A7E'], same: ['지금 닉네임과 같아요.', '#8F8A7E'],
    bad: ['띄어쓰기나 < > 는 넣을 수 없어요.', '#E2604E'], taken: ['이미 다른 문파원이 쓰는 닉네임이에요.', '#E2604E'], ok: ['쓸 수 있는 닉네임이에요.', '#4FC1A6'],
  };
  const nickOk = nickState === 'ok' && !nickBusy;
  const nickSave = async (e: any) => {
    e.preventDefault();
    if (!nickOk) return;
    setNickBusy(true);
    try {
      await api('/api/me/nickname', { method: 'PUT', body: { nickname: nd } });
      setNickEdit(false); setNickSaved(true); setNickFade(false);
      nickTimers.current.forEach((t) => clearTimeout(t));
      nickTimers.current = [window.setTimeout(() => setNickFade(true), 2000), window.setTimeout(() => { setNickSaved(false); setNickFade(false); }, 2600)];
      await Promise.all([reload(), refresh()]);
    } catch (err) { toast(errMsg(err), true); } finally { setNickBusy(false); }
  };
  const firstName = nicknames.length ? nicknames[nicknames.length - 1].old : d.nickname;
  const subline = ['가입 ' + (ymd(d.joinedAt) || '—'), nicknames.length ? '이전 닉네임 ' + nicknames.map((n: any) => n.old).join(', ') : null].filter(Boolean).join(' · ');

  // 모바일에서 400px 위치 맞추기 판을 줄여 보여 주므로, 끄는 거리도 같은 비율로 되돌린다
  const stageScale = typeof window === 'undefined' ? 1 : Math.min(1, (window.innerWidth - 34) / 400);
  const v = {
    role, denied: false, allowed: true, name: d.nickname, roleLabel: d.roleLabel, roleColor: RANK_COLOR[d.roleLabel] ?? '#B9B3A5', subline,
    rankText: d.powerRank ? `${d.powerRank}위` : '—', points: pt(d.points), nowPower: fmt(d.power),
    ranges, rangeText, noHistory, ariaLabel: '전투력 추이 꺾은선 그래프, ' + range, yTicks, gridPath, linePts,
    last: noHistory ? { left: '0%', top: '0%' } : pos(vals.length - 1), pts, hov: hov || (noHistory ? { left: '0%', top: '0%' } : pos(0)), hasHover: !!hov, leave: () => setHover(null),
    xLabels: xi.map((i) => ds[i]),
    unified: uni, lvAll, lvAllText: hasAll ? 'Lv ' + d.skillLevel : '미입력', lvAllColor: hasAll ? '#F2B84B' : '#8F8A7E',
    lvAllDec: () => setLvAll(clampLv(lvAll - 1)), lvAllInc: () => setLvAll(clampLv(lvAll + 1)), lvAllSet: (e: any) => setLvAll(clampLv(parseInt(e.target.value, 10))),
    styles, overview, legend: BT_LEGEND, ownedCount: Object.keys(bt).length, totalCount: STYLES.reduce((a, s) => a + s.skills.length, 0),
    showAll: () => setFocus(null), allBorder: focus ? '#4A5062' : '#F2B84B', allFg: focus ? '#EDE6D6' : '#F2B84B',
    onlyOwned, toggleOnly: () => setOnlyOwned(!onlyOwned), canEdit, editing: ed, editLabel: ed ? (saving ? '저장 중…' : '저장') : '내 도술 수정',
    editBtn: () => (ed ? save() : setEditing(true)),
    cancel: () => { setEditing(false); setBtMap(d.skills ?? {}); setLvMap(d.styles ?? {}); setLvAll(d.skillLevel ?? 0); },
    savedAt: d.skillsSavedAt ? ymd(d.skillsSavedAt) : '저장 전',
    nicknames, firstSeen: d.firstSeenAt ? { date: ymd(d.firstSeenAt), name: firstName } : null,
    charSrc: d.charImage ? saved.src : null, charBig: place(saved, 132, 0), cropOpen,
    openCrop: () => { setCropOpen(true); setDraft(saved); setDraftBase(draftBase ?? saved); },
    closeCrop: () => { setCropOpen(false); setDraft(null); setDrag(null); setDraftFile(null); },
    saveCrop, draftSrc: draftFile || d.charImage ? dr.src : null, stageImg: place(dr, 320, 40), prevBig: place(dr, 132, 0), prevSmall: place(dr, 48, 0),
    stageCursor: drag ? 'grabbing' : 'grab', stageScale, zoomVal: dr.s, zoomText: '×' + dr.s.toFixed(1),
    zoomIn: () => zoomTo(dr.s + 0.5), zoomOut: () => zoomTo(dr.s - 0.5), zoomSet: (e: any) => zoomTo(parseFloat(e.target.value)),
    nudgeUp: () => nudge(0, -2), nudgeDown: () => nudge(0, 2), nudgeLeft: () => nudge(-2, 0), nudgeRight: () => nudge(2, 0),
    nudgeKey: (e: any) => { const m = ({ ArrowUp: [0, -2], ArrowDown: [0, 2], ArrowLeft: [-2, 0], ArrowRight: [2, 0] } as any)[e.key]; if (m) { e.preventDefault(); nudge(m[0] * (e.shiftKey ? 5 : 1), m[1] * (e.shiftKey ? 5 : 1)); } },
    dragStart: (e: any) => { e.currentTarget.setPointerCapture?.(e.pointerId); setDrag({ px: e.clientX, py: e.clientY, x0: dr.x, y0: dr.y }); },
    dragMove: (e: any) => { if (!drag) return; patch({ x: drag.x0 + Math.round((e.clientX - drag.px) / stageScale), y: drag.y0 + Math.round((e.clientY - drag.py) / stageScale) }); },
    dragEnd: () => drag && setDrag(null),
    fileOver: (e: any) => e.preventDefault(), fileDrop: (e: any) => { e.preventDefault(); loadChar(e.dataTransfer.files[0]); },
    filePick: (e: any) => loadChar(e.target.files[0]),
    nickView: !(isMe && nickEdit), nickEditing: isMe && nickEdit, isMeNick: isMe,
    nickOpen: () => { nickTimers.current.forEach((t) => clearTimeout(t)); setNickDraft(d.nickname ?? ''); setNickSaved(false); setNickFade(false); setNickEdit(true); },
    nickCancel: () => setNickEdit(false), nickInput: (e: any) => setNickDraft(e.target.value), nickSave, nickDraft,
    nickCheck: NS[nickState][0], nickCheckColor: NS[nickState][1], nickBlocked: !nickOk,
    nickBorder: nickState === 'ok' ? '#4FC1A6' : nickState === 'taken' || nickState === 'bad' ? '#E2604E' : '#4A5062',
    nickBtnBg: nickOk ? '#F2B84B' : '#2A2E3A', nickBtnFg: nickOk ? '#101218' : '#5A5E6B', nickBtnCursor: nickOk ? 'pointer' : 'not-allowed',
    nickSavedOn: nickSaved, nickSavedO: nickFade ? 0 : 1,
    clipMsgOn: !!clipMsg, clipMsg,
    clipChar: async () => {
      try { const fs = await readClipboardImages('캐릭터 캡처.png'); if (fs.length) loadChar(fs[0]); else setClipMsg(CLIP_EMPTY); } catch { setClipMsg(CLIP_BLOCKED); }
    },
    resetDraft: () => setDraft(draftBase && draftBase.src === dr.src ? draftBase : saved),
  };
  return <MemberDetailView v={v} />;
}
