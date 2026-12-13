// 디자인 시안(Playground.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';

export default function PlaygroundView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="놀이터" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexWrap: "wrap", gap: "24px 48px", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: "1 1 520px", minWidth: "0" }}>
            <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>PLAYGROUND</p>
            {' '}
            <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>놀이터</h1>
            {' '}
            <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>문파 포인트로 즐기는 놀이 모음입니다. 상품은 문파가 마련한 게임 속 아이템이에요.</p>
            {' '}
            {v.isAdmin ? (
              <>
                <div style={{ marginTop: "6px" }}>
                  <Link to="/play/admin" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 18px", border: "1px solid #F2B84B", borderRadius: "6px", color: "#F2B84B", fontWeight: "700", fontSize: "14px" }}>놀이터 관리 →</Link>
                </div>
              </>
            ) : null}
          </div>
          {' '}
          <div style={{ flex: "0 1 300px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px" }}>
            <div style={{ fontSize: "13px", color: "#8F8A7E" }}>내 포인트</div>
            {' '}
            <div style={{ fontFamily: 'var(--font)', fontSize: "34px", fontWeight: "700", color: "#F2B84B", lineHeight: "1.3" }}>{v.myPoints}P</div>
            {' '}
            <div style={{ fontSize: "13px", color: "#8F8A7E" }}>레이드 버스 운행으로 모은 포인트를 그대로 씁니다.</div>
          </div>
        </div>
      </section>
      {' '}
      <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px", display: "flex", flexDirection: "column", gap: "64px" }}>
        <section aria-labelledby="rl-title" style={{ display: "flex", flexWrap: "wrap", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "10px", overflow: "hidden" }}>
          <div style={{ flex: "1 1 460px", minWidth: "0", boxSizing: "border-box", padding: "40px", display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
              {v.hasRound ? <span style={{ fontSize: "13px", fontWeight: "700", padding: "2px 12px", borderRadius: "12px", color: "#101218", background: v.cur.statusBg }}>{v.cur.statusLabel}</span> : null}
              {' '}
              <span style={{ fontSize: "13px", color: "#8F8A7E" }}>{v.cur.noText}</span>
            </div>
            {' '}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <h2 id="rl-title" style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "36px", lineHeight: "1.25" }}>도깨비불 룰렛</h2>
              {' '}
              <p style={{ margin: "0", color: "#B9B3A5" }}>
                가진 포인트만큼 도깨비불 구슬을 넣고, 정해진 시각에 다 함께 굴립니다. 회차마다 정한 순서(첫 번째 · N번째 · 마지막)로 골인한 구슬의 주인이 상품을 가져가요.
              </p>
            </div>
            {' '}
            {v.hasRound ? (
              <dl style={{ margin: "0", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px", borderTop: "1px solid #2A2E3A", paddingTop: "20px" }}>
                <div>
                  <dt style={{ fontSize: "13px", color: "#8F8A7E" }}>상품</dt>
                  <dd style={{ margin: "0", fontWeight: "700" }}>{v.cur.prizeName}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "13px", color: "#8F8A7E" }}>추첨 시각</dt>
                  <dd style={{ margin: "0", fontWeight: "700" }}>{v.cur.when}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "13px", color: "#8F8A7E" }}>참가</dt>
                  <dd style={{ margin: "0", fontWeight: "700" }}>{v.cur.people}명 · 구슬 {v.cur.orbs}개</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "13px", color: "#8F8A7E" }}>{v.cdLabel}</dt>
                  <dd style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "700", fontSize: "20px", color: "#F2B84B", fontVariantNumeric: "tabular-nums" }}>{v.countdown}</dd>
                </div>
              </dl>
            ) : (
              <p style={{ margin: "0", borderTop: "1px solid #2A2E3A", paddingTop: "20px", color: "#8F8A7E" }}>{v.emptyText}</p>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "4px" }}>
              {v.hasRound ? <Link to={v.ctaTo} style={{ display: "inline-flex", alignItems: "center", minHeight: "48px", padding: "0 28px", background: "#F2B84B", color: "#101218", fontWeight: "700", borderRadius: "6px" }}>{v.ctaLabel}</Link> : null}
              {v.replayTo ? <Link to={v.replayTo} style={{ display: "inline-flex", alignItems: "center", minHeight: "48px", padding: "0 22px", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }}>지난 회차 다시 보기</Link> : null}
            </div>
          </div>
          {' '}
          <div aria-hidden="true" style={{ flex: "1 1 360px", position: "relative", minHeight: "380px", background: "#0B0C10", borderLeft: "1px solid #2A2E3A", overflow: "hidden" }}>
            {(v.pegs as any[]).map((p: any, i_p: number) => (
              <Fragment key={i_p}>
                <span style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}px`, width: "10px", height: "10px", margin: "-5px 0 0 -5px", borderRadius: "50%", background: "#4A5062" }}></span>
              </Fragment>
            ))}
            {' '}
            <span style={{ position: "absolute", left: "30%", top: "222px", width: "96px", height: "6px", borderRadius: "3px", background: "#B9B3A5", animation: "pgspin 3s linear infinite" }}></span>
            {' '}
            <span style={{ position: "absolute", left: "70%", top: "222px", width: "96px", height: "6px", borderRadius: "3px", background: "#B9B3A5", animation: "pgspinr 3s linear infinite" }}></span>
            {' '}
            <span style={{ position: "absolute", left: "0", top: "290px", width: "44%", height: "4px", background: "#4A5062", transformOrigin: "0 0", transform: "rotate(12deg)" }}></span>
            {' '}
            <span style={{ position: "absolute", right: "0", top: "290px", width: "44%", height: "4px", background: "#4A5062", transformOrigin: "100% 0", transform: "rotate(-12deg)" }}></span>
            {' '}
            <span style={{ position: "absolute", left: "50%", bottom: "14px", width: "64px", height: "18px", marginLeft: "-32px", borderRadius: "9px", background: "#000", boxShadow: "0 0 0 2px #F2B84B" }}></span>
            {' '}
            <span style={{ position: "absolute", left: "50%", bottom: "46px", width: "60px", height: "6px", borderRadius: "3px", background: "#F2B84B", animation: "pgspin 1.4s linear infinite" }}></span>
            {' '}
            {(v.orbs as any[]).map((o: any, i_o: number) => (
              <Fragment key={i_o}>
                <span style={{ position: "absolute", left: `${o.x}%`, top: `${o.y}px`, width: "14px", height: "14px", margin: "-7px 0 0 -7px", borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFF6D8 0%, ${o.c} 45%, ${o.d} 100%)`, boxShadow: `0 0 12px ${o.c}` }}></span>
              </Fragment>
            ))}
          </div>
        </section>
        {' '}
        <section aria-labelledby="more-title" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <h2 id="more-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "28px", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>다른 놀이</h2>
          {' '}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
            <div style={{ border: "1px dashed #4A5062", borderRadius: "8px", padding: "28px", display: "flex", flexDirection: "column", gap: "6px", minHeight: "120px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#8F8A7E" }}>준비 중</span>
              {' '}
              <span style={{ fontFamily: 'var(--font)', fontSize: "20px", fontWeight: "700", color: "#B9B3A5" }}>다음 놀이</span>
              {' '}
              <span style={{ fontSize: "14px", color: "#8F8A7E" }}>새 놀이가 열리면 여기에 카드가 생깁니다.</span>
            </div>
            {' '}
            <div style={{ border: "1px dashed #4A5062", borderRadius: "8px", padding: "28px", display: "flex", flexDirection: "column", gap: "6px", minHeight: "120px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#8F8A7E" }}>준비 중</span>
              {' '}
              <span style={{ fontFamily: 'var(--font)', fontSize: "20px", fontWeight: "700", color: "#B9B3A5" }}>다음 놀이</span>
              {' '}
              <span style={{ fontSize: "14px", color: "#8F8A7E" }}>새 놀이가 열리면 여기에 카드가 생깁니다.</span>
            </div>
          </div>
        </section>
        {' '}
        <section aria-labelledby="hist-title" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", justifyContent: "space-between", alignItems: "baseline" }}>
            <h2 id="hist-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "28px" }}>내 놀이 기록</h2>
          </div>
          {' '}
          <div style={{ overflowX: "auto" }}>
            <table className="pt">
              <thead>
                <tr>
                  <th scope="col">회차</th>
                  <th scope="col" style={{ textAlign: "right" }}>쓴 포인트</th>
                  <th scope="col" style={{ textAlign: "right" }}>내 구슬</th>
                  <th scope="col">결과</th>
                  <th scope="col" style={{ textAlign: "right" }}>추첨일</th>
                </tr>
              </thead>
              <tbody>
                {(v.history as any[]).map((h: any, i_h: number) => (
                  <Fragment key={i_h}>
                    <tr>
                      <th scope="row" style={{ fontWeight: "700" }}>{h.round}</th>
                      <td style={{ textAlign: "right", color: "#F2B84B", fontWeight: "700" }}>{h.spent}P</td>
                      <td style={{ textAlign: "right" }}>{h.orbs}개</td>
                      <td>
                        <span style={{ fontWeight: "700", color: h.color }}>{h.result}</span>
                        <span style={{ color: "#8F8A7E", fontSize: "14px" }}>{" "}{h.detail}</span>
                      </td>
                      <td style={{ textAlign: "right", color: "#8F8A7E", fontSize: "14px" }}>{h.date}</td>
                    </tr>
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {v.historyEmpty ? <p style={{ margin: "0", padding: "24px 0", color: "#8F8A7E" }}>{v.historyEmptyText}</p> : null}
          {' '}
          <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#8F8A7E" }}>넣은 포인트는 당첨되지 않아도 돌려받지 않아요. 회차가 취소되면 전부 돌려드립니다. 상품은 게임 속 아이템만 걸 수 있습니다.</p>
        </section>
      </main>
      {' '}
      <Footer />
    </div>
  );
}
