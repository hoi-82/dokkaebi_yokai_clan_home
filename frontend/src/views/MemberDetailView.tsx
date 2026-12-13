// 디자인 시안(MemberDetail.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import YoMark from '../components/YoMark';

export default function MemberDetailView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="문파원" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>MEMBER</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>문파원 정보</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>전투력 추이와 도술 현황입니다. 본인은 계열 레벨과 가진 도술의 돌파 단계를 직접 입력하고 저장할 수 있습니다.</p>
        </div>
      </section>
      {' '}
      {v.denied ? (
        <>
          <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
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
          <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
            <Link to="/members" style={{ display: "inline-flex", alignItems: "center", minHeight: "40px", fontSize: "14px", color: "#B9B3A5", marginBottom: "16px" }}>← 문파원 명부</Link>
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "center", justifyContent: "space-between", paddingBottom: "32px", borderBottom: "1px solid #2A2E3A" }}>
              <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
                <div style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                  <div style={{ position: "relative", width: "132px", height: "132px", overflow: "hidden", borderRadius: "10px", border: "1px solid #4A5062", background: "#101218" }}>
                    {v.charSrc ? <img src={v.charSrc} alt={`${v.name} 캐릭터`} style={{ position: "absolute", left: `${v.charBig.left}px`, top: `${v.charBig.top}px`, width: `${v.charBig.w}px`, height: `${v.charBig.h}px`, maxWidth: "none", imageRendering: "pixelated" }} /> : <YoMark size={132} />}
                  </div>
                  {' '}
                  {v.canEdit ? (
                    <>
                      <button type="button" onClick={v.openCrop} style={{ minHeight: "36px", padding: "0 12px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "13px", cursor: "pointer" }}>캐릭터 이미지 변경</button>
                    </>
                  ) : null}
                </div>
                {' '}
                <div>
                  {v.nickView ? (
                    <>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                        <span style={{ fontFamily: 'var(--font)', fontSize: "32px", fontWeight: "900" }}>{v.name}</span>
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
                      <div style={{ fontSize: "14px", color: "#8F8A7E" }}>{v.subline}</div>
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
                      <div style={{ display: "flex", gap: "8px" }}>
                        <input id="nick-in" type="text" value={v.nickDraft} onChange={v.nickInput} maxLength={12} autoComplete="off" autoFocus aria-describedby="nick-help nick-check" style={{ flex: "1", minWidth: "0", height: "48px", boxSizing: "border-box", padding: "0 14px", background: "#101218", border: `1px solid ${v.nickBorder}`, borderRadius: "6px", color: "#EDE6D6", fontSize: "20px", fontWeight: "700" }} />
                        <button type="submit" disabled={v.nickBlocked} style={{ flex: "none", minHeight: "48px", padding: "0 18px", background: v.nickBtnBg, color: v.nickBtnFg, border: "0", borderRadius: "6px", fontWeight: "700", cursor: v.nickBtnCursor }}>저장</button>
                        <button type="button" onClick={v.nickCancel} style={{ flex: "none", minHeight: "48px", padding: "0 14px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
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
              <div style={{ display: "flex", gap: "40px" }}>
                <div>
                  <div style={{ fontSize: "13px", color: "#8F8A7E" }}>전투력</div>
                  <div style={{ fontFamily: 'var(--font)', fontSize: "30px", fontWeight: "700" }}>{v.nowPower}</div>
                </div>
                {' '}
                <div>
                  <div style={{ fontSize: "13px", color: "#8F8A7E" }}>문파 순위</div>
                  <div style={{ fontFamily: 'var(--font)', fontSize: "30px", fontWeight: "700" }}>{v.rankText}</div>
                </div>
                {' '}
                <div>
                  <div style={{ fontSize: "13px", color: "#8F8A7E" }}>포인트</div>
                  <div style={{ fontFamily: 'var(--font)', fontSize: "30px", fontWeight: "700", color: "#F2B84B" }}>{v.points}P</div>
                </div>
              </div>
            </div>
            {' '}
            <section style={{ marginTop: "40px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "baseline", marginBottom: "8px" }}>
                <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "24px" }}>
                  {"전투력 추이 "}
                  <span style={{ fontSize: "14px", color: "#8F8A7E", fontWeight: "500" }}>동기화할 때마다 기록</span>
                </h2>
                {' '}
                <div role="group" aria-label="기간" style={{ display: "flex", gap: "4px" }}>
                  {(v.ranges as any[]).map((r: any, i_r: number) => (
                    <Fragment key={i_r}>
                      <button type="button" onClick={r.pick} aria-pressed={r.on} style={{ minHeight: "36px", padding: "0 14px", borderRadius: "6px", border: "0", fontSize: "13px", cursor: "pointer", background: r.bg, color: r.fg, fontWeight: r.weight }}>{r.label}</button>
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
              <div style={{ position: "relative", height: "300px", paddingLeft: "64px" }}>
                {(v.yTicks as any[]).map((t: any, i_t: number) => (
                  <Fragment key={i_t}>
                    <span style={{ position: "absolute", left: "0", width: "56px", textAlign: "right", fontSize: "12px", color: "#8F8A7E", transform: "translateY(-50%)", top: t.top }}>{t.label}</span>
                  </Fragment>
                ))}
                {' '}
                <div style={{ position: "relative", height: "100%" }}>
                  <svg viewBox="0 0 1000 300" preserveAspectRatio="none" width="100%" height="300" role="img" aria-label={v.ariaLabel} style={{ display: "block", overflow: "visible" }}>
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
              <div style={{ display: "flex", justifyContent: "space-between", paddingLeft: "64px", marginTop: "8px", fontSize: "12px", color: "#8F8A7E" }}>
                {(v.xLabels as any[]).map((x: any, i_x: number) => (
                  <Fragment key={i_x}>
                    <span>{x}</span>
                  </Fragment>
                ))}
              </div>
              {' '}
              <details style={{ marginTop: "12px", fontSize: "14px", color: "#B9B3A5" }}>
                <summary style={{ cursor: "pointer", minHeight: "32px" }}>표로 보기</summary>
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
            {' '}
            <section style={{ marginTop: "48px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
                <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "24px" }}>
                  {"도술 "}
                  <span style={{ fontSize: "14px", color: "#8F8A7E", fontWeight: "500" }}>{"보유 "}{v.ownedCount}{" / "}{v.totalCount}{" · 마지막 저장 "}{v.savedAt}</span>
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
              <div style={{ marginTop: "20px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px" }}>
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
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", justifyContent: "flex-end", alignItems: "center", marginTop: "16px", fontSize: "13px", color: "#B9B3A5" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "36px", cursor: "pointer" }}>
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
                    가진 도술 아이콘을 눌러 체크하고, 체크한 도술의 돌파 단계(0~10)를 고르세요. 계열 레벨(0~50)은 각 계열 왼쪽에서 맞춥니다. 궁극기는 돌파가 없어서 고르지 않습니다. 같은 계열 일반 도술을 3개 이상 체크하면 자동으로 활성화됩니다.
                  </p>
                </>
              ) : null}
              {' '}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px" }}>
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
                        {st.edit ? (
                          <>
                            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                              <button type="button" onClick={st.dec} aria-label={`${st.name} 계열 레벨 낮추기`} style={{ width: "36px", height: "36px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>−</button>
                              {' '}
                              <label style={{ display: "flex", alignItems: "center", gap: "2px", fontSize: "13px", color: "#8F8A7E" }}>
                                Lv
                                <input type="number" min="0" max="50" value={st.level} onChange={st.setLevel} aria-label={`${st.name} 계열 레벨`} style={{ width: "52px", height: "36px", boxSizing: "border-box", textAlign: "center", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontWeight: "700" }} />
                              </label>
                              {' '}
                              <button type="button" onClick={st.inc} aria-label={`${st.name} 계열 레벨 올리기`} style={{ width: "36px", height: "36px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "18px", cursor: "pointer" }}>+</button>
                            </div>
                          </>
                        ) : null}
                        {' '}
                        <div title={st.ultTip} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", borderRadius: "8px", border: `1px solid ${st.ultBorder}`, background: "#161922" }}>
                          <img src={st.ultIcon} alt="" width="40" height="40" style={{ flex: "none", width: "40px", height: "40px", borderRadius: "6px", opacity: st.ultOpacity, filter: st.ultFilter }} />
                          {' '}
                          <div style={{ minWidth: "0", display: "flex", flexDirection: "column", gap: "1px" }}>
                            <span style={{ fontSize: "12px", color: "#8F8A7E" }}>궁극기</span>
                            {' '}
                            <span style={{ fontSize: "14px", fontWeight: "700", color: st.ultFg }}>{st.ultName}</span>
                          </div>
                        </div>
                      </div>
                      {' '}
                      <div style={{ flex: "1 1 560px", minWidth: "0", display: "flex", flexWrap: "wrap", gap: "10px 8px", alignContent: "flex-start" }}>
                        {(st.tiles as any[]).map((c: any, i_c: number) => (
                          <Fragment key={i_c}>
                            <div style={{ width: "80px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                              <button type="button" onClick={c.toggle} disabled={c.locked} aria-pressed={c.on} aria-label={c.tip} title={c.tip} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", width: "80px", padding: "0", background: "transparent", border: "0", color: c.fg, cursor: c.cursor }}>
                                <span style={{ position: "relative", display: "block", width: "52px", height: "52px", borderRadius: "8px", border: `2px solid ${c.ring}`, overflow: "hidden", background: "#101218" }}>
                                  <img src={c.icon} alt="" width="52" height="52" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", opacity: c.opacity, filter: c.filter }} />
                                  {' '}
                                  {c.showCheck ? (
                                    <>
                                      <span aria-hidden="true" style={{ position: "absolute", right: "2px", bottom: "2px", width: "18px", height: "18px", borderRadius: "50%", background: "#F2B84B", color: "#101218", fontSize: "12px", fontWeight: "700", lineHeight: "18px", textAlign: "center" }}>✓</span>
                                    </>
                                  ) : null}
                                </span>
                                {' '}
                                <span style={{ fontSize: "12px", lineHeight: "1.3", textAlign: "center", fontWeight: c.weight, minHeight: "31px" }}>{c.name}</span>
                              </button>
                              {' '}
                              {c.showBadge ? (
                                <>
                                  <span style={{ minWidth: "52px", textAlign: "center", padding: "1px 6px", borderRadius: "4px", fontSize: "12px", fontWeight: "700", background: c.bg, color: c.badgeFg }}>{c.badge}</span>
                                </>
                              ) : null}
                              {' '}
                              {c.showSelect ? (
                                <>
                                  <select value={c.btValue} onChange={c.setBt} aria-label={`${c.name} 돌파 단계`} style={{ width: "72px", height: "28px", padding: "0 4px", background: "#101218", border: "1px solid #4A5062", borderRadius: "4px", color: "#EDE6D6", fontSize: "12px" }}>
                                    {(c.opts as any[]).map((o: any, i_o: number) => (
                                      <Fragment key={i_o}>
                                        <option value={o.v}>{o.label}</option>
                                      </Fragment>
                                    ))}
                                  </select>
                                </>
                              ) : null}
                            </div>
                          </Fragment>
                        ))}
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
              <p style={{ margin: "12px 0 0", fontSize: "13px", color: "#8F8A7E" }}>
                도술 12계열 106개(일반 도술 94개 + 계열별 궁극기 12개) · 2026.12 기준. 계열 분류·설명·아이콘은 공식 홈페이지 자료입니다. 도술 이름·아이콘의 권리는 게임 권리자에게 있습니다.
              </p>
            </section>
            {' '}
            <section style={{ marginTop: "48px" }}>
              <h2 style={{ margin: "0 0 8px", fontFamily: 'var(--font)', fontSize: "24px", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>닉네임 이력</h2>
              {' '}
              {(v.nicknames as any[]).map((n: any, i_n: number) => (
                <div key={i_n} style={{ display: "flex", gap: "16px", padding: "12px 0", borderBottom: "1px solid #2A2E3A", fontSize: "14px" }}>
                  <span style={{ width: "96px", color: "#8F8A7E" }}>{n.date}</span>
                  <span>
                    {n.old + " → "}
                    <strong>{n.new}</strong>
                  </span>
                  <span style={{ color: n.self ? "#4FC1A6" : "#8F8A7E" }}>{n.self ? "본인이 직접 변경" : "동기화에서 같은 사람으로 연결"}</span>
                </div>
              ))}
              {v.firstSeen ? (
                <div style={{ display: "flex", gap: "16px", padding: "12px 0", borderBottom: "1px solid #2A2E3A", fontSize: "14px" }}>
                  <span style={{ width: "96px", color: "#8F8A7E" }}>{v.firstSeen.date}</span>
                  <span>
                    {"첫 기록 "}
                    <strong>{v.firstSeen.name}</strong>
                  </span>
                </div>
              ) : (
                <p style={{ margin: "0", padding: "12px 0", fontSize: "14px", color: "#8F8A7E" }}>연결된 게임 기록이 없습니다. 운영진이 동기화 기록과 연결하면 표시됩니다.</p>
              )}
            </section>
          </main>
          {' '}
          {v.cropOpen ? (
            <>
              <div style={{ position: "fixed", inset: "0", zIndex: "50", background: "rgba(6, 7, 10, 0.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
                <div role="dialog" aria-modal="true" aria-label="캐릭터 이미지" style={{ width: "100%", maxWidth: "760px", maxHeight: "calc(100vh - 48px)", overflowY: "auto", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "12px", padding: "28px 32px", boxShadow: "0 24px 64px rgba(0, 0, 0, 0.5)", display: "flex", flexDirection: "column", gap: "20px" }}>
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
                      <div tabIndex={0} onPointerDown={v.dragStart} onPointerMove={v.dragMove} onPointerUp={v.dragEnd} onPointerCancel={v.dragEnd} onKeyDown={v.nudgeKey} onDragOver={v.fileOver} onDrop={v.fileDrop} aria-label="캐릭터 위치 맞추기. 끌거나 방향키로 움직입니다." style={{ position: "relative", width: "400px", height: "400px", overflow: "hidden", borderRadius: "8px", background: "#0B0C10", cursor: v.stageCursor, touchAction: "none", userSelect: "none", outlineOffset: "2px" }}>
                        {v.draftSrc ? <img src={v.draftSrc} alt="" draggable="false" style={{ position: "absolute", left: `${v.stageImg.left}px`, top: `${v.stageImg.top}px`, width: `${v.stageImg.w}px`, height: `${v.stageImg.h}px`, maxWidth: "none", imageRendering: "pixelated", pointerEvents: "none" }} /> : <span style={{ position: "absolute", left: "40px", top: "40px", width: "320px", height: "320px" }}><YoMark size={320} /></span>}
                        {' '}
                        <div aria-hidden="true" style={{ position: "absolute", left: "40px", top: "40px", width: "320px", height: "320px", boxSizing: "border-box", border: "1px solid rgba(237, 230, 214, 0.7)", borderBottom: "3px solid #F2B84B", boxShadow: "0 0 0 400px rgba(11, 12, 16, 0.62)", pointerEvents: "none" }}></div>
                        {' '}
                        <div aria-hidden="true" style={{ position: "absolute", left: "199px", top: "40px", width: "0", height: "320px", borderLeft: "1px dashed rgba(237, 230, 214, 0.35)", pointerEvents: "none" }}></div>
                        {' '}
                        <span aria-hidden="true" style={{ position: "absolute", left: "40px", top: "366px", fontSize: "12px", fontWeight: "700", color: "#F2B84B", pointerEvents: "none" }}>▲ 발끝을 이 선에</span>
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
