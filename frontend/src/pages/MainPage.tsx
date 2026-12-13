/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import MainView from '../views/MainView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { fmt, hm, md, mdDow, mdDowHm, NOTICE_COLOR, pt, RANK_COLOR, todayKst } from '../lib/fmt';
import { circ, type CharImage } from '../lib/char';
import { SITE } from '../site';
import { useMobile } from '../lib/useMobile';

const ACCENT = '#F2B84B';
const POP_KEY = 'yokai.popHide';
const PODIUM = [
  { order: 2, d: 176, ph: 104, medal: '#F2B84B', nameSize: 24, ptSize: 40, ptColor: '#F2B84B', below: 44 },
  { order: 3, d: 132, ph: 72, medal: '#C3CBD6', nameSize: 20, ptSize: 30, ptColor: '#EDE6D6', below: 26 },
  { order: 1, d: 132, ph: 48, medal: '#C98A5A', nameSize: 20, ptSize: 30, ptColor: '#EDE6D6', below: 26 },
];
const PODIUM_M = [
  { order: 2, d: 88, ph: 64, medal: '#F2B84B', nameSize: 15, ptSize: 20, ptColor: '#F2B84B', below: 16 },
  { order: 3, d: 72, ph: 48, medal: '#C3CBD6', nameSize: 14, ptSize: 17, ptColor: '#EDE6D6', below: 14 },
  { order: 1, d: 72, ph: 36, medal: '#C98A5A', nameSize: 14, ptSize: 17, ptColor: '#EDE6D6', below: 14 },
];

export default function MainPage() {
  const { me } = useAuth();
  const mobile = useMobile();
  const role = roleName(me);
  const home = useApi('/api/home');
  const buses = useApi<any>('/api/buses');
  const [filter, setFilter] = useState('전체');
  const h = home.data;

  const notices = (h?.notices ?? []).map((n: any) => ({ tag: n.tag, title: n.title, date: md(n.createdAt), tagColor: NOTICE_COLOR[n.tag] ?? '#B9B3A5', href: `/board/${n.id}` }));
  // 홈 화면 팝업: 닫기는 이번 방문만, '오늘 하루 보지 않기'는 오늘(KST) 동안
  const [popClosed, setPopClosed] = useState(false);
  const [popHideDay, setPopHideDay] = useState(() => { try { return localStorage.getItem(POP_KEY) ?? ''; } catch { return ''; } });
  const [popIdx, setPopIdx] = useState(0);
  const pops: any[] = h?.popups ?? [];
  const popShow = pops.length > 0 && !popClosed && popHideDay !== todayKst();
  const curPop = pops[Math.min(popIdx, Math.max(0, pops.length - 1))];
  const pop = curPop ? { tag: curPop.category, color: NOTICE_COLOR[curPop.category] ?? ACCENT, date: md(curPop.createdAt), title: curPop.title, body: curPop.body,
    img: curPop.images?.length ? `/api/files/${curPop.images[0]}` : null, href: `/board/${curPop.id}` } : { tag: '', color: ACCENT, date: '', title: '', body: '', img: null, href: '/board' };
  const mvp = (h?.mvp?.top ?? []).map((m: any, i: number) => {
    const p = (mobile ? PODIUM_M : PODIUM)[i];
    const img = m.charImage ? circ(m.charImage as CharImage, p.d - 12) : null;
    return { ...p, place: m.place, name: m.name, rank: m.roleLabel, points: pt(m.points), first: i === 0, rankColor: RANK_COLOR[m.roleLabel] ?? '#B9B3A5',
      src: img?.src ?? null, inner: p.d - 12, img: img ?? { left: 0, top: 0, w: 0, h: 0 } };
  });
  const ranks: Record<string, string> = { 문주: '#E2604E', 부문주: ACCENT, 기사: '#4FC1A6', 문파원: '#8F8A7E', 관리자: '#8FA8FF' };
  const all = (h?.members ?? []).map((m: any) => ({ name: m.nickname, initial: '妖', rank: m.roleLabel, power: fmt(m.power), points: pt(m.points),
    rankColor: ranks[m.roleLabel] ?? '#8F8A7E', href: `/members/${m.id}`, img: m.charImage ? circ(m.charImage, 48) : null }));
  const members = filter === '전체' ? all : all.filter((m: any) => (filter === '운영진' ? m.rank !== '문파원' : m.rank === filter));
  const filters = ['전체', '운영진', '문파원'].map((label) => {
    const on = label === filter;
    return { label, pick: () => setFilter(label), bg: on ? '#EDE6D6' : 'transparent', fg: on ? '#101218' : '#EDE6D6', border: on ? '#EDE6D6' : '#4A5062' };
  });
  const bus = buses.data;
  const busQueue: any[] = bus?.queue ?? [];
  const busRaids = [...new Set(busQueue.map((q) => q.raid as string))].map((raid) => ({ raid, n: busQueue.filter((q) => q.raid === raid).length }));
  const busRows = [
    ...(bus?.runs ?? []).map((b: any) => ({ day: mdDow(b.departAt), time: hm(b.departAt), raid: b.raid, driver: b.drivers.map((d: any) => d.name).join(', '),
      riders: b.riders.length, status: '운행 중', color: '#F2B84B' })),
    ...(bus?.done ?? []).map((b: any) => ({ day: mdDow(b.departAt), time: hm(b.departAt), raid: b.raid, driver: b.drivers.map((d: any) => d.name).join(', '),
      riders: b.rode, status: '정산 완료', color: '#B9B3A5' })),
  ].slice(0, 3);
  const st = h?.stats;
  const v = {
    role, accent: ACCENT, logoSrc: '/img/logo-hero.webp', logoW: 432, logoMl: -24, notices, members, filters, buses: busRows, busQueue: busQueue.length, busRaids, mvp, mvpEmpty: !!h && mvp.length === 0,
    mvpPeriod: h?.mvp?.begin ? `${mdDowHm(h.mvp.begin)} – ${mdDowHm(h.mvp.end)}` : '집계 전',
    mvpNext: h?.mvp?.nextAt ? mdDowHm(h.mvp.nextAt) : '',
    stats: { memberCount: st ? st.memberCount : '—', topPower: st ? fmt(st.topPower) : '—', foundedAt: st?.foundedAt ?? '—', master: st?.master ?? '—' },
    myPoints: me?.status === 'ACTIVE' ? `${pt(me.points)}P` : '—',
    popShow, pop, popMulti: pops.length > 1, popPage: `${Math.min(popIdx, pops.length - 1) + 1} / ${pops.length}`,
    popPrev: () => setPopIdx((popIdx - 1 + pops.length) % pops.length), popNext: () => setPopIdx((popIdx + 1) % pops.length),
    popClose: () => setPopClosed(true),
    popToday: () => { const d = todayKst(); try { localStorage.setItem(POP_KEY, d); } catch { /* 저장 못 하면 이번만 닫힘 */ } setPopHideDay(d); },
    joinSummary: SITE.joinSummary,
    joinHref: '/join',
    showJoin: me?.status !== 'ACTIVE',
  };
  return <MainView v={v} />;
}
