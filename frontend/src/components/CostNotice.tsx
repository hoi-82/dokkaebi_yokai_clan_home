import { useEffect, useRef } from 'react';

/** 전투력 캡처 판독(유료 AI) 전에 띄우는 확인 창 */
export default function CostNotice({ count, onConfirm, onCancel }: { count: number; onConfirm: () => void; onCancel: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ok.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onCancel]);

  const li = { margin: '0 0 6px' };
  return (
    <div onClick={onCancel} style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(6, 7, 10, 0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="cost-title" aria-describedby="cost-desc" onClick={(e) => e.stopPropagation()}
        style={{ width: '100%', maxWidth: '480px', boxSizing: 'border-box', background: '#1A1D26', border: '1px solid #4A5062', borderRadius: '12px', padding: '28px 32px', boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)', display: 'flex', flexDirection: 'column', gap: '18px', color: '#EDE6D6' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: '36px', height: '36px', borderRadius: '50%', background: '#3A2A12', color: '#F2B84B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '20px' }}>!</span>
          <h2 id="cost-title" style={{ margin: 0, fontFamily: "'Noto Serif KR', serif", fontSize: '22px' }}>과금 안내</h2>
        </div>
        <div id="cost-desc" style={{ fontSize: '15px', lineHeight: 1.6, color: '#D8D2C4' }}>
          <p style={{ margin: '0 0 12px' }}>
            캡처 판독에는 <strong style={{ color: '#F2B84B' }}>유료 AI</strong>를 씁니다. 캡처를 올릴 때마다 장수만큼 요금이 나가니, 꼭 필요할 때만 올려 주세요.
          </p>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '14px', color: '#B9B3A5' }}>
            <li style={li}>같은 캡처를 여러 번 올리지 마세요.</li>
            <li style={li}>스크롤할 때 겹치는 부분은 조금만 남겨, 장수를 줄여 주세요.</li>
            <li style={li}>실패하면 연달아 다시 올리지 말고 잠시 뒤에 한 번만 시도해 주세요.</li>
          </ul>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" onClick={onCancel} style={{ minHeight: '44px', padding: '0 18px', background: 'transparent', color: '#EDE6D6', border: '1px solid #4A5062', borderRadius: '6px', fontSize: '15px', cursor: 'pointer' }}>취소</button>
          <button ref={ok} type="button" onClick={onConfirm} style={{ minHeight: '44px', padding: '0 18px', background: '#F2B84B', color: '#101218', border: 0, borderRadius: '6px', fontWeight: 700, fontSize: '15px', cursor: 'pointer' }}>캡처 {count}장 판독하기</button>
        </div>
      </div>
    </div>
  );
}
