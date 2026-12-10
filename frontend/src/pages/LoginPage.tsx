/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import LoginView from '../views/LoginView';
import { useAuth } from '../lib/auth';
import { api, errMsg } from '../lib/api';
import { toast } from '../components/ui';
import { inputStyle } from '../components/form';

// 서버가 /login?error=코드 로 돌려보낸 실패 이유
function loginError(code: string | null): string | null {
  if (code === null) return null;
  const why: Record<string, string> = {
    access_denied: '디스코드 승인을 취소했습니다.',
    authorization_request_not_found: '로그인 시작 정보가 사라졌습니다. 같은 브라우저에서 처음부터 다시 시도해 주세요.',
    invalid_client: '서버의 디스코드 앱 설정(Client ID/Secret)이 맞지 않습니다. 관리자에게 알려 주세요.',
    invalid_grant: '승인 코드가 만료되었거나 주소 설정이 맞지 않습니다. 다시 시도해 주세요.',
    invalid_token_response: '디스코드에서 로그인 토큰을 받지 못했습니다. 잠시 후 다시 시도하고, 계속되면 관리자에게 알려 주세요.',
    invalid_user_info_response: '디스코드 사용자 정보를 받지 못했습니다. 잠시 후 다시 시도해 주세요.',
  };
  const msg = why[code] ?? '디스코드 로그인에 실패했습니다. 다시 시도해 주세요.';
  return code ? `${msg} (오류 코드: ${code})` : msg;
}

export default function LoginPage() {
  const { me, refresh } = useAuth();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const [dev, setDev] = useState({ discordId: '', name: '', role: 'MEMBER', status: 'ACTIVE' });

  // 개발용 로그인: 백엔드가 DEV_LOGIN=true 일 때만 보인다
  const devPanel = me?.devLogin ? (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px', border: '1px dashed #4A5062', borderRadius: '8px' }}>
      <strong style={{ fontSize: '13px', color: '#F2B84B' }}>개발용 로그인 (운영에서는 꺼짐)</strong>
      <input style={inputStyle} placeholder="디스코드 ID (예: 1000)" value={dev.discordId} onChange={(e) => setDev({ ...dev, discordId: e.target.value })} />
      <input style={inputStyle} placeholder="이름" value={dev.name} onChange={(e) => setDev({ ...dev, name: e.target.value })} />
      <div style={{ display: 'flex', gap: '8px' }}>
        <select style={inputStyle} value={dev.role} onChange={(e) => setDev({ ...dev, role: e.target.value })}>
          {['SUPER', 'MASTER', 'VICE_MASTER', 'DRIVER', 'MEMBER'].map((r) => <option key={r}>{r}</option>)}
        </select>
        <select style={inputStyle} value={dev.status} onChange={(e) => setDev({ ...dev, status: e.target.value })}>
          {['ACTIVE', 'PENDING', 'GUEST'].map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      <button type="button" style={{ minHeight: '44px', border: '1px solid #F2B84B', background: 'transparent', color: '#F2B84B', borderRadius: '6px', cursor: 'pointer', font: 'inherit' }}
        onClick={async () => {
          try { await api('/api/auth/dev-login', { body: dev }); await refresh(); nav(dev.status === 'ACTIVE' ? '/' : '/join'); } catch (e) { toast(errMsg(e), true); }
        }}>개발용 로그인</button>
    </div>
  ) : null;

  const v = {
    loginUrl: '/oauth2/authorization/discord',
    error: loginError(sp.get('error')),
    devPanel,
  };
  return <LoginView v={v} />;
}
