import { Fragment, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { roleName, useAuth } from '../lib/auth';
import { RANK_COLOR } from '../lib/fmt';
import { useMobile } from '../lib/useMobile';

type Props = { active?: string; role?: string };

const pts = (n?: number) => (Math.floor((n ?? 0) * 100) / 100).toFixed(2);

/** 공통 헤더. 로그인 상태는 서버에서 받은 값을 쓴다. 640px 이하에서는 햄버거 메뉴로 바뀐다. */
export default function Header({ active = '' }: Props) {
  const { me, logout } = useAuth();
  const mobile = useMobile();
  const role = roleName(me);
  const isAdmin = !!me?.isAdmin;
  const pending = role === '승인 대기';
  const menu: [string, string][] = [['문파원', '/members'], ['레이드 버스', '/bus'], ['공지사항', '/board'], ['놀이터', '/play']];
  if (isAdmin) menu.push(['관리', '/admin']);
  const alertN = isAdmin ? Number(me?.participationAlert ?? 0) : 0;
  const meName = pending ? me?.discordName : me?.nickname || me?.discordName;
  if (mobile) return <MobileHeader active={active} menu={menu} meName={meName || ''} role={role} pending={pending} />;
  return (
    <header style={{ background: '#101218', color: '#EDE6D6', fontFamily: 'var(--font)', borderBottom: '1px solid #2A2E3A' }}>
      <nav style={{ maxWidth: '1240px', margin: '0 auto', padding: '18px 32px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#EDE6D6', textDecoration: 'none' }}>
          <img src="/img/logo.png" alt="요괴 홈" width="40" height="40" style={{ width: '40px', height: '40px', borderRadius: '6px' }} />
        </Link>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px' }}>
          {menu.map(([label, href]) => {
            const on = label === active;
            return (
              <Fragment key={label}>
                <Link to={href} style={{ padding: '10px 14px', fontSize: '15px', textDecoration: 'none', color: on ? '#F2B84B' : '#EDE6D6', fontWeight: on ? 700 : 400, boxShadow: `inset 0 -2px 0 ${on ? '#F2B84B' : 'transparent'}` }}>{label}{label === '관리' && alertN ? <span aria-label={`연속 미참 알림 ${alertN}명`} style={{ display: 'inline-block', minWidth: '18px', height: '18px', marginLeft: '6px', padding: '0 5px', boxSizing: 'border-box', borderRadius: '9px', background: '#E2604E', color: '#fff', fontSize: '11px', fontWeight: 700, lineHeight: '18px', textAlign: 'center', verticalAlign: '2px' }}>{alertN}</span> : null}</Link>
              </Fragment>
            );
          })}
          {me && !me.loggedIn ? (
            <Link to="/login" style={{ marginLeft: '8px', padding: '10px 18px', border: '1px solid #4A5062', borderRadius: '6px', fontSize: '15px', color: '#EDE6D6', textDecoration: 'none' }}>로그인</Link>
          ) : null}
          {me && me.loggedIn ? (
            <>
              <Link to={pending ? '/join' : '/me'} aria-label={pending ? '내 가입 신청' : '내 정보'} style={{ marginLeft: '8px', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '0 14px', border: '1px solid #2A2E3A', borderRadius: '6px', fontSize: '15px', color: '#EDE6D6', textDecoration: 'none' }}>
                {meName}
                <span style={{ fontSize: '12px', fontWeight: 700, padding: '1px 8px', borderRadius: '10px', color: '#101218', background: RANK_COLOR[role] || '#B9B3A5' }}>{role}</span>
              </Link>
              <button type="button" onClick={() => logout()} style={{ marginLeft: '4px', minHeight: '44px', padding: '0 10px', background: 'transparent', border: 0, color: '#8F8A7E', font: 'inherit', fontSize: '13px', cursor: 'pointer' }}>로그아웃</button>
            </>
          ) : null}
        </div>
      </nav>
    </header>
  );
}

function MobileHeader({ active, menu, meName, role, pending }: { active: string; menu: [string, string][]; meName: string; role: string; pending: boolean }) {
  const { me, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(pathname);
  if (at !== pathname) { setAt(pathname); setOpen(false); }
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open]);
  const loggedIn = !!me?.loggedIn;
  const alertN = me?.isAdmin ? Number(me?.participationAlert ?? 0) : 0;
  const items: [string, string][] = [['홈', '/'], ...menu];
  const isOn = (label: string) => label === active || (label === '홈' && pathname === '/');
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 40, background: '#101218', color: '#EDE6D6', fontFamily: 'var(--font)', borderBottom: '1px solid #2A2E3A' }}>
      <div style={{ height: '56px', boxSizing: 'border-box', padding: '0 6px 0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', minHeight: '44px', color: '#EDE6D6' }}>
          <img src="/img/logo.png" alt="" width="32" height="32" style={{ width: '32px', height: '32px', borderRadius: '6px' }} />
          <span style={{ fontSize: '16px', fontWeight: 700 }}>요괴</span>
          <span style={{ fontSize: '12px', color: '#8F8A7E' }}>소운1</span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          {loggedIn && !pending && !open ? <span style={{ fontSize: '13px', fontWeight: 700, color: '#F2B84B', padding: '0 6px' }}>{pts(me?.points)}P</span> : null}
          <button type="button" aria-label={open ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={open} aria-controls="m-drawer" onClick={() => setOpen(!open)}
            style={{ position: 'relative', width: '44px', height: '44px', display: 'grid', placeItems: 'center', background: 'none', border: 0, borderRadius: '8px', color: '#EDE6D6', cursor: 'pointer' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
            </svg>
            {alertN && !open ? <span aria-hidden="true" style={{ position: 'absolute', top: '9px', right: '8px', width: '9px', height: '9px', borderRadius: '50%', background: '#E2604E', border: '2px solid #101218' }} /> : null}
          </button>
        </div>
      </div>
      {open ? (
        <div id="m-drawer" style={{ position: 'fixed', left: 0, right: 0, top: '57px', bottom: 0, zIndex: 40, background: '#101218', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          {loggedIn ? (
            <div style={{ margin: '16px 16px 8px', padding: '16px', background: '#1A1D26', border: '1px solid #2A2E3A', borderRadius: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {me?.avatarUrl ? <img src={me.avatarUrl} alt="" width="44" height="44" style={{ width: '44px', height: '44px', borderRadius: '50%' }} />
                  : <div aria-hidden="true" style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#2A2E3A', display: 'grid', placeItems: 'center', fontSize: '17px', fontWeight: 700, color: '#B9B3A5' }}>{meName.slice(0, 1)}</div>}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '17px', fontWeight: 700 }}>{meName}</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, padding: '1px 8px', borderRadius: '10px', color: '#101218', background: RANK_COLOR[role] || '#B9B3A5' }}>{role}</span>
                  </div>
                  {!pending ? <div style={{ fontSize: '13px', color: '#8F8A7E' }}>내 포인트 <b style={{ color: '#F2B84B' }}>{pts(me?.points)}P</b></div> : null}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '14px' }}>
                <Link to={pending ? '/join' : '/me'} style={{ minHeight: '44px', display: 'grid', placeItems: 'center', border: '1px solid #4A5062', borderRadius: '6px', fontSize: '15px' }}>{pending ? '내 가입 신청' : '내 정보'}</Link>
                <button type="button" onClick={() => { setOpen(false); logout(); }} style={{ minHeight: '44px', background: 'transparent', border: '1px solid #2A2E3A', borderRadius: '6px', fontSize: '15px', color: '#B9B3A5', cursor: 'pointer' }}>로그아웃</button>
              </div>
            </div>
          ) : (
            <div style={{ margin: '16px 16px 8px', display: 'grid', gap: '8px' }}>
              <Link to="/login" style={{ minHeight: '48px', display: 'grid', placeItems: 'center', background: '#F2B84B', color: '#101218', fontWeight: 700, borderRadius: '6px', fontSize: '16px' }}>디스코드로 로그인</Link>
              <Link to="/join" style={{ minHeight: '44px', display: 'grid', placeItems: 'center', border: '1px solid #4A5062', borderRadius: '6px', fontSize: '15px' }}>가입 신청하기</Link>
            </div>
          )}
          <nav aria-label="주 메뉴" style={{ padding: '8px 0' }}>
            {items.map(([label, href]) => {
              const cur = isOn(label);
              return (
                <Link key={label} to={href} onClick={() => setOpen(false)} aria-current={cur ? 'page' : undefined}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: '56px', padding: '0 20px', boxShadow: `inset 3px 0 0 ${cur ? '#F2B84B' : 'transparent'}`, color: cur ? '#F2B84B' : '#EDE6D6', fontSize: '17px', fontWeight: cur ? 700 : 500, borderBottom: '1px solid #1A1D26' }}>
                  <span>{label}{label === '관리' && alertN ? <span aria-label={`연속 미참 알림 ${alertN}명`} style={{ display: 'inline-block', minWidth: '20px', height: '20px', marginLeft: '8px', padding: '0 6px', boxSizing: 'border-box', borderRadius: '10px', background: '#E2604E', color: '#fff', fontSize: '12px', fontWeight: 700, lineHeight: '20px', textAlign: 'center', verticalAlign: '2px' }}>{alertN}</span> : null}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4A5062" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                </Link>
              );
            })}
          </nav>
          <p style={{ margin: 'auto 20px 24px', fontSize: '12px', color: '#8F8A7E' }}>도깨비의 세계 · 소운1 서버 요괴 문파</p>
        </div>
      ) : null}
    </header>
  );
}
