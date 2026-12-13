// 디자인 시안(Roulette.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useMobile } from '../lib/useMobile';

export default function RouletteView({ v }: { v: any }) {
  const mobile = useMobile();
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="놀이터" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div className="m-head" style={{ maxWidth: "1240px", margin: "0 auto", padding: "40px 32px 36px", display: "flex", flexWrap: "wrap", gap: mobile ? "10px" : "24px 48px", alignItems: mobile ? "stretch" : "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: mobile ? "6px" : "10px", flex: mobile ? "1 1 100%" : "1 1 520px", minWidth: "0" }}>
            <nav aria-label="위치" style={{ fontSize: "14px", color: "#8F8A7E" }}>
              <Link to="/play" style={{ color: "#B9B3A5" }}>놀이터</Link>
              {" › 도깨비불 룰렛"}
            </nav>
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", padding: "2px 12px", borderRadius: "12px", color: "#101218", background: v.statusBg }}>{v.statusLabel}</span>
              {' '}
              <span style={{ fontSize: "13px", color: "#8F8A7E" }}>{v.closeText}</span>
              {' '}
              <span style={{ fontSize: "13px", fontWeight: "700", padding: "1px 12px", borderRadius: "12px", border: "1px solid #F2B84B", color: "#F2B84B" }}>{"당첨: "}{v.ruleChip}</span>
            </div>
            {' '}
            <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>
              {v.titleMain}
              <span style={{ color: "#F2B84B" }}>{v.titleNo}</span>
            </h1>
          </div>
          {' '}
          <div style={mobile ? { flex: "1 1 100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "10px 14px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px" } : { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px" }}>
            <span style={{ fontSize: "13px", color: "#8F8A7E" }}>{v.drawText}</span>
            {' '}
            <span style={{ fontFamily: 'var(--font)', fontWeight: "900", fontSize: mobile ? "24px" : "48px", lineHeight: "1.1", color: "#F2B84B", fontVariantNumeric: "tabular-nums" }}>{v.countdown}</span>
          </div>
        </div>
      </section>
      {' '}
      <main className="m-main" style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "40px 32px 96px", display: "flex", flexDirection: "column", gap: mobile ? "40px" : "72px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "24px" : "32px", alignItems: "flex-start" }}>
          <div style={{ flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: mobile ? "32px" : "40px" }}>
            <section aria-labelledby="prize-title" style={{ display: "flex", flexWrap: mobile ? "nowrap" : "wrap", alignItems: mobile ? "flex-start" : undefined, gap: mobile ? "14px" : "24px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "10px", padding: mobile ? "14px" : "24px" }}>
              {v.prizeImg ? <img src={v.prizeImg} alt={`${v.prizeName} 이미지`} style={{ flex: mobile ? "0 0 88px" : "0 0 200px", width: mobile ? "88px" : "200px", height: mobile ? "88px" : "200px", borderRadius: "8px", background: "#23262F", objectFit: "contain" }} /> : <div style={{ flex: mobile ? "0 0 88px" : "0 0 200px", width: mobile ? "88px" : "200px", height: mobile ? "88px" : "200px", borderRadius: "8px", background: "#23262F", color: "#8F8A7E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>상품 이미지</div>}
              {' '}
              <div style={{ flex: mobile ? "1" : "1 1 260px", minWidth: "0", display: "flex", flexDirection: "column", gap: mobile ? "2px" : "8px" }}>
                <p style={{ margin: "0", fontSize: mobile ? "11px" : "13px", letterSpacing: "0.2em", color: "#F2B84B", fontWeight: "700" }}>이번 회차 상품</p>
                {' '}
                <h2 id="prize-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: mobile ? "19px" : "28px", lineHeight: "1.3", wordBreak: "keep-all" }}>{v.prizeName}</h2>
                {' '}
                {v.prizeDesc ? <p style={{ margin: "0", color: "#B9B3A5", whiteSpace: "pre-line", fontSize: mobile ? "14px" : undefined }}>{v.prizeDesc}</p> : null}
                {' '}
                <p style={{ margin: mobile ? "4px 0 0" : "8px 0 0", fontSize: mobile ? "12px" : "14px", color: "#8F8A7E" }}>당첨자는 추첨 다음 날까지 문주 또는 부문주가 게임 안에서 전달합니다.</p>
              </div>
            </section>
            {' '}
            <section aria-labelledby="ent-title" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", justifyContent: "space-between", alignItems: "baseline", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
                <h2 id="ent-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "28px" }}>참가자</h2>
                {' '}
                <span style={{ fontSize: "14px", color: "#8F8A7E" }}>
                  {v.entrantCount}{"명 · 구슬 "}
                  <strong style={{ color: "#EDE6D6" }}>{v.totalOrbs}</strong>
                  개
                </span>
              </div>
              {' '}
              {mobile ? (
                <ul style={{ listStyle: "none", margin: "0", padding: "0" }}>
                  {(v.entrants as any[]).map((e: any, i_e: number) => (
                    <li key={i_e} style={{ padding: "10px 4px", borderBottom: "1px solid #2A2E3A", background: e.rowBg, display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span aria-hidden="true" style={{ flex: "none", width: "14px", height: "14px", borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFF6D8 0%, ${e.c} 45%, ${e.d} 100%)`, boxShadow: `0 0 8px ${e.c}` }}></span>
                        <strong style={{ flex: "1", minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.name}{e.me ? <span style={{ marginLeft: "6px", fontSize: "12px", fontWeight: "700", padding: "0 8px", borderRadius: "10px", color: "#101218", background: "#F2B84B" }}>나</span> : null}</strong>
                        <span style={{ flex: "none", fontSize: "14px" }}><strong>{e.orbs}</strong><span style={{ color: "#8F8A7E" }}>개 · </span><span style={{ color: "#B9B3A5" }}>{e.chance}%</span></span>
                      </div>
                      <div aria-hidden="true" style={{ height: "6px", borderRadius: "3px", background: "#2A2E3A", overflow: "hidden", marginLeft: "22px" }}>
                        <div style={{ height: "100%", width: `${e.share}%`, background: e.c }}></div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div style={{ overflowX: "auto", display: mobile ? "none" : "block" }}>
                <table className="rt">
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: "34%" }}>닉네임</th>
                      <th scope="col" style={{ width: "14%", textAlign: "right" }}>구슬</th>
                      <th scope="col">비율</th>
                      <th scope="col" style={{ width: "14%", textAlign: "right" }}>당첨 확률</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(v.entrants as any[]).map((e: any, i_e: number) => (
                      <Fragment key={i_e}>
                        <tr style={{ background: e.rowBg }}>
                          <th scope="row" style={{ fontWeight: "700" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <span aria-hidden="true" style={{ flex: "none", width: "16px", height: "16px", borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFF6D8 0%, ${e.c} 45%, ${e.d} 100%)`, boxShadow: `0 0 8px ${e.c}` }}></span>
                              {e.name}
                              {e.me ? (
                                <>
                                  <span style={{ fontSize: "12px", fontWeight: "700", padding: "0 8px", borderRadius: "10px", color: "#101218", background: "#F2B84B" }}>나</span>
                                </>
                              ) : null}
                            </div>
                          </th>
                          <td style={{ textAlign: "right", fontFamily: 'var(--font)', fontWeight: "700" }}>{e.orbs}</td>
                          <td>
                            <div style={{ height: "8px", borderRadius: "4px", background: "#2A2E3A", overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${e.share}%`, background: e.c }}></div>
                            </div>
                          </td>
                          <td style={{ textAlign: "right", color: "#B9B3A5" }}>{e.chance}%</td>
                        </tr>
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
              {' '}
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#8F8A7E" }}>당첨 확률은 구슬 수 비율로 어림한 값이에요. 실제 레이스에서는 방해물과 스킬 때문에 달라집니다.</p>
            </section>
          </div>
          {' '}
          <section aria-labelledby="entry-title" style={{ flex: "1 1 360px", minWidth: "0", order: mobile ? -1 : undefined, boxSizing: "border-box", background: "#1A1D26", border: "1px solid #F2B84B", borderRadius: "10px", padding: mobile ? "18px" : "28px", display: "flex", flexDirection: "column", gap: mobile ? "14px" : "18px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "4px 12px" }}>
              <h2 id="entry-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "24px", whiteSpace: "nowrap" }}>구슬 넣기</h2>
              {' '}
              <span style={{ fontSize: "14px", color: "#8F8A7E" }}>
                {"내 포인트 "}
                <strong style={{ color: "#F2B84B", fontSize: "18px" }}>{v.myPointsLabel}P</strong>
                {' '}
                <span style={{ fontSize: "12px" }}>{"· 구슬로 쓸 수 있는 "}{v.myPoints}P</span>
              </span>
            </div>
            {' '}
            {v.hasEntered ? (
              <>
                <div role="status" style={{ borderRadius: "8px", background: "#22301F", border: "1px solid #4FC1A6", padding: "12px 16px", fontSize: "15px" }}>
                  {"구슬 "}
                  <strong>{v.entered}개</strong>
                  {v.enteredTail}
                </div>
              </>
            ) : null}
            {' '}
            {v.canSpend ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <label htmlFor="spend" style={{ fontSize: "14px", color: "#B9B3A5" }}>넣을 포인트</label>
                  {' '}
                  <div style={{ display: "flex", gap: "8px", alignItems: "stretch" }}>
                    <button type="button" aria-label="1포인트 빼기" onClick={v.dec} style={{ flex: "none", width: "48px", minHeight: "48px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "22px", cursor: "pointer" }}>−</button>
                    {' '}
                    <input id="spend" type="number" min="1" max={v.myPoints} value={v.spend} onChange={v.onSpend} style={{ flex: "1", minWidth: "0", height: "48px", boxSizing: "border-box", padding: "0 14px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "20px", fontWeight: "700", textAlign: "center" }} />
                    {' '}
                    <button type="button" aria-label="1포인트 더하기" onClick={v.inc} style={{ flex: "none", width: "48px", minHeight: "48px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "22px", cursor: "pointer" }}>+</button>
                  </div>
                  {' '}
                  <input type="range" aria-label="넣을 포인트 조절" min="1" max={v.myPoints} value={v.spend} onChange={v.onSpend} style={{ width: "100%" }} />
                  {' '}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
                    {(v.presets as any[]).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <button type="button" onClick={p.pick} style={{ minHeight: "44px", borderRadius: "6px", border: `1px solid ${p.border}`, background: p.bg, color: p.fg, fontWeight: "700", fontSize: "14px", cursor: "pointer" }}>{p.label}</button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                {' '}
                <div style={{ borderTop: "1px solid #2A2E3A", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ color: "#B9B3A5" }}>넣을 구슬</span>
                    {' '}
                    <span style={{ fontFamily: 'var(--font)', fontSize: "30px", fontWeight: "900", color: "#F2B84B" }}>
                      {v.spend}
                      <span style={{ fontSize: "16px", color: "#B9B3A5" }}>{" 개"}</span>
                    </span>
                  </div>
                  {' '}
                  <div aria-hidden="true" style={{ display: "flex", flexWrap: "wrap", gap: "5px", minHeight: "30px" }}>
                    {(v.dots as any[]).map((d: any, i_d: number) => (
                      <Fragment key={i_d}>
                        <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFF6D8 0%, #F2B84B 45%, #8A5A12 100%)", boxShadow: "0 0 6px #F2B84B" }}></span>
                      </Fragment>
                    ))}
                    {' '}
                    {v.dotsMore ? (
                      <>
                        <span style={{ fontSize: "13px", color: "#B9B3A5", lineHeight: "12px" }}>+{v.dotsMoreN}</span>
                      </>
                    ) : null}
                  </div>
                  {' '}
                  <dl style={{ margin: "0", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", fontSize: "14px" }}>
                    <dt style={{ color: "#8F8A7E" }}>넣은 뒤 내 구슬</dt>
                    <dd style={{ margin: "0", textAlign: "right", fontWeight: "700" }}>{v.afterOrbs}개</dd>
                    {' '}
                    <dt style={{ color: "#8F8A7E" }}>예상 당첨 확률</dt>
                    <dd style={{ margin: "0", textAlign: "right", fontWeight: "700", color: "#4FC1A6" }}>{"약 "}{v.afterChance}%</dd>
                    {' '}
                    <dt style={{ color: "#8F8A7E" }}>남는 포인트</dt>
                    <dd style={{ margin: "0", textAlign: "right", fontWeight: "700" }}>{v.remain}P</dd>
                  </dl>
                </div>
                {' '}
                <button type="button" onClick={v.confirm} disabled={v.busy} style={{ minHeight: "52px", borderRadius: "6px", border: "0", background: "#F2B84B", color: "#101218", fontWeight: "700", fontSize: "17px", cursor: v.busy ? "wait" : "pointer", opacity: v.busy ? 0.6 : 1 }}>{v.ctaLabel}</button>
              </>
            ) : null}
            {' '}
            {v.noPoints ? (
              <>
                <p style={{ margin: "0", color: "#B9B3A5" }}>남은 포인트가 없어요. 레이드 버스를 운행하면 포인트를 받을 수 있습니다.</p>
              </>
            ) : null}
            {v.lockedOn ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <p style={{ margin: "0", color: "#B9B3A5" }}>{v.lockedText}</p>
                {v.raceTo ? <Link to={v.raceTo} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "52px", borderRadius: "6px", background: "#F2B84B", color: "#101218", fontWeight: "700", fontSize: "17px" }}>{v.raceLabel}</Link> : null}
              </div>
            ) : null}
            {' '}
            <ul style={{ margin: "0", padding: "0 0 0 18px", fontSize: mobile ? "12px" : "13px", color: "#8F8A7E", display: "flex", flexDirection: "column", gap: "4px" }}>
              <li>1P = 구슬 1개. 한도 없이 가진 포인트를 전부 넣을 수 있어요.</li>
              <li>구슬은 1P 단위로만 넣어요. 소수점 아래 포인트(예: 0.83P)는 그대로 남아요.</li>
              <li>마감 전까지 몇 번이든 더 넣을 수 있고, 넣은 구슬은 뺄 수 없어요.</li>
              <li>당첨되지 않아도 포인트는 돌려받지 않아요. 회차가 취소되면 전부 돌려드립니다.</li>
            </ul>
          </section>
        </div>
        {' '}
        <section aria-labelledby="skill-title" style={{ display: "flex", flexDirection: "column", gap: mobile ? "14px" : "24px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", justifyContent: "space-between", alignItems: "baseline", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
            <h2 id="skill-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "28px" }}>구슬 스킬</h2>
            {' '}
            <Link to={v.previewTo} style={{ fontSize: "14px", color: "#F2B84B", fontWeight: "700" }}>{v.previewLabel}</Link>
          </div>
          {' '}
          <p style={{ margin: "0", maxWidth: "760px", color: "#B9B3A5", fontSize: mobile ? "14px" : undefined }}>{v.skillIntro} 구슬이 많을수록 내 구슬에 스킬이 걸릴 확률도 커져요.</p>
          {' '}
          <div className={mobile ? "hs" : undefined} style={mobile ? { display: "flex", gap: "10px", overflowX: "auto", margin: "0 -20px", padding: "0 20px", scrollSnapType: "x mandatory", scrollPaddingLeft: "20px" } : { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "12px" }}>
            {(v.skills as any[]).map((k: any, i_k: number) => (
              <Fragment key={i_k}>
                <div style={{ flex: mobile ? "0 0 200px" : undefined, scrollSnapAlign: mobile ? "start" : undefined, boxSizing: "border-box", background: "#1A1D26", border: `1px solid ${k.border}`, borderRadius: "8px", padding: mobile ? "16px" : "22px", display: "flex", flexDirection: "column", gap: mobile ? "6px" : "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#101218", border: `1px solid ${k.c}`, color: k.c, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {k.isPush ? (
                        <>
                          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M12 2v4M12 18v4M2 12h4M18 12h4M10 4l2-2 2 2M10 20l2 2 2-2M4 10l-2 2 2 2M20 10l2 2-2 2"></path>
                          </svg>
                        </>
                      ) : null}
                      {' '}
                      {k.isClone ? (
                        <>
                          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <circle cx="12" cy="12" r="3.2"></circle>
                            <circle cx="5" cy="5" r="2.2"></circle>
                            <circle cx="19" cy="5" r="2.2"></circle>
                            <circle cx="5" cy="19" r="2.2"></circle>
                            <circle cx="19" cy="19" r="2.2"></circle>
                          </svg>
                        </>
                      ) : null}
                      {' '}
                      {k.isFreeze ? (
                        <>
                          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"></path>
                          </svg>
                        </>
                      ) : null}
                      {' '}
                      {k.isFire ? (
                        <>
                          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-2 4-2 5-1-1-2-3-2-5-3 2-6 6-6 10 0 4 3 7 7 7z"></path>
                            <path d="M12 22c-2 0-3-1.5-3-3.5S11 15 12 13c1 2 3 3.5 3 5.5S14 22 12 22z"></path>
                          </svg>
                        </>
                      ) : null}
                      {' '}
                      {k.isSwap ? (
                        <>
                          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"></path></svg>
                        </>
                      ) : null}
                    </span>
                  </div>
                  {' '}
                  <span style={{ fontFamily: 'var(--font)', fontSize: mobile ? "17px" : "20px", fontWeight: "700" }}>{k.name}</span>
                  {' '}
                  <span style={{ fontSize: "14px", color: "#B9B3A5" }}>{k.desc}</span>
                </div>
              </Fragment>
            ))}
          </div>
        </section>
      </main>
      {' '}
      <Footer />
    </div>
  );
}
