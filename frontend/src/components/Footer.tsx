import { SITE } from '../site';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid #2A2E3A' }}>
      <div className="m-foot" style={{ maxWidth: '1240px', margin: '0 auto', padding: '32px', display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', fontSize: '13px', color: '#8F8A7E' }}>
        <span>© 요괴 · 도깨비의 세계 비공식 팬 문파 페이지</span>
        <span>
          {'문의: '}
          {SITE.contactUrl ? <a href={SITE.contactUrl} target="_blank" rel="noreferrer" style={{ color: '#B9B3A5' }}>{SITE.contactLabel}</a> : SITE.contactLabel}
        </span>
      </div>
    </footer>
  );
}
