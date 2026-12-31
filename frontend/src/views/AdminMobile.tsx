/* eslint-disable @typescript-eslint/no-explicit-any */
// 모바일 관리 화면: 메뉴 그리드와 넓은 표 대신 카드로 보는 동기화 · 기록 매칭 · 도술 현황 · 주간 포인트 적립
import type { CSSProperties, ReactNode } from 'react';

const UNREG = <span style={{ flex: 'none', marginLeft: '6px', fontSize: '11px', fontWeight: 700, padding: '0 6px', borderRadius: '4px', color: '#8FA8FF', background: '#1C2236', border: '1px solid #34406A', verticalAlign: '2px', whiteSpace: 'nowrap' }}>미가입</span>;
const card: CSSProperties = { padding: '12px', background: '#1A1D26', border: '1px solid #2A2E3A', borderRadius: '10px' };
const sel: CSSProperties = { width: '100%', minWidth: 0, height: '44px', boxSizing: 'border-box', padding: '0 10px', background: '#101218', border: '1px solid #4A5062', borderRadius: '6px', color: '#EDE6D6', fontSize: '15px' };
const field: CSSProperties = { display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', color: '#B9B3A5', minWidth: 0 };
const list: CSSProperties = { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' };
const ghost: CSSProperties = { width: '100%', minHeight: '44px', background: 'transparent', border: '1px solid #4A5062', borderRadius: '6px', color: '#EDE6D6', fontSize: '14px', cursor: 'pointer' };
const hiddenInput: CSSProperties = { position: 'absolute', width: '1px', height: '1px', opacity: 0 };

export function MMenu({ v }: { v: any }) {
  return (
    <>
      <nav aria-label="관리 메뉴" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
        {(v.mTabs as any[]).map((t: any) => (
          <button key={t.label} type="button" aria-pressed={t.selected} onClick={t.pick} style={{ position: 'relative', minHeight: '58px', padding: '6px 4px', borderRadius: '8px', border: `1px solid ${t.mBorder}`, background: t.mBg, color: t.mFg, fontSize: '13px', fontWeight: t.weight, lineHeight: 1.3, wordBreak: 'keep-all', cursor: 'pointer' }}>
            {t.label}
            {t.badge ? <span style={{ position: 'absolute', top: '-6px', right: '-4px', minWidth: '18px', height: '18px', padding: '0 5px', boxSizing: 'border-box', borderRadius: '9px', background: '#E2604E', color: '#fff', fontSize: '11px', fontWeight: 700, lineHeight: '18px' }}>{t.badge}</span> : null}
          </button>
        ))}
      </nav>
      <h2 style={{ margin: '20px 0 14px', paddingTop: '16px', borderTop: '1px solid #2A2E3A', fontSize: '19px' }}>{v.tabTitle}</h2>
    </>
  );
}

/** 화면 아래에 붙는 큰 버튼 */
function Sticky({ sub, children }: { sub?: ReactNode; children: ReactNode }) {
  return (
    <div style={{ position: 'sticky', bottom: 0, zIndex: 5, margin: '16px -20px -48px', padding: '12px 20px 16px', background: 'linear-gradient(to top, #101218 75%, rgba(16,18,24,0))', display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {sub ? <span style={{ fontSize: '12px', color: '#8F8A7E', textAlign: 'center' }}>{sub}</span> : null}
      {children}
    </div>
  );
}
const bigBtn = (on: boolean): CSSProperties => ({ flex: 1, minHeight: '50px', border: 0, borderRadius: '8px', fontSize: '16px', fontWeight: 700, background: on ? '#F2B84B' : '#2A2E3A', color: on ? '#101218' : '#6B6F7C', cursor: on ? 'pointer' : 'default' });

function Seg({ items, label }: { items: any[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'grid', gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: '4px', padding: '4px', marginBottom: '12px', background: '#1A1D26', border: '1px solid #2A2E3A', borderRadius: '8px' }}>
      {items.map((f: any) => (
        <button key={f.label} type="button" role="radio" aria-checked={f.on} onClick={f.pick} style={{ minHeight: '40px', padding: '0 4px', border: 0, borderRadius: '6px', fontSize: '14px', cursor: 'pointer', background: f.bg, color: f.fg, fontWeight: f.weight }}>
          {f.label}{f.n !== undefined ? <span style={{ opacity: 0.75 }}> {f.n}</span> : null}
        </button>
      ))}
    </div>
  );
}

function Chips({ items, label }: { items: any[]; label: string }) {
  return (
    <div className="hs" role="group" aria-label={label} style={{ display: 'flex', gap: '6px', overflowX: 'auto', margin: '0 -20px 12px', padding: '0 20px' }}>
      {items.map((c: any) => (
        <button key={c.label} type="button" aria-pressed={c.on} onClick={c.pick} style={{ flex: 'none', minHeight: '38px', padding: '0 14px', borderRadius: '19px', fontSize: '13px', whiteSpace: 'nowrap', cursor: 'pointer', border: `1px solid ${c.border}`, background: c.bg, color: c.fg, fontWeight: c.weight }}>
          {c.label}{c.n !== undefined && c.n !== '' ? <span style={{ opacity: 0.75 }}> {c.n}</span> : null}
        </button>
      ))}
    </div>
  );
}

const chip = (on: boolean) => ({ border: on ? '#F2B84B' : '#4A5062', bg: on ? '#2A2620' : 'transparent', fg: on ? '#F2B84B' : '#B9B3A5', weight: on ? 700 : 500 });

// ── 전투력 동기화 ──
export function MSync({ v }: { v: any }) {
  const checked = (on: boolean) => ({ bg: on ? '#F2B84B' : 'transparent', border: on ? '#F2B84B' : '#4A5062' });
  return (
    <>
      <label onDragOver={v.dragOver} onDragLeave={v.dragLeave} onDrop={v.drop} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', minHeight: '112px', padding: '16px', boxSizing: 'border-box', border: `2px dashed ${v.dzBorder}`, borderRadius: '12px', background: v.dzBg, textAlign: 'center', cursor: 'pointer' }}>
        <input type="file" accept="image/*" multiple onChange={v.pickFiles} style={hiddenInput} />
        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#F2B84B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M21 17 L15 12 L6 19" /></svg>
        <strong style={{ fontSize: '16px' }}>사진에서 캡처 고르기</strong>
        <span style={{ fontSize: '12px', color: '#8F8A7E' }}>문파원 목록을 스크롤하며 찍은 캡처 여러 장 · 겹쳐도 괜찮아요</span>
      </label>
      <button type="button" onClick={v.syncClip} style={{ ...ghost, marginTop: '8px' }}>복사한 캡처 붙여넣기</button>
      {v.syncClipMsgOn ? <p role="status" style={{ margin: '8px 0 0', fontSize: '13px', color: '#F2B84B' }}>{v.syncClipMsg}</p> : null}
      {(v.shots as any[]).length ? (
        <div className="hs" style={{ display: 'flex', gap: '10px', overflowX: 'auto', margin: '12px -20px 0', padding: '8px 20px 0' }}>
          {(v.shots as any[]).map((s: any, i: number) => (
            <div key={i} style={{ position: 'relative', flex: 'none', width: '72px' }}>
              <img src={s.url} alt="" style={{ display: 'block', width: '72px', height: '104px', objectFit: 'cover', borderRadius: '6px', background: '#22252F', border: '1px solid #2A2E3A' }} />
              {v.hasFiles ? <button type="button" onClick={() => v.removeShot(i)} aria-label={`${s.name} 빼기`} style={{ position: 'absolute', top: '-8px', right: '-8px', width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #101218', background: '#4A5062', color: '#fff', fontSize: '14px', lineHeight: 1, cursor: 'pointer' }}>×</button> : null}
              <span style={{ display: 'block', marginTop: '4px', fontSize: '11px', color: '#8F8A7E', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
            </div>
          ))}
        </div>
      ) : null}
      {v.hasFiles || !v.hasDraft ? (
        <button type="button" onClick={v.extract} disabled={v.busy || !v.hasFiles} style={{ marginTop: '12px', width: '100%', minHeight: '48px', borderRadius: '8px', background: v.hasFiles ? '#2A2620' : 'transparent', border: `1px solid ${v.hasFiles ? '#F2B84B' : '#2A2E3A'}`, color: v.hasFiles ? '#F2B84B' : '#6B6F7C', fontSize: '15px', fontWeight: 700, cursor: v.hasFiles ? 'pointer' : 'default' }}>{v.extractLabel}</button>
      ) : null}
      <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#8F8A7E' }}>{v.lastSync}</p>

      {v.hasDraft ? (
        <>
          <h3 style={{ margin: '20px 0 8px', fontSize: '16px' }}>판독 결과 <span style={{ fontSize: '13px', fontWeight: 400, color: '#8F8A7E' }}>{(v.syncRows as any[]).length}명 · 눌러서 고칠 수 있어요</span></h3>
          <Chips items={v.syncChips} label="결과 종류" />
          <ul style={list}>
            {(v.syncRowsShown as any[]).map((r: any, i: number) => {
              const c = checked(r.checked);
              return (
                <li key={i} style={{ ...card, borderColor: r.status === '일치' ? '#2A2E3A' : r.color === '#8FA8FF' ? '#34406A' : r.status === '캡처에 없음' ? '#5A4A22' : '#2F5A4E' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <button type="button" role="checkbox" aria-checked={r.checked} aria-label={`${r.name} 반영`} onClick={r.toggle} style={{ flex: 'none', width: '28px', height: '28px', marginTop: '2px', display: 'grid', placeItems: 'center', borderRadius: '6px', border: `2px solid ${c.border}`, background: c.bg, cursor: 'pointer', padding: 0 }}>
                      {r.checked ? <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#101218" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12 L10 17 L19 7" /></svg> : null}
                    </button>
                    <button type="button" onClick={r.toggleEdit} disabled={!r.toggleEdit} aria-expanded={!!r.editing} style={{ flex: 1, minWidth: 0, padding: 0, background: 'none', border: 0, color: 'inherit', textAlign: 'left', cursor: r.toggleEdit ? 'pointer' : 'default', font: 'inherit' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><b style={{ fontSize: '15px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</b><span style={{ flex: 'none', fontSize: '12px', fontWeight: 700, color: r.rankColor }}>{r.rank}</span></span>
                      <span style={{ display: 'block', fontSize: '13px', color: '#8F8A7E' }}>{r.prev} → <b style={{ color: '#EDE6D6' }}>{r.power}</b> <span style={{ color: r.diffColor }}>{r.diff}</span></span>
                    </button>
                    <span style={{ flex: 'none', padding: '1px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700, color: r.color, border: `1px solid ${r.color}`, whiteSpace: 'nowrap' }}>{r.status === '미연결 저장' ? '새 캐릭터' : r.status}</span>
                  </div>
                  {r.note ? <p style={{ margin: '6px 0 0 38px', fontSize: '12px', color: r.noteColor }}>{r.status === '미연결 저장' && r.note.startsWith('명부에 없음') ? '명부에 없음 · 미가입 캐릭터로 저장돼요' : r.note}</p> : null}
                  {r.hasLink ? (
                    <label style={{ ...field, margin: '8px 0 0 38px' }}>같은 사람 연결
                      <select onChange={r.link} value={(r.options as any[]).find((o: any) => o.selected)?.value} style={sel}>
                        {(r.options as any[]).map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </label>
                  ) : null}
                  {r.editing ? (
                    <div style={{ margin: '10px 0 0 38px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <label style={field}>닉네임<input type="text" value={r.name} onChange={r.setNick} style={{ ...sel, fontSize: '16px' }} /></label>
                      <label style={field}>전투력<input type="text" inputMode="numeric" value={r.powerRaw} onChange={r.setPower} style={{ ...sel, fontSize: '16px' }} /></label>
                      <span style={{ gridColumn: '1 / -1', fontSize: '12px', color: '#8F8A7E' }}>판독이 틀렸을 때만 고치세요. 고친 값으로 반영돼요.</span>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <p style={{ margin: '12px 0 0', fontSize: '12px', color: '#8F8A7E' }}>연결하지 않은 새 닉네임은 미가입 캐릭터로 저장돼요. 캡처에 없는 문파원에 체크하면 탈퇴 처리돼요.</p>
          <Sticky sub={`체크한 ${v.checkedCount}건만 반영돼요`}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={v.discardSync} disabled={v.busy} style={{ flex: 'none', minHeight: '50px', padding: '0 16px', background: '#101218', border: '1px solid #4A5062', borderRadius: '8px', color: '#B9B3A5', fontSize: '14px', cursor: 'pointer' }}>버리기</button>
              <button type="button" onClick={v.confirmSync} disabled={v.busy || !v.checkedCount} style={bigBtn(!v.busy && v.checkedCount > 0)}>선택한 {v.checkedCount}건 반영</button>
            </div>
          </Sticky>
        </>
      ) : null}
    </>
  );
}

// ── 기록 매칭 ──
export function MMatch({ v }: { v: any }) {
  const rec = v.matchView === '미연결 기록';
  return (
    <>
      <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#B9B3A5' }}>가입한 회원과 게임 기록을 이어 줘요. 연결하면 미가입 때 쌓인 전투력 기록과 포인트를 그대로 이어받아요.</p>
      <Seg items={v.matchViews} label="매칭 보기" />
      {rec ? (
        <>
          {v.unlinkedEmpty ? <p style={{ margin: 0, padding: '24px 0', textAlign: 'center', color: '#8F8A7E' }}>연결할 기록이 없어요.</p> : null}
          <ul style={list}>
            {(v.unlinked as any[]).map((u: any, i: number) => (
              <li key={i} style={card}>
                <div><b style={{ fontSize: '15px' }}>{u.name}</b>{u.unreg ? UNREG : null} <span style={{ fontSize: '12px', color: '#8F8A7E' }}>{u.rank}</span></div>
                <div style={{ fontSize: '12px', color: '#8F8A7E' }}>전투력 {u.power} · 첫 기록 {u.first} · {u.count}회</div>
                {u.hasHint ? (
                  <div style={{ marginTop: '10px', padding: '10px', borderRadius: '8px', background: '#1C2236', border: '1px solid #34406A' }}>
                    <div style={{ fontSize: '12px', color: '#8FA8FF' }}>비슷한 회원이 있어요</div>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>{u.hintLabel}</div>
                    <button type="button" onClick={u.quick} disabled={v.busy} style={{ marginTop: '8px', width: '100%', minHeight: '44px', border: 0, borderRadius: '6px', background: '#8FA8FF', color: '#101218', fontSize: '15px', fontWeight: 700, cursor: 'pointer' }}>이 회원과 연결</button>
                  </div>
                ) : null}
                <label style={{ ...field, marginTop: '10px' }}>{u.hasHint ? '다른 회원 계정과 연결' : '회원 계정과 연결'}
                  <select onChange={u.pick} value="" style={sel}>
                    <option value="">계정 선택</option>
                    {(v.accountOpts as any[]).map((a: any) => <option key={a.id} value={a.id}>{a.label}</option>)}
                  </select>
                </label>
                <label style={{ ...field, marginTop: '8px' }}>기존 기록과 합치기 (닉네임을 바꾼 경우)
                  <select onChange={u.merge} value="" style={sel}>
                    <option value="">합칠 기록 선택</option>
                    {(u.mergeOpts as any[]).map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </label>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#8F8A7E' }}>가입 때 적은 닉네임과 같은 기록이 없었던 회원이에요.</p>
          {!(v.accounts as any[]).length ? <p style={{ margin: 0, padding: '24px 0', textAlign: 'center', color: '#8F8A7E' }}>캐릭터가 없는 회원이 없어요.</p> : null}
          <ul style={list}>
            {(v.accounts as any[]).map((a: any, i: number) => (
              <li key={i} style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}><b style={{ fontSize: '15px', minWidth: 0 }}>{a.label}</b><span style={{ flex: 'none', fontSize: '12px', color: '#8F8A7E' }}>가입 {a.date}</span></div>
                <div style={{ fontSize: '12px', color: a.hintColor }}>{a.hint}</div>
                <label style={{ ...field, marginTop: '10px' }}>게임 기록 연결
                  <select onChange={a.linkTo} value="" style={sel}>
                    <option value="">기록 선택</option>
                    {(v.unlinked as any[]).map((u: any, j: number) => <option key={j} value={u.id}>{u.name} · {u.power}</option>)}
                  </select>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

// ── 도술 현황 ──
export function MSkill({ v }: { v: any }) {
  const views = (v.skillViews as any[]).map((x: any) => ({ ...x, label: x.label === '전체 강화 리스트' ? '문파원별' : x.label === '도술 타입별 돌파 리스트' ? '도술 타입별' : '조건 찾기', bg: x.on === 'true' ? '#F2B84B' : 'transparent', fg: x.on === 'true' ? '#101218' : '#B9B3A5', pick: x.pick }));
  const short = (v.styleCols as any[]).map((c: any) => c.name);
  const legend = (items: any[], title: string) => (
    <div aria-hidden="true" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', marginBottom: '10px', fontSize: '11px', color: '#8F8A7E' }}>
      <span>{title}</span>
      {items.map((l: any) => <span key={l.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '12px', height: '12px', borderRadius: '3px', background: l.bg }} />{l.label}</span>)}
    </div>
  );
  return (
    <>
      <Seg items={views} label="도술 현황 보기" />
      {v.viewLevel ? (
        <>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '13px', color: '#8F8A7E' }}>정렬
            <select onChange={v.sortLevel} value={(v.levelSortOpts as any[]).find((o: any) => o.selected)?.value} style={{ ...sel, flex: 1, width: 'auto', background: '#1A1D26' }}>
              {(v.levelSortOpts as any[]).map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          {legend(v.legend, v.unified ? '강화 레벨' : '계열 레벨')}
          <ul style={list}>
            {(v.levelRows as any[]).map((m: any, i: number) => (
              <li key={i} style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <a href={m.href} style={{ fontSize: '15px', fontWeight: 700, color: '#EDE6D6', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</a>
                  <span style={{ flex: 'none', fontSize: '12px', color: '#8F8A7E' }}>전투력 {m.power} · <span style={{ color: m.dateColor }}>{m.date}</span></span>
                </div>
                {v.unified ? (
                  <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#B9B3A5' }}>
                    <span title={m.uni.tip} style={{ display: 'inline-flex', alignItems: 'baseline', gap: '6px', padding: '4px 10px', borderRadius: '5px', background: m.uni.bg, color: m.uni.fg }}>
                      <span style={{ fontSize: '11px', opacity: 0.85 }}>강화 Lv</span><b style={{ fontSize: '15px' }}>{m.uni.text}</b>
                    </span>
                    보유 도술 {m.uni.owned}
                  </div>
                ) : (
                <div style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px' }}>
                  {(m.cells as any[]).map((c: any, j: number) => (
                    <span key={j} title={c.tip} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3px 0', borderRadius: '5px', background: c.bg, color: c.fg, lineHeight: 1.2 }}>
                      <span style={{ fontSize: '10px', opacity: 0.85 }}>{short[j]}</span><b style={{ fontSize: '14px' }}>{c.text}</b>
                    </span>
                  ))}
                </div>
                )}
              </li>
            ))}
          </ul>
          {(v.levelRows as any[]).length ? (
            <div style={{ ...card, marginTop: '12px', background: '#14161C' }}>
              <div style={{ fontSize: '13px', fontWeight: 700 }}>평균 레벨 <span style={{ fontWeight: 400, color: '#8F8A7E' }}>· 레벨을 올린 문파원만 · 미입력 {v.noInput}명</span></div>
              {v.unified ? <div style={{ marginTop: '6px', fontSize: '14px' }}>강화 Lv <b>{v.uniAvg}</b> <span style={{ color: '#8F8A7E', fontSize: '12px' }}>· Lv 40 이상 {v.uniHigh}</span></div> : (
              <div style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px' }}>
                {(v.styleAvg as any[]).map((a: any, j: number) => (
                  <span key={j} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3px 0', borderRadius: '5px', background: '#1A1D26', lineHeight: 1.2 }}>
                    <span style={{ fontSize: '10px', color: '#8F8A7E' }}>{short[j]}</span><b style={{ fontSize: '13px' }}>{a}</b>
                  </span>
                ))}
              </div>
              )}
            </div>
          ) : <p style={{ margin: 0, padding: '24px 0', textAlign: 'center', color: '#8F8A7E' }}>아직 도술 현황을 입력한 문파원이 없어요.</p>}
          <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#8F8A7E' }}>30일 넘게 갱신하지 않은 입력일은 붉게 보여요. 이름을 누르면 그 문파원 정보로 가요.</p>
        </>
      ) : null}
      {v.viewBreak ? (
        <>
          <Chips label="도술 타입" items={(v.typePicker as any[]).flatMap((g: any) => g.items).map((d: any) => ({ label: d.name, on: d.on, pick: d.pick, ...chip(d.on === 'true') }))} />
          <div style={{ ...card, marginBottom: '10px', background: '#14161C' }}>
            <div style={{ fontSize: '16px', fontWeight: 700 }}>{v.type.n} <span style={{ fontSize: '12px', fontWeight: 400, color: '#F2B84B' }}>{v.type.tag}</span></div>
            <div style={{ marginTop: '4px', fontSize: '13px', color: '#B9B3A5' }}>보유 {v.typeOwners}명 · 평균 {v.lvColLabel} {v.typeAvgLv} · 평균 돌파 {v.typeAvgBt}</div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '13px', color: '#8F8A7E' }}>정렬
            <select onChange={v.sortType} value={(v.typeSortOpts as any[]).find((o: any) => o.selected)?.value} style={{ ...sel, flex: 1, width: 'auto', background: '#1A1D26' }}>
              {(v.typeSortOpts as any[]).map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          {legend(v.btLegend, '돌파')}
          {(v.typeRows as any[]).length ? <div aria-hidden="true" style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, (v.typeCols as any[]).length)}, 1fr)`, gap: '4px', marginBottom: '6px', padding: '0 12px' }}>
            {(v.typeCols as any[]).map((c: any) => <span key={c.name} style={{ fontSize: '10px', color: '#8F8A7E', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>)}
          </div> : null}
          <ul style={list}>
            {(v.typeRows as any[]).map((m: any, i: number) => (
              <li key={i} style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}><b style={{ fontSize: '15px' }}>{m.name}</b><span style={{ fontSize: '13px', color: '#B9B3A5' }}>Lv <b style={{ color: '#EDE6D6' }}>{m.lv}</b> · 보유 {m.owned}</span></div>
                <div style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, (m.cells as any[]).length)}, 1fr)`, gap: '4px' }}>
                  {(m.cells as any[]).map((c: any, j: number) => <span key={j} title={c.tip} style={{ height: '32px', borderRadius: '5px', display: 'grid', placeItems: 'center', fontSize: '14px', fontWeight: 700, background: c.bg, color: c.fg, border: '1px solid #2A2E3A' }}>{c.text}</span>)}
                </div>
              </li>
            ))}
          </ul>
          {!(v.typeRows as any[]).length ? <p style={{ margin: 0, padding: '24px 0', textAlign: 'center', color: '#8F8A7E' }}>이 계열 도술을 가진 문파원이 없어요.</p> : null}
          <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#8F8A7E' }}>칸 숫자는 돌파 단계(0~10)예요. 점(·)은 그 도술이 없는 경우예요.{v.typeHidden}</p>
        </>
      ) : null}
      {v.viewFilter ? <MFilter v={v} /> : null}
    </>
  );
}

function MFilter({ v }: { v: any }) {
  return (
    <>
      <Seg items={v.fModes} label="조건을 묶는 방식" />
      <ol style={list}>
        {(v.fConds as any[]).map((c: any, i: number) => {
          const step = (d: number) => () => c.setN({ target: { value: Math.max(c.min, Math.min(c.max, c.n + d)) } });
          return (
            <li key={i} style={{ ...card, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#F2B84B' }}>{c.join}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#B9B3A5' }}>{c.hit}명 맞음</span>
                  <button type="button" onClick={c.remove} aria-label="이 조건 빼기" style={{ width: '36px', height: '36px', borderRadius: '6px', border: '1px solid #4A5062', background: 'transparent', color: '#B9B3A5', fontSize: '18px', cursor: 'pointer' }}>×</button>
                </span>
              </div>
              <select onChange={c.setKind} aria-label="조건 종류" value={(c.kindOpts as any[]).find((o: any) => o.selected)?.value} style={sel}>
                {(c.kindOpts as any[]).map((o: any) => <option key={o.value} value={o.value}>{o.value}</option>)}
              </select>
              {c.hasStyle ? (
              <div style={{ display: 'grid', gridTemplateColumns: c.isSkill ? '1fr 1.4fr' : '1fr', gap: '8px' }}>
                <select onChange={c.setStyle} aria-label="도술 타입" value={(c.styleOpts as any[]).find((o: any) => o.selected)?.value} style={sel}>
                  {(c.styleOpts as any[]).map((o: any) => <option key={o.value} value={o.value}>{o.value}</option>)}
                </select>
                {c.isSkill ? (
                  <select onChange={c.setSkill} aria-label="도술" value={(c.skillOpts as any[]).find((o: any) => o.selected)?.value} style={sel}>
                    {(c.skillOpts as any[]).map((o: any) => <option key={o.value} value={o.value}>{o.value}</option>)}
                  </select>
                ) : null}
              </div>
              ) : null}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#B9B3A5' }}>
                <span>{c.pre}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #4A5062', borderRadius: '6px', overflow: 'hidden' }}>
                  <button type="button" onClick={step(-1)} aria-label="줄이기" style={{ width: '44px', height: '44px', border: 0, background: '#101218', color: '#EDE6D6', fontSize: '18px', cursor: 'pointer' }}>−</button>
                  <input type="number" inputMode="numeric" min={c.min} max={c.max} value={c.n} onChange={(e) => c.setN({ target: { value: Math.max(c.min, Math.min(c.max, Number(e.target.value) || 0)) } })} aria-label={c.nLabel} style={{ width: '56px', height: '44px', boxSizing: 'border-box', padding: 0, textAlign: 'center', background: '#1A1D26', border: 0, borderLeft: '1px solid #4A5062', borderRight: '1px solid #4A5062', color: '#EDE6D6', fontSize: '16px', fontWeight: 700 }} />
                  <button type="button" onClick={step(1)} aria-label="늘리기" style={{ width: '44px', height: '44px', border: 0, background: '#101218', color: '#EDE6D6', fontSize: '18px', cursor: 'pointer' }}>+</button>
                </span>
                <span>{c.post}</span>
              </div>
            </li>
          );
        })}
      </ol>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
        <button type="button" onClick={v.fAdd} style={{ ...ghost, borderStyle: 'dashed' }}>+ 조건 추가</button>
        <button type="button" onClick={v.fSaveOpenFn} disabled={v.fSaveOff} style={{ ...ghost, color: v.fSaveBtnFg, borderColor: v.fSaveBtnBorder }}>조건 저장</button>
      </div>
      {v.fSavedMsgOn ? <p role="status" style={{ margin: '8px 0 0', fontSize: '13px', color: '#4FC1A6' }}>{v.fSavedMsg}</p> : null}
      {(v.fSaved as any[]).length ? (
        <div className="hs" style={{ display: 'flex', gap: '6px', overflowX: 'auto', margin: '10px -20px 0', padding: '0 20px', alignItems: 'center' }}>
          <span style={{ flex: 'none', fontSize: '12px', color: '#8F8A7E' }}>저장한 조건</span>
          {(v.fSaved as any[]).map((x: any) => (
            <span key={x.name} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', border: `1px solid ${x.border}`, borderRadius: '18px', background: x.bg }}>
              <button type="button" onClick={x.pick} aria-pressed={x.on} title={x.tip} style={{ minHeight: '36px', padding: '0 4px 0 12px', background: 'none', border: 0, color: x.fg, fontSize: '13px', whiteSpace: 'nowrap', cursor: 'pointer' }}>{x.name}</button>
              <button type="button" onClick={x.remove} aria-label={x.removeLabel} style={{ width: '32px', height: '36px', background: 'none', border: 0, color: '#8F8A7E', fontSize: '15px', cursor: 'pointer' }}>×</button>
            </span>
          ))}
        </div>
      ) : null}
      <h3 style={{ margin: '18px 0 8px', fontSize: '16px' }}>맞는 문파원 <span style={{ color: '#F2B84B' }}>{v.fHitCount}명</span> <span style={{ fontSize: '12px', fontWeight: 400, color: '#8F8A7E' }}>/ 입력 {v.fTotal}명 · 미입력 {v.fMissing}명 제외</span></h3>
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '40px', marginBottom: '4px', fontSize: '13px', color: '#B9B3A5' }}>
        <input type="checkbox" checked={v.fShowAll} onChange={v.fToggleAll} style={{ width: '18px', height: '18px', accentColor: '#F2B84B' }} />맞지 않는 문파원도 흐리게 보기
      </label>
      <ul style={{ ...list, gap: '6px' }}>
        {(v.fRows as any[]).map((r: any, i: number) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: '#1A1D26', border: '1px solid #2A2E3A', borderRadius: '8px', opacity: r.op }}>
            <span style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: '15px' }}>{r.name}</b>
              <span style={{ display: 'block', fontSize: '12px', color: '#8F8A7E' }}>{(r.cells as any[]).map((c: any, j: number) => `${(v.fHeads as string[])[j] ?? ''}: ${c.text}`).join(' · ')}</span>
            </span>
            <span style={{ flex: 'none', fontSize: '12px', fontWeight: 700, color: r.resColor }}>{r.res}</span>
          </li>
        ))}
      </ul>
      {v.fNone ? <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#8F8A7E' }}>조건에 맞는 문파원이 없어요. 숫자를 낮추거나 ‘하나라도 맞으면’으로 바꿔 보세요.</p> : null}
      {v.fSaveOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(6,7,10,0.78)', display: 'flex', alignItems: 'flex-end' }}>
          <form role="dialog" aria-modal="true" aria-labelledby="mfs-title" onSubmit={v.fSaveSubmit} style={{ width: '100%', boxSizing: 'border-box', background: '#1A1D26', borderRadius: '16px 16px 0 0', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 id="mfs-title" style={{ margin: 0, fontSize: '18px' }}>조건 저장</h2>
            <span style={{ fontSize: '12px', color: '#8F8A7E' }}>{v.fSaveModeText} · {(v.fHeads as string[]).join(' · ')}</span>
            <label style={field}>조건 이름<input type="text" value={v.fSaveName} onChange={v.fSaveInput} maxLength={20} placeholder="예: 레이드 딜러 후보" autoComplete="off" style={{ ...sel, fontSize: '16px', borderColor: v.fSaveInputBorder }} /></label>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: '12px' }}><span style={{ color: v.fSaveHintColor }}>{v.fSaveHint}</span><span style={{ color: '#8F8A7E' }}>{v.fSaveLen}/20</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '8px' }}>
              <button type="button" onClick={v.fSaveCancel} style={ghost}>취소</button>
              <button type="submit" disabled={v.fSaveBlocked} style={{ minHeight: '44px', border: 0, borderRadius: '6px', fontWeight: 700, background: v.fSaveSubmitBg, color: v.fSaveSubmitFg, cursor: v.fSaveSubmitCursor }}>{v.fSaveSubmitLabel}</button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}

// ── 주간 포인트 적립 ──
export function MWeekly({ v }: { v: any }) {
  const c = v.wkC;
  const k = v.wkCap;
  const tabs = (v.wkViews as any[]).map((x: any) => ({ label: x.label === '전투력 적립' ? '전투력' : x.label, n: '', on: x.on, pick: x.pick, ...chip(x.on === 'true') }));
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <button type="button" onClick={v.prevWeek} aria-label="이전 주" style={{ flex: 'none', width: '44px', height: '44px', borderRadius: '6px', border: '1px solid #4A5062', background: 'transparent', color: '#EDE6D6', fontSize: '18px', cursor: 'pointer' }}>‹</button>
        <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}><div style={{ fontWeight: 700, fontSize: '14px' }}>{v.wkPeriod}</div><div style={{ fontSize: '12px', color: '#F2B84B' }}>{v.wkStatus}</div></div>
        <button type="button" onClick={v.nextWeek} disabled={v.atLatest} aria-label="다음 주" style={{ flex: 'none', width: '44px', height: '44px', borderRadius: '6px', border: `1px solid ${v.atLatest ? '#2A2E3A' : '#4A5062'}`, background: 'transparent', color: v.atLatest ? '#4A5062' : '#EDE6D6', fontSize: '18px', cursor: v.atLatest ? 'default' : 'pointer' }}>›</button>
      </div>
      <Chips items={tabs} label="주간 적립 항목" />
      {v.wkIsPower ? (
        <>
          <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#B9B3A5' }}>그 주 마지막 전투력 기록 순위로 자동 계산해요.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
            {(v.wkTiers as any[]).map((t: any) => <span key={t.label} style={{ padding: '4px 10px', borderRadius: '6px', background: '#1A1D26', border: '1px solid #2A2E3A', fontSize: '12px', color: '#B9B3A5' }}>{t.label} <b style={{ color: '#F2B84B' }}>{t.p}P</b></span>)}
          </div>
          <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {(v.wkPowerRows as any[]).map((r: any, i: number) => (
              <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', minHeight: '48px', padding: '6px 0', borderBottom: '1px solid #22252E', borderTop: r.sep !== 'transparent' ? `1px solid ${r.sep}` : undefined }}>
                <span style={{ flex: 'none', width: '26px', textAlign: 'center', fontWeight: 700, color: '#8F8A7E' }}>{r.place}</span>
                <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: '15px' }}>{r.name}</b>{r.unreg ? UNREG : null}<span style={{ display: 'block', fontSize: '12px', color: '#8F8A7E' }}>{r.power}</span></span>
                <b style={{ flex: 'none', color: r.ptColor }}>{r.pt}P</b>
              </li>
            ))}
          </ol>
        </>
      ) : null}
      {v.wkIsContent ? (
        <>
          <section aria-label="1회차 결과 캡처" style={{ marginBottom: '16px', padding: '12px', background: '#14161C', border: `1px solid ${k.ring}`, borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}><b style={{ fontSize: '15px' }}>1회차 결과 캡처</b><span role="status" style={{ fontSize: '12px', fontWeight: 700, color: k.statusColor }}>{k.statusText}</span></div>
            {k.none ? (
              <>
                <label style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px', minHeight: '84px', border: '2px dashed #8A7340', borderRadius: '8px', background: '#1A1D26', cursor: 'pointer', textAlign: 'center' }}>
                  <input type="file" accept="image/*" onChange={k.pick} style={hiddenInput} />
                  <b style={{ fontSize: '14px', color: '#F2B84B' }}>사진에서 결과 캡처 한 장 고르기</b>
                  <span style={{ fontSize: '12px', color: '#8F8A7E' }}>콘텐츠 4개까지 한 번에 1회차를 채워요</span>
                </label>
                <button type="button" onClick={k.clip} style={ghost}>복사한 캡처 붙여넣기</button>
                <div style={{ padding: '8px 10px', borderRadius: '6px', background: '#1A1D26', fontSize: '12px', color: '#B9B3A5' }}><span style={{ display: 'block', color: '#8F8A7E' }}>이런 글자를 읽어요 · 적힌 이름은 미참여</span>요신 토벌령: 수란, 초석, 가지순대; 결계지 방어: 수란, 초석</div>
              </>
            ) : null}
            {k.lockedNone ? <p style={{ margin: 0, fontSize: '13px', color: '#8F8A7E' }}>이 주는 결과 캡처를 넣지 않았어요.</p> : null}
            {k.reading ? <p style={{ margin: 0, padding: '16px 0', textAlign: 'center', fontSize: '13px', color: '#8FA8FF' }}>캡처의 글자를 읽는 중이에요…</p> : null}
            {k.preview ? (
              <>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  {k.hasUrl ? <img src={k.url} alt="" style={{ flex: 'none', width: '56px', height: '44px', objectFit: 'cover', borderRadius: '6px', background: '#2B2D36' }} /> : null}
                  <p style={{ flex: 1, minWidth: 0, margin: 0, fontSize: '12px', lineHeight: 1.6, color: '#B9B3A5', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}><span style={{ display: 'block', color: '#8F8A7E' }}>읽은 글자</span>{k.raw}</p>
                </div>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {(k.rows as any[]).map((r: any) => (
                    <li key={r.name} style={{ padding: '8px 0', borderTop: '1px solid #22252E' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}><b style={{ fontSize: '14px', color: r.nameFg }}>{r.name}</b><span style={{ fontSize: '12px', fontWeight: 700, color: r.statusFg }}>{r.status}</span></div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                        {(r.names as string[]).map((n) => <span key={n} style={{ padding: '1px 8px', borderRadius: '10px', fontSize: '12px', background: '#2A1714', color: '#F08A7C' }}>{n}</span>)}
                        {r.empty ? <span style={{ fontSize: '12px', color: '#5A5E6B' }}>{r.emptyText}</span> : null}
                      </div>
                      {(r.unknown as any[]).map((u: any) => (
                        <label key={u.text} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', fontSize: '12px', color: '#F2B84B' }}>
                          <span style={{ flex: 'none', padding: '1px 8px', borderRadius: '10px', border: '1px dashed #F2B84B' }}>{u.text} ?</span>
                          <select value={u.value} onChange={u.pick} aria-label={`${u.text}는 누구인가요`} style={{ ...sel, flex: 1, height: '40px', fontSize: '14px' }}>
                            {(u.opts as any[]).map((o: any) => <option key={o.v} value={o.v}>{o.label}</option>)}
                          </select>
                        </label>
                      ))}
                    </li>
                  ))}
                </ul>
                <p style={{ margin: 0, fontSize: '12px', color: '#8F8A7E' }}>넣으면 캡처에 있는 콘텐츠의 1회차는 캡처대로 바뀌고, 없는 콘텐츠는 그대로 둬요. 노란 이름은 닉네임과 안 맞은 글자예요.{k.hasUnknown ? <b style={{ color: '#F2B84B' }}> 고르지 않으면 빼고 넣어요.</b> : null}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '8px' }}>
                  {k.review ? <button type="button" onClick={k.close} style={ghost}>닫기</button>
                    : <label style={{ ...ghost, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>다시 고르기<input type="file" accept="image/*" onChange={k.pick} style={hiddenInput} /></label>}
                  <button type="button" onClick={k.apply} disabled={!k.foundN || v.busy} style={{ minHeight: '44px', border: 0, borderRadius: '6px', background: k.foundN ? '#F2B84B' : '#3A3F4D', color: k.foundN ? '#101218' : '#8F8A7E', fontSize: '14px', fontWeight: 700, cursor: k.foundN ? 'pointer' : 'default' }}>{k.applyLabel}</button>
                </div>
              </>
            ) : null}
            {k.applied ? (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>{(k.summary as any[]).map((x: any) => <span key={x.name} style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '12px', border: `1px solid ${x.border}`, color: x.fg }}>{x.name} <b>{x.n}</b></span>)}</div>
                <div style={{ display: 'grid', gridTemplateColumns: c.locked ? '1fr' : '1fr 1fr', gap: '8px' }}>
                  <button type="button" onClick={k.reviewShot} style={{ ...ghost, minHeight: '40px', fontSize: '13px' }}>읽은 내용 보기</button>
                  {!c.locked ? <label style={{ ...ghost, minHeight: '40px', fontSize: '13px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>다른 캡처로 바꾸기<input type="file" accept="image/*" onChange={k.pick} style={hiddenInput} /></label> : null}
                </div>
              </>
            ) : null}
            {c.clipMsgOn ? <p role="status" style={{ margin: 0, fontSize: '13px', color: '#F2B84B' }}>{c.clipMsg}</p> : null}
          </section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
            <div><b style={{ fontSize: '16px' }}>{c.name}</b><span style={{ display: 'block', fontSize: '12px', color: '#8F8A7E' }}>만점 {c.pLabel}P · 참여한 비율만큼</span></div>
            {c.retry ? (
              <div role="radiogroup" aria-label="이번 주 도전 횟수" style={{ display: 'flex', gap: '4px', padding: '3px', background: '#1A1D26', border: '1px solid #2A2E3A', borderRadius: '8px' }}>
                {(c.attemptOpts as any[]).map((o: any) => <button key={o.label} type="button" role="radio" aria-checked={o.on} onClick={o.pick} style={{ minWidth: '44px', minHeight: '40px', border: 0, borderRadius: '6px', fontSize: '14px', cursor: 'pointer', background: o.bg, color: o.fg, fontWeight: o.weight }}>{o.label}</button>)}
              </div>
            ) : <span style={{ fontSize: '12px', color: '#8F8A7E' }}>재도전 없음 · 1회</span>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {(c.cards as any[]).map((a: any, i: number) => (
              <section key={i} aria-label={a.label} style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}><b>{a.label}</b><span style={{ fontSize: '11px', fontWeight: 700, padding: '1px 8px', borderRadius: '10px', color: a.tagFg, border: `1px solid ${a.tagFg}` }}>{a.tag}</span></div>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#8F8A7E' }}>{a.desc}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: '#B9B3A5' }}>미참여 <b style={{ color: '#F08A7C' }}>{a.outN}</b></span>
                  {(a.outs as string[]).map((t) => <span key={t} style={{ padding: '1px 8px', borderRadius: '10px', fontSize: '12px', background: '#2A1714', color: '#F08A7C' }}>{t}</span>)}
                </div>
              </section>
            ))}
          </div>
          {c.hasPending ? <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#F2B84B' }}>{c.pendingText}</p> : null}
          <div aria-hidden="true" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', margin: '14px 0 8px', fontSize: '12px', color: '#8F8A7E' }}>
            <span>칸을 눌러 바꿔요</span>
            {[['참여', '#1F3A33', '#4FC1A6'], ['미참여', '#3A1F1C', '#E2604E']].map(([l, bg, b]) => <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '14px', height: '14px', borderRadius: '3px', background: bg, border: `1px solid ${b}` }} />{l}</span>)}
          </div>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {(c.rows as any[]).map((r: any, i: number) => (
              <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '52px', padding: '4px 0', borderBottom: '1px solid #22252E' }}>
                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><b style={{ fontSize: '14px' }}>{r.name}</b>{r.unreg ? UNREG : null}</span>
                <span style={{ flex: 'none', display: 'flex', gap: '4px' }}>
                  {(r.marks as any[]).map((m: any) => <button key={m.num} type="button" onClick={m.toggle} disabled={m.disabled} aria-label={m.label} style={{ width: '44px', height: '40px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: m.cursor, background: m.bg, color: m.fg, border: `1px ${m.borderStyle} ${m.border}` }}>{m.num}{m.short}</button>)}
                </span>
                <b style={{ flex: 'none', width: '48px', textAlign: 'right', fontSize: '14px', color: r.ptColor }}>{r.pt}</b>
              </li>
            ))}
          </ul>
          <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#8F8A7E' }}>점수 = {c.pLabel}P × 참여 ÷ 도전 횟수 · 칸을 눌러 직접 표시할 수 있어요</p>
        </>
      ) : null}
      {v.wkIsTotal ? (
        <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {(v.wkTotalRows as any[]).map((r: any, i: number) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', minHeight: '56px', padding: '6px 0', borderBottom: '1px solid #22252E' }}>
              <span style={{ flex: 'none', width: '28px', height: '28px', borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '13px', fontWeight: 700, background: r.medalBg, color: r.medalFg }}>{r.place}</span>
              <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: '15px' }}>{r.name}</b>{r.unreg ? UNREG : null}<span style={{ display: 'block', fontSize: '12px', color: '#8F8A7E' }}>전투력 {r.powerPt} · 콘텐츠 {(r.cells as any[]).map((x: any) => x.v).join('/')} · 버스 {r.bus}</span></span>
              <b style={{ flex: 'none', fontSize: '16px', color: '#F2B84B' }}>{r.total}P</b>
            </li>
          ))}
        </ol>
      ) : null}
      {!(v.wkPowerRows as any[]).length && v.wkIsPower ? <p style={{ margin: 0, padding: '24px 0', textAlign: 'center', color: '#8F8A7E' }}>이 주에 적립할 문파원이 없어요.</p> : null}
      <Sticky sub={`${v.wkMemberCount}명 · 합계 ${v.wkGrand}P`}>
        <button type="button" onClick={v.confirmWeek} disabled={v.wkLocked} style={bigBtn(!v.wkLocked)}>{v.confirmLabel}</button>
      </Sticky>
    </>
  );
}
