// 디자인 시안(MemberDetail.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import YoMark from '../components/YoMark';
import { useMobile } from '../lib/useMobile';

const SR = { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } as const;

export default function MemberDetailView({ v }: { v: any }) {
  const mobile = useMobile();
  // 전투력 추이 · 도술 · 닉네임 이력은 탭으로 나눠 한 번에 하나만 보여 준다 (스크롤이 너무 길어서)
  const [tab, setTab] = useState<'power' | 'skills' | 'nick'>('power');
  const [grp, setGrp] = useState('전체');
  const [openSt, setOpenSt] = useState<string | null>(null);
  const nickCount = (v.nicknames?.length ?? 0) + (v.firstSeen ? 1 : 0);
  const TABS: ['power' | 'skills' | 'nick', string, string][] = [
    ['power', '전투력 추이', ''],
    ['skills', '도술', v.totalCount ? `${v.ownedCount}/${v.totalCount}` : ''],
    ['nick', '닉네임 이력', nickCount ? String(nickCount) : ''],
  ];
  const tabKey = (e: KeyboardEvent) => {
    const i = TABS.findIndex((t) => t[0] === tab);
    const n = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : -1;
    if (n < 0) return;
    e.preventDefault();
    setTab(TABS[n][0]);
    document.getElementById(`tab-${TABS[n][0]}`)?.focus();
  };
  const groups = ['전체', ...new Set((v.styles ?? []).map((st: any) => st.group as string))] as string[];
  const mStyles = (v.styles ?? []).filter((st: any) => grp === '전체' || st.group === grp);
  const openName = openSt === null ? mStyles[0]?.name : openSt;
  const tile = (c: any, i_c: number) => (
    <div key={i_c} style={{ width: mobile ? "auto" : "80px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
      <button type="button" onClick={c.toggle} disabled={c.locked} aria-pressed={c.on} aria-label={c.tip} title={c.tip} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", width: mobile ? "100%" : "80px", padding: "0", background: "transparent", border: "0", color: c.fg, cursor: c.cursor, opacity: 1 }}>
        <span style={{ position: "relative", display: "block", width: "52px", height: "52px", borderRadius: "8px", border: `2px solid ${c.ring}`, overflow: "hidden", background: "#101218" }}>
          <img src={c.icon} alt="" width="52" height="52" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", opacity: c.opacity, filter: c.filter }} />
          {c.showCheck ? <span aria-hidden="true" style={{ position: "absolute", right: "2px", bottom: "2px", width: "18px", height: "18px", borderRadius: "50%", background: "#F2B84B", color: "#101218", fontSize: "12px", fontWeight: "700", lineHeight: "18px", textAlign: "center" }}>✓</span> : null}
        </span>
        <span style={{ fontSize: "12px", lineHeight: "1.3", textAlign: "center", fontWeight: c.weight, minHeight: "31px", wordBreak: "keep-all" }}>{c.name}</span>
      </button>
      {c.showBadge ? <span style={{ minWidth: "52px", textAlign: "center", padding: "1px 6px", borderRadius: "4px", fontSize: "12px", fontWeight: "700", background: c.bg, color: c.badgeFg }}>{c.badge}</span> : null}
      {c.showSelect ? (
        <select value={c.btValue} onChange={c.setBt} aria-label={`${c.name} 돌파 단계`} style={{ width: "72px", height: mobile ? "36px" : "28px", padding: "0 4px", background: "#101218", border: "1px solid #4A5062", borderRadius: "4px", color: "#EDE6D6", fontSize: "12px" }}>
          {(c.opts as any[]).map((o: any, i_o: number) => <option key={i_o} value={o.v}>{o.label}</option>)}
        </select>
      ) : null}
    </div>
  );
  const levelEdit = (st: any) => (
    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
      <button type="button" onClick={st.dec} aria-label={`${st.name} 계열 레벨 낮추기`} style={{ width: mobile ? "44px" : "36px", height: mobile ? "44px" : "36px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>−</button>
      <label style={{ display: "flex", alignItems: "center", gap: "2px", fontSize: "13px", color: "#8F8A7E" }}>
        Lv
        <input type="number" min="0" max="100" value={st.level} onChange={st.setLevel} aria-label={`${st.name} 계열 레벨`} style={{ width: "52px", height: mobile ? "44px" : "36px", boxSizing: "border-box", textAlign: "center", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontWeight: "700" }} />
      </label>
      <button type="button" onClick={st.inc} aria-label={`${st.name} 계열 레벨 올리기`} style={{ width: mobile ? "44px" : "36px", height: mobile ? "44px" : "36px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>+</button>
    </div>
  );
  const ultBox = (st: any) => (
    <div title={st.ultTip} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", borderRadius: "8px", border: `1px solid ${st.ultBorder}`, background: "#161922" }}>
      <img src={st.ultIcon} alt="" width="40" height="40" style={{ flex: "none", width: "40px", height: "40px", borderRadius: "6px", opacity: st.ultOpacity, filter: st.ultFilter }} />
      <div style={{ minWidth: "0", display: "flex", flexDirection: "column", gap: "1px" }}>
        <span style={{ fontSize: "12px", color: "#8F8A7E" }}>궁극기</span>
        <span style={{ fontSize: "14px", fontWeight: "700", color: st.ultFg }}>{st.ultName}</span>
      </div>
    </div>
  );
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="문파원" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: mobile ? "20px 20px 16px" : "56px 32px 40px", display: "flex", flexDirection: "column", gap: mobile ? "4px" : "10px" }}>
          {!mobile ? <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>MEMBER</p> : null}
          {' '}
          <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: mobile ? "24px" : "44px", lineHeight: "1.2" }}>문파원 정보</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5", fontSize: mobile ? "13px" : undefined }}>전투력 추이와 도술 현황입니다. 본인은 {v.unified ? '도술 강화 레벨' : '계열 레벨'}과 가진 도술의 돌파 단계를 직접 입력하고 저장할 수 있습니다.</p>
        </div>
      </section>
      {' '}
      {v.denied ? (
        <>
          <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: mobile ? "16px 20px 48px" : "48px 32px 96px" }}>
            <div role="alert" style={{ maxWidth: "560px", margin: "24px auto", padding: "40px 32px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "12px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
              <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "24px" }}>로그인이 필요합니다</h2>
              {' '}
              <p style={{ margin: "0", color: "#B9B3A5" }}>문파원 상세 정보(전투력 추이 · 도술)는 로그인한 문파원만 볼 수 있습니다. 명부는 로그인 없이도 볼 수 있습니다.</p>
              {' '}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center", marginTop: "8px" }}>
                <Link to="/login" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 24px", background: "#F2B84B", color: "#101218", fontWeight: "700", borderRadius: "6px" }}>로그인</Link>
                {' '}
                <Link to="/members" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 24px", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }}>문파원 명부로</Link>
              </div>
            </div>
          </main>
        </>
      ) : null}
      {' '}
      {v.allowed ? (
        <>
          <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: mobile ? "16px 20px 48px" : "48px 32px 96px" }}>
            <Link to="/members" style={{ display: "inline-flex", alignItems: "center", minHeight: "40px", fontSize: "14px", color: "#B9B3A5", marginBottom: mobile ? "8px" : "16px" }}>← 문파원 명부</Link>
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "16px" : "24px", alignItems: "center", justifyContent: "space-between", paddingBottom: mobile ? "0" : "32px", borderBottom: mobile ? "0" : "1px solid #2A2E3A" }}>
              <div style={{ display: "flex", gap: mobile ? "14px" : "24px", alignItems: mobile ? "flex-start" : "center", width: mobile ? "100%" : undefined }}>
                <div style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                  <div style={{ position: "relative", width: mobile ? "88px" : "132px", height: mobile ? "88px" : "132px", overflow: "hidden", borderRadius: "10px", border: "1px solid #4A5062", background: "#101218" }}>
                    <div style={{ width: "132px", height: "132px", transform: mobile ? "scale(0.6667)" : undefined, transformOrigin: "0 0", position: "relative" }}>
                    {v.charSrc ? <img src={v.charSrc} alt={`${v.name} 캐릭터`} style={{ position: "absolute", left: `${v.charBig.left}px`, top: `${v.charBig.top}px`, width: `${v.charBig.w}px`, height: `${v.charBig.h}px`, maxWidth: "none", imageRendering: "pixelated" }} /> : <YoMark size={132} />}
                    </div>
                  </div>
                  {' '}
                  {v.canEdit ? (
                    <>
                      <button type="button" onClick={v.openCrop} style={{ minHeight: "36px", padding: mobile ? "0 8px" : "0 12px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: mobile ? "12px" : "13px", cursor: "pointer" }}>{mobile ? "이미지 변경" : "캐릭터 이미지 변경"}</button>
                    </>
                  ) : null}
                </div>
                {' '}
                <div style={{ flex: mobile ? "1" : undefined, minWidth: "0" }}>
                  {v.nickView ? (
                    <>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                        <span style={{ fontFamily: 'var(--font)', fontSize: mobile ? "22px" : "32px", fontWeight: "900", wordBreak: "break-all" }}>{v.name}</span>
                        <span style={{ fontSize: "12px", fontWeight: "700", padding: "2px 10px", borderRadius: "10px", background: v.roleColor, color: "#101218" }}>{v.roleLabel}</span>
                        {v.isMeNick ? (
                          <button type="button" onClick={v.nickOpen} style={{ minHeight: "32px", padding: "0 10px", display: "inline-flex", alignItems: "center", gap: "6px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "13px", cursor: "pointer" }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M4 20 H8 L19 9 L15 5 L4 16 Z"></path>
                              <path d="M13 7 L17 11"></path>
                            </svg>
                            닉네임 수정
                          </button>
                        ) : null}
                      </div>
                      <div style={{ fontSize: mobile ? "12px" : "14px", color: "#8F8A7E" }}>{v.subline}</div>
                      {v.nickSavedOn ? (
                        <div role="status" style={{ marginTop: "6px", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#4FC1A6", opacity: v.nickSavedO, transition: "opacity 0.6s ease" }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12 L10 17 L19 7"></path></svg>
                          닉네임을 바꿨어요. 다음 전투력 동기화부터 이 이름으로 맞춥니다.
                        </div>
                      ) : null}
                    </>
                  ) : null}
                  {v.nickEditing ? (
                    <form onSubmit={v.nickSave} aria-label="닉네임 수정" style={{ display: "flex", flexDirection: "column", gap: "8px", width: "min(440px, 100%)" }}>
                      <label htmlFor="nick-in" style={{ fontSize: "13px", color: "#B9B3A5" }}>새 닉네임</label>
                      <div style={{ display: "flex", flexWrap: mobile ? "wrap" : "nowrap", gap: "8px" }}>
                        <input id="nick-in" type="text" value={v.nickDraft} onChange={v.nickInput} maxLength={12} autoComplete="off" autoFocus aria-describedby="nick-help nick-check" style={{ flex: mobile ? "1 1 100%" : "1", minWidth: "0", height: "48px", boxSizing: "border-box", padding: "0 14px", background: "#101218", border: `1px solid ${v.nickBorder}`, borderRadius: "6px", color: "#EDE6D6", fontSize: "20px", fontWeight: "700" }} />
                        <button type="submit" disabled={v.nickBlocked} style={{ flex: mobile ? "1" : "none", minHeight: "48px", padding: "0 18px", background: v.nickBtnBg, color: v.nickBtnFg, border: "0", borderRadius: "6px", fontWeight: "700", cursor: v.nickBtnCursor }}>저장</button>
                        <button type="button" onClick={v.nickCancel} style={{ flex: mobile ? "1" : "none", minHeight: "48px", padding: "0 14px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                      </div>
                      <span id="nick-check" role="status" style={{ fontSize: "13px", fontWeight: "700", color: v.nickCheckColor }}>{v.nickCheck}</span>
                      <span id="nick-help" style={{ fontSize: "13px", color: "#8F8A7E" }}>
                        게임 안 닉네임과 똑같이 적어 주세요. 전투력 동기화 때 이 이름으로 문파원을 맞춥니다. 바꾼 기록은 닉네임 이력과 운영진 화면에 남아요.
                      </span>
                    </form>
                  ) : null}
                </div>
              </div>
              {' '}
              <div style={mobile ? { width: "100%", display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr", gap: "8px", padding: "12px 14px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "10px", boxSizing: "border-box" } : { display: "flex", gap: "40px" }}>
                <div>
                  <div style={{ fontSize: mobile ? "12px" : "13px", color: "#8F8A7E" }}>전투력</div>
                  <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "18px" : "30px", fontWeight: "700" }}>{v.nowPower}</div>
                </div>
                {' '}
                <div>
                  <div style={{ fontSize: mobile ? "12px" : "13px", color: "#8F8A7E" }}>문파 순위</div>
                  <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "18px" : "30px", fontWeight: "700" }}>{v.rankText}</div>
                </div>
                {' '}
                <div>
                  <div style={{ fontSize: mobile ? "12px" : "13px", color: "#8F8A7E" }}>포인트</div>
                  <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "18px" : "30px", fontWeight: "700", color: "#F2B84B" }}>{v.points}P</div>
                </div>
              </div>
            </div>
            {' '}
            <div role="tablist" aria-label="문파원 정보 보기" onKeyDown={tabKey} className="hs" style={{ display: "flex", gap: "4px", overflowX: "auto", borderBottom: "1px solid #2A2E3A", margin: mobile ? "20px -20px 0" : "32px 0 0", padding: mobile ? "0 20px" : "0" }}>
              {TABS.map(([k, label, sub]) => {
                const on = tab === k;
                return (
                  <button key={k} type="button" role="tab" id={`tab-${k}`} aria-selected={on} aria-controls={`panel-${k}`} tabIndex={on ? 0 : -1} onClick={() => setTab(k)}
                    style={{ flex: "none", minHeight: "48px", padding: mobile ? "0 12px" : "0 20px", background: "none", border: "0", boxShadow: `inset 0 -2px 0 ${on ? "#F2B84B" : "transparent"}`, color: on ? "#EDE6D6" : "#8F8A7E", fontWeight: on ? 700 : 500, fontSize: mobile ? "15px" : "17px", cursor: "pointer", whiteSpace: "nowrap" }}>
                    {label}
                    {sub ? <span style={{ marginLeft: "6px", fontSize: "12px", fontWeight: 700, color: on ? "#F2B84B" : "#8F8A7E" }}>{sub}</span> : null}
                  </button>
                );
              })}
            </div>
            {' '}
            {tab === 'power' ? (
            <section role="tabpanel" id="panel-power" aria-labelledby="tab-power" style={{ marginTop: mobile ? "16px" : "28px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <h2 style={{ margin: "0", fontSize: "14px", color: "#8F8A7E", fontWeight: "500" }}>
                  <span style={SR}>전투력 추이 </span>
                  동기화할 때마다 기록
                </h2>
                {' '}
                <div role="group" aria-label="기간" style={{ display: "flex", gap: "4px" }}>
                  {(v.ranges as any[]).map((r: any, i_r: number) => (
                    <Fragment key={i_r}>
                      <button type="button" onClick={r.pick} aria-pressed={r.on} style={{ minHeight: mobile ? "40px" : "36px", padding: mobile ? "0 12px" : "0 14px", borderRadius: "6px", border: "0", fontSize: "13px", cursor: "pointer", background: r.bg, color: r.fg, fontWeight: r.weight }}>{r.label}</button>
                    </Fragment>
                  ))}
                </div>
              </div>
              {' '}
              <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#B9B3A5" }}>{v.rangeText}</p>
              {v.noHistory ? (
                <p style={{ margin: "0", padding: "48px 0", textAlign: "center", color: "#8F8A7E", border: "1px dashed #2A2E3A", borderRadius: "8px" }}>아직 동기화된 전투력 기록이 없습니다.</p>
              ) : null}
              <div style={{ display: v.noHistory ? "none" : "block" }}>
              {' '}
              <div style={{ position: "relative", height: mobile ? "200px" : "300px", paddingLeft: mobile ? "52px" : "64px" }}>
                {(v.yTicks as any[]).map((t: any, i_t: number) => (
                  <Fragment key={i_t}>
                    <span style={{ position: "absolute", left: "0", width: mobile ? "46px" : "56px", textAlign: "right", fontSize: mobile ? "11px" : "12px", color: "#8F8A7E", transform: "translateY(-50%)", top: t.top }}>{t.label}</span>
                  </Fragment>
                ))}
                {' '}
                <div style={{ position: "relative", height: "100%" }}>
                  <svg viewBox="0 0 1000 300" preserveAspectRatio="none" width="100%" height={mobile ? 200 : 300} role="img" aria-label={v.ariaLabel} style={{ display: "block", overflow: "visible" }}>
                    <path d={v.gridPath} fill="none" stroke="#2A2E3A" strokeWidth="1" vectorEffect="non-scaling-stroke"></path>
                    {' '}
                    <polyline points={v.linePts} fill="none" stroke="#F2B84B" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke"></polyline>
                  </svg>
                  {' '}
                  <span aria-hidden="true" style={{ position: "absolute", width: "10px", height: "10px", margin: "-7px 0 0 -7px", borderRadius: "50%", background: "#F2B84B", border: "2px solid #101218", left: v.last.left, top: v.last.top }}></span>
                  {' '}
                  {v.hasHover ? (
                    <>
                      <span aria-hidden="true" style={{ position: "absolute", top: "0", bottom: "0", width: "1px", background: "#4A5062", left: v.hov.left }}></span>
                      {' '}
                      <span aria-hidden="true" style={{ position: "absolute", width: "10px", height: "10px", margin: "-7px 0 0 -7px", borderRadius: "50%", background: "#F2B84B", border: "2px solid #101218", left: v.hov.left, top: v.hov.top }}></span>
                      {' '}
                      <div style={{ position: "absolute", transform: `translate(${v.hov.shift}, -110%)`, left: v.hov.left, top: v.hov.top, background: "#232734", border: "1px solid #4A5062", borderRadius: "6px", padding: "8px 12px", whiteSpace: "nowrap", pointerEvents: "none" }}>
                        <div style={{ fontSize: "12px", color: "#B9B3A5" }}>{v.hov.date}</div>
                        {' '}
                        <div style={{ fontFamily: 'var(--font)', fontSize: "18px", fontWeight: "700" }}>{v.hov.value}</div>
                        {' '}
                        <div style={{ fontSize: "12px", color: "#B9B3A5" }}>{v.hov.delta}</div>
                      </div>
                    </>
                  ) : null}
                  {' '}
                  <div onMouseLeave={v.leave} style={{ position: "absolute", inset: "0", display: "flex" }}>
                    {(v.pts as any[]).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <span onMouseEnter={p.enter} style={{ flex: "1", height: "100%" }}></span>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </div>
              {' '}
              <div style={{ display: "flex", justifyContent: "space-between", paddingLeft: mobile ? "52px" : "64px", marginTop: "8px", fontSize: mobile ? "11px" : "12px", color: "#8F8A7E" }}>
                {(v.xLabels as any[]).map((x: any, i_x: number) => (
                  <Fragment key={i_x}>
                    <span>{x}</span>
                  </Fragment>
                ))}
              </div>
              {' '}
              <details style={{ marginTop: "12px", fontSize: "14px", color: "#B9B3A5" }}>
                <summary style={{ cursor: "pointer", minHeight: mobile ? "44px" : "32px", lineHeight: mobile ? "44px" : undefined }}>표로 보기</summary>
                {' '}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "4px 16px", paddingTop: "8px" }}>
                  {(v.pts as any[]).map((p: any, i_p: number) => (
                    <Fragment key={i_p}>
                      <span>
                        {p.date}{" · "}
                        <strong style={{ color: "#EDE6D6" }}>{p.value}</strong>
                      </span>
                    </Fragment>
                  ))}
                </div>
              </details>
              </div>
            </section>
            ) : null}
            {' '}
            {tab === 'skills' ? (
            <section role="tabpanel" id="panel-skills" aria-labelledby="tab-skills" style={{ marginTop: mobile ? "16px" : "28px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center" }}>
                <h2 style={{ margin: "0", fontSize: mobile ? "13px" : "14px", color: "#8F8A7E", fontWeight: "500" }}>
                  <span style={SR}>도술 </span>
                  {"보유 "}{v.ownedCount}{" / "}{v.totalCount}{" · 마지막 저장 "}{v.savedAt}
                </h2>
                {' '}
                {v.canEdit ? (
                  <>
                    <div style={{ display: "flex", gap: "8px" }}>
                      {v.editing ? (
                        <>
                          <button type="button" onClick={v.cancel} style={{ minHeight: "44px", padding: "0 18px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                        </>
                      ) : null}
                      {' '}
                      <button type="button" onClick={v.editBtn} style={{ minHeight: "44px", padding: "0 22px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>{v.editLabel}</button>
                    </div>
                  </>
                ) : null}
              </div>
              {' '}
              {v.unified ? (
                <div style={{ marginTop: mobile ? "12px" : "20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px", padding: mobile ? "12px 14px" : "16px 24px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: mobile ? "10px" : "8px" }}>
                  <div style={{ flex: "1 1 200px", minWidth: "0" }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                      <h3 style={{ margin: "0", fontSize: mobile ? "15px" : "16px" }}>도술 강화 레벨</h3>
                      {!v.editing ? <span style={{ fontFamily: 'var(--font)', fontSize: mobile ? "22px" : "26px", fontWeight: "700", color: v.lvAllColor }}>{v.lvAllText}</span> : null}
                    </div>
                    <p style={{ margin: "2px 0 0", fontSize: mobile ? "12px" : "13px", color: "#8F8A7E" }}>모든 도술에 같은 강화 레벨이 적용돼요. 2027.01.06부터 12계열 강화가 하나로 합쳐졌어요.</p>
                  </div>
                  {v.editing ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <button type="button" onClick={v.lvAllDec} aria-label="도술 강화 레벨 낮추기" style={{ width: mobile ? "44px" : "36px", height: mobile ? "44px" : "36px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>−</button>
                      <label style={{ display: "flex", alignItems: "center", gap: "2px", fontSize: "13px", color: "#8F8A7E" }}>
                        Lv
                        <input type="number" min="0" max="100" value={v.lvAll} onChange={v.lvAllSet} aria-label="도술 강화 레벨" style={{ width: "60px", height: mobile ? "44px" : "36px", boxSizing: "border-box", textAlign: "center", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontWeight: "700" }} />
                      </label>
                      <button type="button" onClick={v.lvAllInc} aria-label="도술 강화 레벨 올리기" style={{ width: mobile ? "44px" : "36px", height: mobile ? "44px" : "36px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>+</button>
                    </div>
                  ) : null}
                </div>
              ) : null}
              {mobile ? (
                <div className="hs" role="group" aria-label="계열 묶음" style={{ margin: "12px -20px 0", padding: "0 20px", display: "flex", gap: "8px", overflowX: "auto" }}>
                  {groups.map((g) => {
                    const on = g === grp;
                    return <button key={g} type="button" aria-pressed={on} onClick={() => { setGrp(g); setOpenSt(null); }} style={{ flex: "none", minHeight: "40px", padding: "0 14px", borderRadius: "20px", fontSize: "14px", cursor: "pointer", border: `1px solid ${on ? "#EDE6D6" : "#4A5062"}`, background: on ? "#EDE6D6" : "transparent", color: on ? "#101218" : "#EDE6D6" }}>{g}</button>;
                  })}
                </div>
              ) : null}
              <div style={{ display: mobile ? "none" : "block", marginTop: "20px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", marginBottom: "12px" }}>
                  <h3 style={{ margin: "0", fontSize: "16px" }}>계열 한눈에 보기</h3>
                  {' '}
                  <button type="button" onClick={v.showAll} style={{ minHeight: "36px", padding: "0 12px", background: "transparent", border: `1px solid ${v.allBorder}`, borderRadius: "6px", color: v.allFg, fontSize: "13px", cursor: "pointer" }}>전체 계열 보기</button>
                </div>
                {' '}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 0" }}>
                  {(v.overview as any[]).map((grp: any, i_grp: number) => (
                    <Fragment key={i_grp}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "0 20px", borderLeft: `1px solid ${grp.line}` }}>
                        <div style={{ fontSize: "13px", color: "#B9B3A5", fontWeight: "700", letterSpacing: "0.1em" }}>{grp.label}</div>
                        {' '}
                        <div style={{ display: "flex", gap: "4px" }}>
                          {(grp.items as any[]).map((d: any, i_d: number) => (
                            <Fragment key={i_d}>
                              <button type="button" onClick={d.pick} aria-pressed={d.on} aria-label={d.label} style={{ width: "72px", display: "flex", flexDirection: "column", alignItems: "center", gap: "2px", padding: "4px 0", background: "transparent", border: "0", cursor: "pointer", color: "#EDE6D6" }}>
                                <span style={{ position: "relative", width: "60px", height: "60px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                  <span aria-hidden="true" style={{ position: "absolute", width: "40px", height: "40px", transform: "rotate(45deg)", borderRadius: "6px", background: d.fill, border: `2px solid ${d.border}`, boxShadow: `0 0 0 3px #1A1D26, 0 0 0 4px ${d.halo}` }}></span>
                                  {' '}
                                  <img src={d.glyph} alt="" width="30" height="30" style={{ position: "relative", width: "30px", height: "30px", opacity: d.glyphOpacity }} />
                                </span>
                                {' '}
                                <span style={{ fontSize: "13px", fontWeight: "700" }}>{d.name}</span>
                                {' '}
                                <span style={{ fontSize: "12px", color: d.lvColor }}>{d.lvText}</span>
                              </button>
                            </Fragment>
                          ))}
                        </div>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
              {' '}
              <div style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "4px 16px" : "12px 24px", justifyContent: mobile ? "flex-start" : "flex-end", alignItems: "center", marginTop: mobile ? "8px" : "16px", fontSize: mobile ? "12px" : "13px", color: "#B9B3A5" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: mobile ? "44px" : "36px", cursor: "pointer" }}>
                  <input type="checkbox" checked={v.onlyOwned} onChange={v.toggleOnly} style={{ width: "18px", height: "18px", accentColor: "#F2B84B" }} />
                  보유한 도술만 보기
                </label>
                {' '}
                <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                  {"돌파 "}
                  {(v.legend as any[]).map((l: any, i_l: number) => (
                    <Fragment key={i_l}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <span style={{ width: "18px", height: "12px", borderRadius: "3px", background: l.bg, border: "1px solid #2A2E3A" }}></span>
                        {l.label}
                      </span>
                    </Fragment>
                  ))}
                </span>
              </div>
              {' '}
              {v.editing ? (
                <>
                  <p style={{ margin: "8px 0 0", fontSize: "14px", color: "#B9B3A5" }}>
                    가진 도술 아이콘을 눌러 체크하고, 체크한 도술의 돌파 단계(0~10)를 고르세요. {v.unified ? '도술 강화 레벨(0~100)은 위에서 맞춥니다.' : '계열 레벨(0~100)은 각 계열 왼쪽에서 맞춥니다.'} 궁극기는 돌파가 없어서 고르지 않습니다. 같은 계열 일반 도술을 3개 이상 체크하면 자동으로 활성화됩니다.
                  </p>
                </>
              ) : null}
              {' '}
              {mobile ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "12px" }}>
                {(mStyles as any[]).map((st: any) => {
                  const open = openName === st.name;
                  return (
                    <article key={st.name} style={{ background: "#1A1D26", border: `1px solid ${open ? "#4A5062" : "#2A2E3A"}`, borderRadius: "10px" }}>
                      <button type="button" aria-expanded={open} onClick={() => setOpenSt(open ? '' : st.name)} style={{ width: "100%", minHeight: "60px", display: "flex", alignItems: "center", gap: "12px", padding: "8px 14px", background: "none", border: "0", color: "#EDE6D6", textAlign: "left", cursor: "pointer" }}>
                        <span style={{ position: "relative", flex: "none", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span aria-hidden="true" style={{ position: "absolute", width: "28px", height: "28px", transform: "rotate(45deg)", borderRadius: "4px", background: st.fill, border: `2px solid ${st.border}` }}></span>
                          <img src={st.glyph} alt="" width="22" height="22" style={{ position: "relative", width: "22px", height: "22px" }} />
                        </span>
                        <span style={{ flex: "1", minWidth: "0" }}>
                          <span style={{ fontSize: "16px", fontWeight: 700 }}>{st.name}</span>{" "}
                          <span style={{ fontSize: "12px", color: "#8F8A7E" }}>{st.group}</span>
                          <span style={{ display: "block", fontSize: "12px", color: "#F2B84B", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{st.tag}</span>
                        </span>
                        <span style={{ flex: "none", fontSize: "13px", fontWeight: 700, color: st.lvColor }}>{st.levelText}<span style={{ color: "#8F8A7E", fontWeight: 500 }}>{st.levelText ? " · " : "보유 "}{st.owned}/{st.total}</span></span>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8F8A7E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", transform: open ? "rotate(180deg)" : undefined }}><path d="M6 9l6 6 6-6" /></svg>
                      </button>
                      {open ? (
                        <div style={{ padding: "0 14px 16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                          <p style={{ margin: "0", fontSize: "13px", color: "#B9B3A5", lineHeight: "1.5" }}>{st.desc}</p>
                          {st.edit ? levelEdit(st) : null}
                          {ultBox(st)}
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "12px 4px" }}>
                            {(st.tiles as any[]).map(tile)}
                          </div>
                          {st.empty ? <span style={{ fontSize: "13px", color: "#8F8A7E" }}>보유한 도술이 없습니다</span> : null}
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
              ) : null}
              <div style={{ display: mobile ? "none" : "flex", flexDirection: "column", gap: "12px", marginTop: "16px" }}>
                {(v.styles as any[]).map((st: any, i_st: number) => (
                  <Fragment key={i_st}>
                    <article style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px", display: "flex", flexWrap: "wrap", gap: "16px 28px" }}>
                      <div style={{ flex: "0 0 250px", display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <span style={{ position: "relative", flex: "none", width: "52px", height: "52px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <span aria-hidden="true" style={{ position: "absolute", width: "36px", height: "36px", transform: "rotate(45deg)", borderRadius: "5px", background: st.fill, border: `2px solid ${st.border}` }}></span>
                            {' '}
                            <img src={st.glyph} alt="" width="26" height="26" style={{ position: "relative", width: "26px", height: "26px" }} />
                          </span>
                          {' '}
                          <div style={{ minWidth: "0" }}>
                            <h3 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "21px", fontWeight: "700", lineHeight: "1.3" }}>
                              {st.name}{" "}
                              <span style={{ fontFamily: 'var(--font)', fontSize: "12px", fontWeight: "500", color: "#8F8A7E" }}>{st.group}</span>
                            </h3>
                            {' '}
                            <div style={{ fontSize: "13px", color: "#F2B84B", fontWeight: "700" }}>{st.tag}</div>
                          </div>
                        </div>
                        {' '}
                        <p style={{ margin: "0", fontSize: "13px", color: "#B9B3A5", lineHeight: "1.5" }}>{st.desc}</p>
                        {' '}
                        {st.view ? (
                          <>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                              <span style={{ fontSize: "13px", color: "#8F8A7E" }}>계열 레벨</span>
                              <span style={{ fontFamily: 'var(--font)', fontSize: "26px", fontWeight: "700", color: st.lvColor }}>{st.levelText}</span>
                              <span style={{ fontSize: "13px", color: "#B9B3A5" }}>{"· 보유 "}{st.owned}/{st.total}</span>
                            </div>
                          </>
                        ) : null}
                        {' '}
                        {st.ownView ? <div style={{ fontSize: "13px", color: "#B9B3A5" }}>{"보유 "}<strong style={{ color: st.lvColor }}>{st.owned}</strong>/{st.total}</div> : null}
                        {st.edit ? levelEdit(st) : null}
                        {ultBox(st)}
                      </div>
                      {' '}
                      <div style={{ flex: "1 1 560px", minWidth: "0", display: "flex", flexWrap: "wrap", gap: "10px 8px", alignContent: "flex-start" }}>
                        {(st.tiles as any[]).map(tile)}
                        {' '}
                        {st.empty ? (
                          <>
                            <span style={{ fontSize: "13px", color: "#8F8A7E", alignSelf: "center" }}>보유한 도술이 없습니다</span>
                          </>
                        ) : null}
                      </div>
                    </article>
                  </Fragment>
                ))}
              </div>
              {' '}
              <p style={{ margin: "12px 0 0", fontSize: mobile ? "12px" : "13px", color: "#8F8A7E" }}>
                도술 12계열 106개(일반 도술 94개 + 계열별 궁극기 12개) · 2026.12 기준. 계열 분류·설명·아이콘은 공식 홈페이지 자료입니다. 도술 이름·아이콘의 권리는 게임 권리자에게 있습니다.
              </p>
            </section>
            ) : null}
            {' '}
            {tab === 'nick' ? (
            <section role="tabpanel" id="panel-nick" aria-labelledby="tab-nick" style={{ marginTop: mobile ? "8px" : "16px" }}>
              <h2 style={SR}>닉네임 이력</h2>
              {' '}
              {(v.nicknames as any[]).map((n: any, i_n: number) => (
                <div key={i_n} style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "2px 12px" : "16px", padding: "12px 0", borderBottom: "1px solid #2A2E3A", fontSize: "14px" }}>
                  <span style={{ width: mobile ? "100%" : "96px", color: "#8F8A7E", fontSize: mobile ? "12px" : undefined }}>{n.date}</span>
                  <span>
                    {n.old + " → "}
                    <strong>{n.new}</strong>
                  </span>
                  <span style={{ color: n.self ? "#4FC1A6" : "#8F8A7E", fontSize: mobile ? "12px" : undefined }}>{n.self ? "본인이 직접 변경" : "동기화에서 같은 사람으로 연결"}</span>
                </div>
              ))}
              {v.firstSeen ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "2px 12px" : "16px", padding: "12px 0", borderBottom: "1px solid #2A2E3A", fontSize: "14px" }}>
                  <span style={{ width: mobile ? "100%" : "96px", color: "#8F8A7E", fontSize: mobile ? "12px" : undefined }}>{v.firstSeen.date}</span>
                  <span>
                    {"첫 기록 "}
                    <strong>{v.firstSeen.name}</strong>
                  </span>
                </div>
              ) : (
                <p style={{ margin: "0", padding: "12px 0", fontSize: "14px", color: "#8F8A7E" }}>연결된 게임 기록이 없습니다. 운영진이 동기화 기록과 연결하면 표시됩니다.</p>
              )}
            </section>
            ) : null}
          </main>
          {' '}
          {v.cropOpen ? (
            <>
              <div style={{ position: "fixed", inset: "0", zIndex: "50", background: "rgba(6, 7, 10, 0.72)", display: "flex", alignItems: mobile ? "flex-end" : "center", justifyContent: "center", padding: mobile ? "0" : "24px" }}>
                <div role="dialog" aria-modal="true" aria-label="캐릭터 이미지" style={{ width: "100%", maxWidth: "760px", maxHeight: mobile ? "94vh" : "calc(100vh - 48px)", overflowY: "auto", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: mobile ? "16px 16px 0 0" : "12px", padding: mobile ? "16px" : "28px 32px", boxShadow: "0 24px 64px rgba(0, 0, 0, 0.5)", display: "flex", flexDirection: "column", gap: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "24px" }}>캐릭터 이미지</h2>
                      <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#8F8A7E" }}>게임 화면을 캡처해 올리고, 캐릭터를 네모 안에 맞춰 주세요.</p>
                    </div>
                    {' '}
                    <button type="button" onClick={v.closeCrop} aria-label="닫기" style={{ width: "44px", height: "44px", background: "transparent", border: "0", color: "#B9B3A5", cursor: "pointer" }}>
                      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4 L16 16 M16 4 L4 16"></path></svg>
                    </button>
                  </div>
                  {' '}
                  <ol style={{ margin: "0", padding: "12px 16px 12px 36px", background: "#101218", border: "1px solid #2A2E3A", borderRadius: "8px", fontSize: "14px", color: "#B9B3A5", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <li>게임 UI를 숨기고 캐릭터 주변이 넉넉하게 나오도록 캡처합니다.</li>
                    {' '}
                    <li>이미지를 끌어서 캐릭터를 네모 가운데(점선)에 놓습니다.</li>
                    {' '}
                    <li>
                      {"캐릭터의 "}
                      <strong style={{ color: "#F2B84B" }}>가장 아래(발끝)</strong>
                      를 네모 아래쪽 금색 선에 맞춥니다.
                    </li>
                  </ol>
                  {' '}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start" }}>
                    <div style={{ flex: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ width: mobile ? `${400 * v.stageScale}px` : "400px", height: mobile ? `${400 * v.stageScale}px` : "400px", overflow: "hidden" }}>
                      <div style={{ transform: mobile ? `scale(${v.stageScale})` : undefined, transformOrigin: "0 0", width: "400px" }}>
                      <div tabIndex={0} onPointerDown={v.dragStart} onPointerMove={v.dragMove} onPointerUp={v.dragEnd} onPointerCancel={v.dragEnd} onKeyDown={v.nudgeKey} onDragOver={v.fileOver} onDrop={v.fileDrop} aria-label="캐릭터 위치 맞추기. 끌거나 방향키로 움직입니다." style={{ position: "relative", width: "400px", height: "400px", overflow: "hidden", borderRadius: "8px", background: "#0B0C10", cursor: v.stageCursor, touchAction: "none", userSelect: "none", outlineOffset: "2px" }}>
                        {v.draftSrc ? <img src={v.draftSrc} alt="" draggable="false" style={{ position: "absolute", left: `${v.stageImg.left}px`, top: `${v.stageImg.top}px`, width: `${v.stageImg.w}px`, height: `${v.stageImg.h}px`, maxWidth: "none", imageRendering: "pixelated", pointerEvents: "none" }} /> : <span style={{ position: "absolute", left: "40px", top: "40px", width: "320px", height: "320px" }}><YoMark size={320} /></span>}
                        {' '}
                        <div aria-hidden="true" style={{ position: "absolute", left: "40px", top: "40px", width: "320px", height: "320px", boxSizing: "border-box", border: "1px solid rgba(237, 230, 214, 0.7)", borderBottom: "3px solid #F2B84B", boxShadow: "0 0 0 400px rgba(11, 12, 16, 0.62)", pointerEvents: "none" }}></div>
                        {' '}
                        <div aria-hidden="true" style={{ position: "absolute", left: "199px", top: "40px", width: "0", height: "320px", borderLeft: "1px dashed rgba(237, 230, 214, 0.35)", pointerEvents: "none" }}></div>
                        {' '}
                        <span aria-hidden="true" style={{ position: "absolute", left: "40px", top: "366px", fontSize: "12px", fontWeight: "700", color: "#F2B84B", pointerEvents: "none" }}>▲ 발끝을 이 선에</span>
                      </div>
                      </div>
                      </div>
                      {' '}
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <button type="button" onClick={v.zoomOut} aria-label="축소" style={{ width: "44px", height: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>−</button>
                        {' '}
                        <input type="range" min="1" max="8" step="0.1" value={v.zoomVal} onChange={v.zoomSet} aria-label="확대 배율" style={{ flex: "1", accentColor: "#F2B84B" }} />
                        {' '}
                        <button type="button" onClick={v.zoomIn} aria-label="확대" style={{ width: "44px", height: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>+</button>
                        {' '}
                        <span style={{ width: "44px", textAlign: "right", fontSize: "13px", color: "#B9B3A5" }}>{v.zoomText}</span>
                      </div>
                    </div>
                    {' '}
                    <div style={{ flex: "1 1 220px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
                      <div>
                        <div style={{ fontSize: "13px", color: "#8F8A7E", marginBottom: "8px" }}>미리보기</div>
                        {' '}
                        <div style={{ display: "flex", alignItems: "flex-end", gap: "16px" }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                            <div style={{ position: "relative", width: "132px", height: "132px", overflow: "hidden", borderRadius: "10px", border: "1px solid #4A5062", background: "#101218" }}>
                              {v.draftSrc ? <img src={v.draftSrc} alt="" style={{ position: "absolute", left: `${v.prevBig.left}px`, top: `${v.prevBig.top}px`, width: `${v.prevBig.w}px`, height: `${v.prevBig.h}px`, maxWidth: "none", imageRendering: "pixelated" }} /> : <YoMark size={132} />}
                            </div>
                            {' '}
                            <span style={{ fontSize: "12px", color: "#8F8A7E" }}>상세</span>
                          </div>
                          {' '}
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                            <div style={{ position: "relative", width: "48px", height: "48px", overflow: "hidden", borderRadius: "8px", border: "1px solid #4A5062", background: "#101218" }}>
                              {v.draftSrc ? <img src={v.draftSrc} alt="" style={{ position: "absolute", left: `${v.prevSmall.left}px`, top: `${v.prevSmall.top}px`, width: `${v.prevSmall.w}px`, height: `${v.prevSmall.h}px`, maxWidth: "none", imageRendering: "pixelated" }} /> : <YoMark size={48} />}
                            </div>
                            {' '}
                            <span style={{ fontSize: "12px", color: "#8F8A7E" }}>명부</span>
                          </div>
                        </div>
                      </div>
                      {' '}
                      <div>
                        <div style={{ fontSize: "13px", color: "#8F8A7E", marginBottom: "8px" }}>세밀하게 옮기기</div>
                        {' '}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 44px)", gap: "4px" }}>
                          <span></span>
                          <button type="button" onClick={v.nudgeUp} aria-label="위로" style={{ width: "44px", height: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>↑</button>
                          <span></span>
                          {' '}
                          <button type="button" onClick={v.nudgeLeft} aria-label="왼쪽으로" style={{ width: "44px", height: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>←</button>
                          <button type="button" onClick={v.nudgeDown} aria-label="아래로" style={{ width: "44px", height: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>↓</button>
                          <button type="button" onClick={v.nudgeRight} aria-label="오른쪽으로" style={{ width: "44px", height: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>→</button>
                        </div>
                      </div>
                      {' '}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                        <label style={{ position: "relative", display: "inline-flex", alignItems: "center", minHeight: "40px", padding: "0 14px", border: "1px solid #4A5062", borderRadius: "6px", fontSize: "14px", cursor: "pointer" }}>
                          다른 이미지 올리기
                          <input type="file" accept="image/*" onChange={v.filePick} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} />
                        </label>
                        {' '}
                        <button type="button" onClick={v.clipChar} style={{ minHeight: "40px", padding: "0 14px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>클립보드에서 붙여넣기</button>
                        {' '}
                        <button type="button" onClick={v.resetDraft} style={{ minHeight: "40px", padding: "0 14px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>처음 위치로</button>
                      </div>
                      {' '}
                      <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>
                        {"원본 캡처와 위치·배율을 함께 저장해서, 나중에 다시 올리지 않고 위치만 고칠 수 있습니다. 이미지 파일을 네모 위로 끌어다 놓거나, 캡처를 복사한 뒤 "}
                        <kbd>Ctrl</kbd>+<kbd>V</kbd>로 붙여넣어도 됩니다.
                      </p>
                      {v.clipMsgOn ? <p role="status" style={{ margin: "0", fontSize: "13px", color: "#F2B84B" }}>{v.clipMsg}</p> : null}
                    </div>
                  </div>
                  {' '}
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button type="button" onClick={v.closeCrop} style={{ minHeight: "44px", padding: "0 18px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                    {' '}
                    <button type="button" onClick={v.saveCrop} style={{ minHeight: "44px", padding: "0 24px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>저장</button>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </>
      ) : null}
      {' '}
      <Footer />
    </div>
  );
}
