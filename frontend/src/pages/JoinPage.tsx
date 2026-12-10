/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import JoinView from '../views/JoinView';
import { useAuth } from '../lib/auth';
import { api, errMsg } from '../lib/api';
import { fmt, mdDowHm } from '../lib/fmt';
import { Link } from 'react-router-dom';
import { toast, PageMessage, Shell } from '../components/ui';
import { SITE } from '../site';

const TIMES = ['평일 낮', '평일 저녁', '평일 심야', '주말 낮', '주말 저녁'];
const LOGIN_URL = '/oauth2/authorization/discord';

type App = { nickname: string; power: number; referrer: string | null; times: string[]; message: string | null; createdAt: string };
type Form = { nickname: string; power: string; referrer: string; message: string; agree: boolean; times: string[] };
const EMPTY: Form = { nickname: '', power: '', referrer: '', message: '', agree: false, times: ['평일 저녁'] };

export default function JoinPage() {
  const { me, refresh, logout } = useAuth();
  const nav = useNavigate();
  const [app, setApp] = useState<App | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState<Form>(EMPTY);

  useEffect(() => {
    if (!me) return;
    if (!me.loggedIn || me.status === 'ACTIVE') { setLoaded(true); return; }
    api<{ application: App | null }>('/api/join/me')
      .then((r) => setApp(r.application))
      .catch(() => setApp(null))
      .finally(() => setLoaded(true));
  }, [me]);

  if (!me || !loaded) return <Shell><PageMessage>불러오는 중…</PageMessage></Shell>;
  if (me.loggedIn && me.status === 'ACTIVE') {
    return <Shell><PageMessage>이미 문파원입니다. <Link to="/" style={{ color: '#F2B84B' }}>홈으로</Link></PageMessage></Shell>;
  }

  const stage = !me.loggedIn ? '로그인 전' : app && !editing ? '승인 대기' : '신청서 작성';
  const doneUpTo = stage === '로그인 전' ? 0 : stage === '신청서 작성' ? 1 : 2;
  const steps = [
    { title: '디스코드로 로그인', text: '디스코드 계정으로 본인을 확인합니다.' },
    { title: '신청서 제출', text: '캐릭터 닉네임과 전투력을 적어 보냅니다.' },
    { title: '운영진 검토', text: `${SITE.reviewDays} 안에 운영진이 확인합니다.` },
    { title: '승인 · 게임 내 가입', text: '게임에서 문파 초대를 보내고, 문파원 기능이 열립니다.' },
  ].map((s, i) => {
    const done = i < doneUpTo, cur = i === doneUpTo;
    return { ...s, no: done ? '✓' : String(i + 1), ring: done || cur ? '#F2B84B' : '#4A5062', fill: done ? '#F2B84B' : 'transparent',
      numColor: done ? '#101218' : cur ? '#F2B84B' : '#8F8A7E', titleColor: cur ? '#F2B84B' : '#EDE6D6' };
  });
  const times = TIMES.map((label) => {
    const on = f.times.includes(label);
    return { label, on: on ? 'true' : 'false', pick: () => setF({ ...f, times: on ? f.times.filter((x) => x !== label) : [...f.times, label] }),
      bg: on ? '#EDE6D6' : 'transparent', fg: on ? '#101218' : '#EDE6D6', border: on ? '#EDE6D6' : '#4A5062' };
  });
  const shownTimes = stage === '승인 대기' && app ? app.times : f.times;

  const submit = async () => {
    const power = Number(f.power.replace(/[^0-9]/g, ''));
    if (!f.nickname.trim()) return toast('캐릭터 닉네임을 적어 주세요.', true);
    if (!power) return toast('전투력을 숫자로 적어 주세요.', true);
    if (!f.agree) return toast('문파 규칙에 동의해 주세요.', true);
    setBusy(true);
    try {
      const r = await api<{ application: App | null }>('/api/join', { body: { ...f, nickname: f.nickname.trim(), power } });
      setApp(r.application); setEditing(false);
      await refresh();
      toast('신청서를 보냈습니다.');
      window.scrollTo(0, 0);
    } catch (e) { toast(errMsg(e), true); } finally { setBusy(false); }
  };

  const v: any = {
    steps, times, isLogin: stage === '로그인 전', isForm: stage === '신청서 작성', isPending: stage === '승인 대기',
    conditions: SITE.joinConditions,
    discordName: me.discordName ?? '', discordHandle: me.discordId ? `@${me.discordId}` : '',
    app: app ? { nickname: app.nickname, power: fmt(app.power), createdText: `신청 ${mdDowHm(app.createdAt)}` } : { nickname: '', power: '', createdText: '' },
    timesText: shownTimes.length ? shownTimes.join(' · ') : '선택 안 함',
    f, busy, set: (k: keyof Form, val: any) => setF({ ...f, [k]: val }),
    startLogin: () => { window.location.href = LOGIN_URL; },
    switchAccount: async () => { await logout(); window.location.href = LOGIN_URL; },
    submit,
    edit: () => {
      if (app) setF({ nickname: app.nickname, power: fmt(app.power), referrer: app.referrer ?? '', message: app.message ?? '', agree: false, times: app.times });
      setEditing(true);
    },
    cancel: async () => {
      if (!confirm('가입 신청을 취소할까요?')) return;
      try { await api('/api/join/me', { method: 'DELETE' }); setApp(null); setF(EMPTY); await refresh(); toast('신청을 취소했습니다.'); nav('/join'); }
      catch (e) { toast(errMsg(e), true); }
    },
  };
  return <JoinView v={v} />;
}
