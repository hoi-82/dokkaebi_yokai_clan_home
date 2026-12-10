import type { CSSProperties, ReactNode } from 'react';

/** 디자인 시안의 입력 칸 모양 */
export const inputStyle: CSSProperties = {
  width: '100%', height: '44px', boxSizing: 'border-box', padding: '0 12px', background: '#101218', border: '1px solid #4A5062',
  borderRadius: '6px', color: '#EDE6D6', font: 'inherit', fontSize: '15px',
};
export const labelStyle: CSSProperties = { display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px', color: '#B9B3A5' };
export const btnPrimary: CSSProperties = {
  minHeight: '44px', padding: '0 22px', background: '#F2B84B', color: '#101218', border: 0, borderRadius: '6px', fontWeight: 700, cursor: 'pointer', font: 'inherit',
};
export const btnGhost: CSSProperties = {
  minHeight: '44px', padding: '0 18px', background: 'transparent', border: '1px solid #4A5062', borderRadius: '6px', color: '#EDE6D6', cursor: 'pointer', font: 'inherit',
};

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label style={labelStyle}>{label}{children}</label>;
}

/** 화면 가운데 대화상자 (디자인 시안의 모달 틀) */
export function Modal({ title, sub, onClose, children, footer, width = 560 }: { title: string; sub?: string; onClose: () => void; children: ReactNode; footer?: ReactNode; width?: number }) {
  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(6, 7, 10, 0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div role="dialog" aria-modal="true" aria-label={title} style={{ width: '100%', maxWidth: `${width}px`, maxHeight: 'calc(100vh - 48px)', overflowY: 'auto', boxSizing: 'border-box', background: '#1A1D26', border: '1px solid #4A5062', borderRadius: '12px', padding: '28px 32px', color: '#EDE6D6', fontFamily: "'Noto Sans KR', sans-serif" }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <h2 style={{ margin: 0, fontFamily: "'Noto Serif KR', serif", fontSize: '24px' }}>{title}</h2>
            {sub ? <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#8F8A7E' }}>{sub}</p> : null}
          </div>
          <button type="button" onClick={onClose} aria-label="닫기" style={{ width: '44px', height: '44px', background: 'transparent', border: 0, color: '#B9B3A5', fontSize: '24px', cursor: 'pointer' }}>×</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>{children}</div>
        {footer ? <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px' }}>{footer}</div> : null}
      </div>
    </div>
  );
}
