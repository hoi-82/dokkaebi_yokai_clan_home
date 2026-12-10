import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { roleName, useAuth } from '../lib/auth';
import { RANK_COLOR } from '../lib/fmt';

type Props = { active?: string; role?: string };

/** 공통 헤더. 로그인 상태는 서버에서 받은 값을 쓴다. */
export default function Header({ active = '' }: Props) {
  const { me, logout } = useAuth();
  const role = roleName(me);
  const isAdmin = !!me?.isAdmin;
  const pending = role === '승인 대기';
  const menu: [string, string][] = [['문파원', '/members'], ['일정', '/schedule'], ['레이드 버스', '/bus'], ['게시판', '/board']];
  if (isAdmin) menu.push(['관리', '/admin']);
  const meName = pending ? me?.discordName : me?.nickname || me?.discordName;
  return (
    <header style={{ background: '#101218', color: '#EDE6D6', fontFamily: "'Noto Sans KR', sans-serif", borderBottom: '1px solid #2A2E3A' }}>
      <nav style={{ maxWidth: '1240px', margin: '0 auto', padding: '18px 32px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#EDE6D6', textDecoration: 'none' }}>
          <img src="/img/logo.png" alt="요괴 홈" width="40" height="40" style={{ width: '40px', height: '40px', borderRadius: '6px' }} />
        </Link>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px' }}>
          {menu.map(([label, href]) => {
            const on = label === active;
            return (
              <Fragment key={label}>
                <Link to={href} style={{ padding: '10px 14px', fontSize: '15px', textDecoration: 'none', color: on ? '#F2B84B' : '#EDE6D6', fontWeight: on ? 700 : 400, boxShadow: `inset 0 -2px 0 ${on ? '#F2B84B' : 'transparent'}` }}>{label}</Link>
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
