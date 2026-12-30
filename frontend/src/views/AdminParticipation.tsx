/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';

const UNREG = <span style={{ display: 'inline-block', marginLeft: '6px', padding: '1px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 700, verticalAlign: '2px', background: '#1C2236', color: '#8FA8FF', border: '1px solid #34406A', whiteSpace: 'nowrap' }}>미가입</span>;

const Cell = ({ k, size = 22 }: { k: any; size?: number }) => (
  <span title={k.tip} style={{ width: `${size}px`, height: `${size}px`, boxSizing: 'border-box', borderRadius: '4px', display: 'grid', placeItems: 'center', fontSize: '11px', fontWeight: 700, background: k.bg, color: k.fg, border: `1px solid ${k.border}` }}>{k.t}</span>
);

/** 다른 탭 위에 뜨는 알림 (운영진에게만 보임) */
export function PartBanner({ v, mobile }: { v: any; mobile: boolean }) {
  if (!v.absBanner) return null;
  const icon = (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#E2604E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', marginTop: mobile ? '2px' : 0 }}>
      <path d="M12 3 L22 20 H2 Z" /><path d="M12 10 V14 M12 17 V17.5" />
    </svg>
  );
  if (mobile) {
    return (
      <div role="status" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', margin: '0 0 14px', padding: '12px 14px', borderRadius: '10px', background: '#2A1714', border: '1px solid #6A2E28' }}>
        {icon}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: '14px' }}>콘텐츠를 2주 연속 참여하지 않은 문파원이 있어요.</p>
          <button type="button" onClick={v.absGo} style={{ marginTop: '4px', minHeight: '36px', padding: 0, background: 'none', border: 0, color: '#F08A7C', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}>보기 →</button>
        </div>
      </div>
    );
  }
  return (
    <div role="status" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 16px', marginBottom: '24px', padding: '14px 18px', borderRadius: '10px', background: '#2A1714', border: '1px solid #6A2E28' }}>
      {icon}
      <p style={{ flex: 1, minWidth: '280px', margin: 0, fontSize: '15px' }}>콘텐츠를 2주 연속 참여하지 않은 문파원이 있어요.</p>
      <button type="button" onClick={v.absGo} style={{ flex: 'none', minHeight: '40px', padding: '0 16px', borderRadius: '6px', border: '1px solid #E2604E', background: 'transparent', color: '#F08A7C', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}>보기 →</button>
    </div>
  );
}

function Legend({ v, size }: { v: any; size: number }) {
  return (
    <>
      {(v.absLegend as any[]).map((l: any) => (
        <span key={l.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <span style={{ width: `${size}px`, height: `${size}px`, boxSizing: 'border-box', borderRadius: '3px', display: 'grid', placeItems: 'center', fontSize: '10px', fontWeight: 700, background: l.bg, color: l.fg, border: `1px solid ${l.border}` }}>{l.t}</span>{l.label}
        </span>
      ))}
    </>
  );
}

const RULES = [
  <><strong style={{ color: '#EDE6D6' }}>확정된 주간</strong>만 봐요. 결과 캡처를 올린 회차 중 한 번도 참여하지 않으면 미참이에요.</>,
  <>결과 캡처도 직접 표시한 미참여도 없는 주는 기록 없음(–)으로 두고, 연속을 셀 때 건너뛰어요.</>,
  <>가입하거나 처음 동기화된 첫 주는 빼요. 미가입 캐릭터도 똑같이 세요.</>,
  <>2주 연속 미참이 있으면 운영진에게만 알려요. 관리 메뉴 옆 숫자와 이 페이지 위쪽 안내로요.</>,
];

export function PartTab({ v, mobile }: { v: any; mobile: boolean }) {
  const filters = (
    <div role="radiogroup" aria-label="보기" style={mobile
      ? { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '4px', padding: '4px', marginBottom: '10px', background: '#1A1D26', border: '1px solid #2A2E3A', borderRadius: '8px' }
      : { display: 'flex', gap: '4px', padding: '4px', background: '#1A1D26', border: '1px solid #2A2E3A', borderRadius: '8px' }}>
      {(v.absFilters as any[]).map((f: any) => (
        <button key={f.label} type="button" role="radio" aria-checked={f.on} onClick={f.pick} style={{ minHeight: mobile ? '40px' : '36px', padding: '0 14px', border: 0, borderRadius: '6px', fontSize: '14px', cursor: 'pointer', background: f.bg, color: f.fg, fontWeight: f.weight }}>
          {f.label} <span style={{ opacity: 0.8 }}>{f.n}</span>
        </button>
      ))}
    </div>
  );
  const chips = v.absShowContents ? (
    <div role="group" aria-label="콘텐츠" className={mobile ? 'hs' : undefined} style={mobile
      ? { display: 'flex', gap: '6px', overflowX: 'auto', margin: '0 -20px 12px', padding: '0 20px' }
      : { display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {(v.absContents as any[]).map((c: any) => (
        <button key={c.label} type="button" aria-pressed={c.on} onClick={c.pick} style={{ flex: 'none', minHeight: mobile ? '38px' : '36px', padding: '0 14px', borderRadius: '19px', fontSize: '13px', whiteSpace: 'nowrap', cursor: 'pointer', border: `1px solid ${c.border}`, background: c.bg, color: c.fg, fontWeight: c.weight }}>
          {c.label} <span style={{ opacity: 0.75 }}>{c.n}</span>
        </button>
      ))}
    </div>
  ) : null;
  const empty = v.absLoading ? '불러오는 중…' : v.absNoWeeks ? '아직 확정된 주간 기록이 없어요. 주간 포인트를 확정하면 여기에 쌓여요.' : v.absNone ? v.absNoneText : '';

  if (mobile) {
    return (
      <>
        <p style={{ margin: '0 0 4px', fontSize: '14px', color: '#B9B3A5' }}>문파원별 콘텐츠 참여 기록이에요. <b style={{ color: '#EDE6D6' }}>2주 연속 한 번도 참여하지 않은</b> 콘텐츠는 붉게 보여요.</p>
        {v.absBasis ? <p style={{ margin: '0 0 12px', fontSize: '12px', color: '#8F8A7E' }}>{v.absBasis}</p> : null}
        {filters}
        {chips}
        <div aria-hidden="true" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', marginBottom: '12px', fontSize: '12px', color: '#8F8A7E' }}>
          {v.absWeeks ? <span>칸: {v.absWeeks}</span> : null}
          <Legend v={v} size={16} />
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(v.absRows as any[]).map((r: any, i: number) => (
            <li key={i} style={{ padding: '12px', background: '#1A1D26', border: `1px solid ${r.cardBorder}`, borderRadius: '10px' }}>
              <div><b style={{ fontSize: '15px' }}>{r.name}</b>{r.unreg ? UNREG : null} <span style={{ fontSize: '12px', color: r.rankColor }}>{r.rank}</span></div>
              <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {(r.cs as any[]).map((c: any) => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                    <span style={{ flex: 'none', width: '76px', fontWeight: 700, color: c.nameColor }}>{c.name}</span>
                    <span style={{ display: 'flex', gap: '3px' }}>{(c.cells as any[]).map((k: any, j: number) => <Cell key={j} k={k} />)}</span>
                    {c.flagged ? <span style={{ marginLeft: 'auto', fontSize: '12px', fontWeight: 700, color: '#F08A7C' }}>{c.streak}주 연속 미참</span> : null}
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
        {empty ? <p style={{ margin: 0, padding: '24px 0', textAlign: 'center', fontSize: '14px', color: '#8F8A7E' }}>{empty}</p> : null}
        <p style={{ margin: '14px 0 0', fontSize: '12px', color: '#8F8A7E' }}>확정된 주간만 세요. 결과 캡처가 없는 주는 건너뛰고, 가입 첫 주는 빼요. 미가입 캐릭터도 똑같이 세요.</p>
      </>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 24px', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <p style={{ margin: 0, color: '#B9B3A5' }}>문파원별 콘텐츠 참여 기록이에요. <strong style={{ color: '#EDE6D6' }}>2주 연속 한 번도 참여하지 않은</strong> 콘텐츠는 붉게 표시해요.</p>
          {v.absBasis ? <p style={{ margin: 0, fontSize: '13px', color: '#8F8A7E' }}>{v.absBasis} · 다음 확정 때 다시 계산해요</p> : null}
        </div>
        {filters}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px', marginBottom: '12px' }}>
        {chips}
        <div aria-hidden="true" style={{ marginLeft: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: '12px', color: '#8F8A7E' }}>
          <Legend v={v} size={20} />
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="at">
          <thead>
            <tr>
              <th scope="col" style={{ width: '20%' }}>닉네임</th>
              {(v.absHeads as any[]).map((h: any) => (
                <th key={h.name} scope="col" style={{ width: '20%' }}>{h.name}<span style={{ display: 'block', fontSize: '11px', fontWeight: 400, color: '#8F8A7E', letterSpacing: 0 }}>{h.weeks}</span></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(v.absRows as any[]).map((r: any, i: number) => (
              <tr key={i}>
                <th scope="row" style={{ fontWeight: 700 }}>{r.name}{r.unreg ? UNREG : null}<span style={{ display: 'block', fontSize: '12px', fontWeight: 400, color: r.rankColor }}>{r.rank}</span></th>
                {(r.cs as any[]).map((c: any) => (
                  <td key={c.name}>
                    <div style={{ display: 'inline-flex', flexDirection: 'column', gap: '4px', padding: '6px', margin: '-6px', borderRadius: '8px', border: `1px solid ${c.box}`, background: c.boxBg }}>
                      <span style={{ display: 'flex', gap: '3px' }}>{(c.cells as any[]).map((k: any, j: number) => <Cell key={j} k={k} />)}</span>
                      {c.flagged ? <span style={{ fontSize: '12px', fontWeight: 700, color: '#F08A7C' }}>{c.streak}주 연속 미참</span> : null}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {empty ? <p style={{ margin: 0, padding: '32px 0', textAlign: 'center', color: '#8F8A7E' }}>{empty}</p> : null}
      <aside style={{ marginTop: '32px', padding: '18px 20px', background: '#1A1D26', border: '1px solid #2A2E3A', borderRadius: '10px', fontSize: '13px', color: '#B9B3A5' }}>
        <h3 style={{ margin: '0 0 8px', fontSize: '15px', color: '#EDE6D6' }}>이렇게 세요</h3>
        <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {RULES.map((r, i) => <Fragment key={i}><li>{r}</li></Fragment>)}
        </ul>
      </aside>
    </>
  );
}
