/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import MembersView from '../views/MembersView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { fmt, RANK_COLOR, ymd, pt } from '../lib/fmt';
import { circ } from '../lib/char';

export default function MembersPage() {
  const { me } = useAuth();
  const role = roleName(me);
  const { data } = useApi<any[]>('/api/members');
  const [filter, setFilter] = useState('전체');
  const [sort, setSort] = useState<'power' | 'points' | 'name'>('power');
  const [q, setQ] = useState('');
  const raw = (data ?? []).map((m) => ({ id: m.id, name: m.nickname, unreg: !!m.unreg, rank: m.roleLabel, power: m.power, points: Number(m.points ?? 0),
    joined: ymd(m.joinedAt), rankColor: RANK_COLOR[m.roleLabel] ?? '#B9B3A5', img: m.charImage ? circ(m.charImage, 36) : null }));
  let list = filter === '전체' ? raw : filter === '미가입' ? raw.filter((m) => m.unreg) : raw.filter((m) => (filter === '문주' ? m.rank === '문주' || m.rank === '관리자' : m.rank === filter));
  if (q.trim()) list = list.filter((m) => m.name.includes(q.trim()));
  list = [...list].sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name, 'ko') : (b as any)[sort] - (a as any)[sort]));
  // 순위는 전투력 기준
  const byPower = [...raw].sort((a, b) => b.power - a.power).map((m) => m.id);
  const rows = list.map((m) => ({ ...m, no: byPower.indexOf(m.id) + 1, power: fmt(m.power), points: pt(m.points), href: `/members/${m.id}`,
    joined: m.unreg ? '미가입' : m.joined, joinedColor: m.unreg ? '#8FA8FF' : '#8F8A7E', avBg: m.unreg ? '#1C2236' : '#3A1A1A', avFg: m.unreg ? '#8FA8FF' : '#F2B84B' }));
  const filters = ['전체', '문주', '부문주', '기사', '문파원', '미가입'].map((label) => {
    const on = label === filter;
    return { label, pick: () => setFilter(label), bg: on ? '#EDE6D6' : 'transparent', fg: on ? '#101218' : '#EDE6D6', border: on ? '#EDE6D6' : '#4A5062' };
  });
  const sorts = ([['power', '전투력순'], ['points', '포인트순'], ['name', '이름순']] as const).map(([k, label]) => {
    const on = k === sort;
    return { key: k, label, pick: () => setSort(k), bg: on ? '#2A2E3A' : 'transparent', fg: on ? '#F2B84B' : '#B9B3A5', weight: on ? 700 : 400 };
  });
  const total = raw.reduce((s, m) => s + m.power, 0);
  const canDetail = me?.status === 'ACTIVE';
  const v = {
    role, isAdmin: !!me?.isAdmin, loggedIn: canDetail, guest: !canDetail, rows, filters, sorts, sortValue: sort, setSort: (e: any) => setSort(e.target.value), q, setQ: (e: any) => setQ(e.target.value),
    count: raw.length, unregCount: raw.filter((m) => m.unreg).length, total: fmt(total), avg: raw.length ? fmt(Math.round(total / raw.length)) : '—', points: pt(raw.reduce((s, m) => s + m.points, 0)),
  };
  return <MembersView v={v} />;
}
