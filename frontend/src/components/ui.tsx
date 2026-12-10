import Header from './Header';
import Footer from './Footer';
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState, type ReactNode } from 'react';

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
