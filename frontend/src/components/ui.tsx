import Header from './Header';
import Footer from './Footer';
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState, type ReactNode } from 'react';
import { onWaking } from '../lib/api';

/** 잠깐 떴다 사라지는 알림 */
let push: ((m: string, err?: boolean) => void) | null = null;
export const toast = (m: string, err = false) => push?.(m, err);

export function Toaster() {
  const [msg, setMsg] = useState<{ m: string; err: boolean; k: number } | null>(null);
  useEffect(() => {
    push = (m, err = false) => setMsg({ m, err, k: Date.now() });
    return () => { push = null; };
  }, []);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3200);
    return () => clearTimeout(t);
  }, [msg]);
  if (!msg) return null;
  return (
    <div role="status" style={{ position: 'fixed', left: '50%', bottom: '32px', transform: 'translateX(-50%)', zIndex: 100, padding: '12px 20px', borderRadius: '8px', background: msg.err ? '#3A1A1A' : '#1E212B', border: `1px solid ${msg.err ? '#E2604E' : '#4FC1A6'}`, color: '#EDE6D6', fontFamily: "'Noto Sans KR', sans-serif", fontSize: '15px', boxShadow: '0 8px 24px rgba(0,0,0,.4)' }}>
      {msg.m}
    </div>
  );
}

/** 로딩 · 오류 · 권한 없음 화면 */
export function PageMessage({ children }: { children: ReactNode }) {
  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '120px 32px', textAlign: 'center', color: '#B9B3A5', fontFamily: "'Noto Sans KR', sans-serif" }}>{children}</div>
  );
}

/** 헤더 · 푸터만 있는 빈 화면 (불러오는 중, 오류, 안내) */
export function Shell({ active = '', children }: { active?: string; children: ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#101218', color: '#EDE6D6', display: 'flex', flexDirection: 'column' }}>
      <Header active={active} />
      <div style={{ flex: 1 }}>{children}</div>
      <Footer />
    </div>
  );
}

/** 무료 서버가 잠에서 깨는 동안(요청이 3초 넘게 걸릴 때) 화면 위에 띄우는 안내 */
export function WakeBanner() {
  const [waking, setWaking] = useState(false);
  useEffect(() => onWaking(setWaking), []);
  if (!waking) return null;
  return (
    <div role="status" aria-live="polite" style={{ position: 'fixed', bottom: '96px', left: '50%', transform: 'translateX(-50%)', zIndex: 1000,
      display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 18px', background: '#1A1D26', border: '1px solid #F2B84B',
      borderRadius: '999px', color: '#EDE6D6', fontSize: '14px', fontFamily: "'Noto Sans KR', sans-serif", boxShadow: '0 6px 24px rgba(0,0,0,.4)' }}>
      <span aria-hidden="true" style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#F2B84B', animation: 'yk-pulse 1s ease-in-out infinite' }} />
      서버를 깨우는 중이에요 · 최대 1분 정도 걸려요
    </div>
  );
}
