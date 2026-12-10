/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import ScheduleView from '../views/ScheduleView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { api, errMsg } from '../lib/api';
import { DOWS, hm, kst } from '../lib/fmt';
import { toast } from '../components/ui';
import { btnGhost, btnPrimary, Field, inputStyle, Modal } from '../components/form';

const K: Record<string, string> = { 레이드: '#F2B84B', 문파전: '#E2604E', '레이드 버스': '#4FC1A6', 친목: '#8FA8FF' };
const p2 = (n: number) => String(n).padStart(2, '0');

type Form = { id?: number; title: string; category: string; date: string; time: string; memo: string; weekly: boolean };

export default function SchedulePage() {
  const { me } = useAuth();
  const role = roleName(me);
  const now = kst(new Date());
  const [ym, setYm] = useState({ y: now.y, m: now.m });
  const [sel, setSel] = useState(now.d);
  const [form, setForm] = useState<Form | null>(null);
  const { data, reload } = useApi<any[]>(`/api/events?month=${ym.y}-${p2(ym.m)}`);
  const isAdmin = !!me?.isAdmin;

  const byDay: Record<number, any[]> = {};
  (data ?? []).forEach((e) => {
    const k = kst(e.at);
    (byDay[k.d] ??= []).push({ ...e, kind: e.category, time: hm(e.at), note: e.memo, color: K[e.category] ?? '#B9B3A5' });
  });
  const first = new Date(Date.UTC(ym.y, ym.m - 1, 1)).getUTCDay();
  const dim = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate();
  const isThisMonth = ym.y === now.y && ym.m === now.m;
  const cellCount = Math.ceil((first + dim) / 7) * 7;
  const cells = Array.from({ length: cellCount }, (_, i) => {
    const day = i - first + 1;
    const blank = day < 1 || day > dim;
    const on = day === sel, today = isThisMonth && day === now.d;
    return { day: blank ? '' : day, blank, events: blank ? [] : byDay[day] ?? [], pick: () => !blank && setSel(day),
      bg: blank ? '#0C0E13' : on ? '#232734' : 'transparent', fg: i % 7 === 0 ? '#E2604E' : '#EDE6D6', weight: today ? 900 : 400, ring: on ? 'inset 0 0 0 2px #F2B84B' : 'none' };
  });
  const shift = (n: number) => {
    const t = ym.y * 12 + (ym.m - 1) + n;
    setYm({ y: Math.floor(t / 12), m: (t % 12) + 1 });
    setSel(1);
  };
  const selEvents = (byDay[sel] ?? []).map((e) => ({
    ...e, editable: isAdmin && !!e.eventId,
    edit: () => {
      const k = kst(e.at);
      // 반복 일정은 원래 시작일을 유지하기 위해 날짜는 그대로 두고 시간만 바꾼다
      setForm({ id: e.eventId, title: e.title, category: e.category, date: `${k.y}-${p2(k.m)}-${p2(k.d)}`, time: `${k.hh}:${k.mm}`, memo: e.memo ?? '', weekly: e.weekly });
    },
    remove: async () => {
      if (!confirm(e.weekly ? `매주 반복 일정 "${e.title}"을(를) 모두 삭제할까요?` : `"${e.title}" 일정을 삭제할까요?`)) return;
      try { await api(`/api/events/${e.eventId}`, { method: 'DELETE' }); toast('삭제했습니다.'); reload(); } catch (err) { toast(errMsg(err), true); }
    },
  }));
  const selDow = DOWS[new Date(Date.UTC(ym.y, ym.m - 1, sel)).getUTCDay()];

  const submit = async () => {
    if (!form) return;
    if (!form.title.trim()) { toast('제목을 입력해 주세요.', true); return; }
    const startsAt = new Date(`${form.date}T${form.time}:00+09:00`).toISOString();
    const body = { title: form.title, category: form.category, startsAt, memo: form.memo || null, weekly: form.weekly };
    try {
      if (form.id) await api(`/api/events/${form.id}`, { method: 'PUT', body });
      else await api('/api/events', { body });
      toast('일정을 저장했습니다.');
      setForm(null);
      reload();
    } catch (e) {
      toast(errMsg(e), true);
    }
  };

  const formEl = form ? (
    <Modal title={form.id ? '일정 수정' : '일정 추가'} sub="레이드 버스는 운행표에서 개설하면 자동으로 들어갑니다." onClose={() => setForm(null)}
      footer={<><button type="button" style={btnGhost} onClick={() => setForm(null)}>취소</button><button type="button" style={btnPrimary} onClick={submit}>저장</button></>}>
      <Field label="분류">
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={inputStyle}>
          {['레이드', '문파전', '친목'].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="제목"><input value={form.title} maxLength={100} onChange={(e) => setForm({ ...form, title: e.target.value })} style={inputStyle} placeholder="예: 정기 레이드" /></Field>
      <div style={{ display: 'flex', gap: '12px' }}>
        <Field label="날짜"><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} /></Field>
        <Field label="시간"><input type="time" value={form.time} step={600} onChange={(e) => setForm({ ...form, time: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} /></Field>
      </div>
      <Field label="메모"><input value={form.memo} maxLength={200} onChange={(e) => setForm({ ...form, memo: e.target.value })} style={inputStyle} placeholder="예: 파티 8명 · 전원 참석" /></Field>
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#B9B3A5' }}>
        <input type="checkbox" checked={form.weekly} onChange={(e) => setForm({ ...form, weekly: e.target.checked })} style={{ width: '18px', height: '18px', accentColor: '#F2B84B' }} />
        매주 같은 요일 · 시간에 반복
      </label>
    </Modal>
  ) : null;

  const v = {
    role, isAdmin, cells, selEvents, selDay: sel, selMonth: ym.m, selDow, selCount: selEvents.length, empty: selEvents.length === 0,
    dows: DOWS.map((label, i) => ({ label, color: i === 0 ? '#E2604E' : '#8F8A7E' })),
    legend: Object.keys(K).map((label) => ({ label, color: K[label] })),
    monthTitle: `${ym.y}년 ${ym.m}월`, prevMonth: () => shift(-1), nextMonth: () => shift(1),
    showAdd: true, form: formEl,
    openAdd: () => setForm({ title: '', category: '레이드', date: `${ym.y}-${p2(ym.m)}-${p2(sel)}`, time: '21:00', memo: '', weekly: false }),
  };
  return <ScheduleView v={v} />;
}
