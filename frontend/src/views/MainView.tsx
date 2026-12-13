// 디자인 시안(Main.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import YoMark from '../components/YoMark';
import { useMobile } from '../lib/useMobile';

export default function MainView({ v }: { v: any }) {
  const mobile = useMobile();
  const H2 = mobile ? '20px' : '28px';
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6" }}>
      <Header active="" role={v.role} />
      {' '}
      <section id="top" style={{ position: "relative", overflow: "hidden", borderBottom: "1px solid #2A2E3A" }}>
        <img src="/img/hero.webp" alt="" aria-hidden="true" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 35%", filter: "saturate(0.85) brightness(0.62)" }} />
        {' '}
        <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "radial-gradient(ellipse 75% 70% at 60% 42%, rgba(16,18,24,0) 0%, rgba(16,18,24,0.45) 55%, rgba(16,18,24,0.92) 100%)" }}></div>
        {' '}
        <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(16,18,24,0.88) 0%, rgba(16,18,24,0.55) 38%, rgba(16,18,24,0) 70%), linear-gradient(180deg, rgba(16,18,24,0.6) 0%, rgba(16,18,24,0) 22%, rgba(16,18,24,0) 70%, #101218 100%)" }}></div>
        {' '}
        <p style={{ position: "absolute", right: mobile ? "20px" : "24px", bottom: "12px", margin: "0", fontSize: mobile ? "10px" : "11px", color: "#8F8A7E" }}>이미지 © Kakao Games Corp. & SUPERCAT Inc.</p>
        {' '}
        <div style={{ position: "relative", maxWidth: "1240px", minHeight: mobile ? "0" : "560px", boxSizing: "border-box", margin: "0 auto", padding: mobile ? "72px 20px 44px" : "96px 32px 72px", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: mobile ? "20px" : "32px" }}>
          <h1 style={{ margin: mobile ? "0" : `0 0 0 ${v.logoMl}px`, lineHeight: "0" }}>
            <img src={v.logoSrc} alt="도깨비의 세계 소운1 서버 요괴 문파" width="1299" height="660" style={{ display: "block", width: "100%", maxWidth: mobile ? "240px" : `${v.logoW}px`, height: "auto" }} />
          </h1>
          {' '}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            {v.showJoin ? <Link to={v.joinHref} style={{ flex: mobile ? "1" : undefined, textAlign: "center", padding: "14px 28px", background: v.accent, color: "#101218", fontWeight: "700", borderRadius: "6px" }}>가입 신청하기</Link> : null}
          </div>
          {' '}
          <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr 1fr" : "repeat(auto-fit, minmax(160px, 1fr))", gap: "0", marginTop: "0", maxWidth: "880px", borderTop: "1px solid #2A2E3A" }}>
            <div style={{ padding: mobile ? "12px 8px 0 0" : "20px 20px 0 0" }}>
              <div style={{ fontSize: "13px", color: "#8F8A7E" }}>문파원</div>
              <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "28px", fontWeight: "700" }}>
                {v.stats.memberCount}
                <span style={{ fontSize: "16px", color: "#8F8A7E" }}>{" 명"}</span>
              </div>
            </div>
            {' '}
            <div style={{ padding: mobile ? "12px 8px 0 0" : "20px 20px 0 0" }}>
              <div style={{ fontSize: "13px", color: "#8F8A7E" }}>최고 전투력</div>
              <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "28px", fontWeight: "700" }}>{v.stats.topPower}</div>
            </div>
            {' '}
            <div style={{ padding: mobile ? "12px 8px 0 0" : "20px 20px 0 0" }}>
              <div style={{ fontSize: "13px", color: "#8F8A7E" }}>창설일</div>
              <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "28px", fontWeight: "700" }}>{v.stats.foundedAt}</div>
            </div>
            {' '}
            <div style={{ padding: mobile ? "12px 8px 0 0" : "20px 20px 0 0" }}>
              <div style={{ fontSize: "13px", color: "#8F8A7E" }}>문주</div>
              <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "28px", fontWeight: "700" }}>{v.stats.master}</div>
            </div>
          </div>
        </div>
      </section>
      {' '}
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: mobile ? "32px 20px 48px" : "80px 32px", display: "flex", flexDirection: "column", gap: mobile ? "40px" : "96px" }}>
        <section id="mvp" aria-labelledby="mvp-title">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", justifyContent: "space-between", alignItems: "baseline", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
            <h2 id="mvp-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: H2 }}>주간 MVP</h2>
            {' '}
            <span style={{ fontSize: "14px", color: "#8F8A7E" }}>
              {v.mvpPeriod}{" · 주간 획득 포인트 · 다음 집계 "}
              <strong style={{ color: "#EDE6D6", fontWeight: "700" }}>{v.mvpNext}</strong>
            </span>
          </div>
          {' '}
          {v.mvpEmpty ? (
            <p style={{ margin: "24px 0 0", padding: "40px 0", textAlign: "center", color: "#8F8A7E" }}>아직 확정된 주간 집계가 없습니다. 매주 수요일 05:00 이후 운영진이 확정하면 표시됩니다.</p>
          ) : null}
          <div style={{ position: "relative", marginTop: mobile ? "16px" : "24px", padding: mobile ? "8px 0 0" : "56px 24px 0", display: v.mvpEmpty ? "none" : "block" }}>
            <ol style={{ position: "relative", listStyle: "none", margin: "0 auto", padding: "0", maxWidth: "860px", display: "flex", justifyContent: "center", alignItems: "flex-end", gap: mobile ? "8px" : "20px" }}>
              {(v.mvp as any[]).map((m: any, i_m: number) => (
                <Fragment key={i_m}>
                  <li style={{ flex: "1 1 0", minWidth: "0", maxWidth: "280px", display: "flex", flexDirection: "column", alignItems: "center", order: m.order }}>
                    <div style={{ position: "relative", width: `${m.d}px`, height: `${m.d}px`, marginBottom: `${m.below}px` }}>
                      {m.first && !mobile ? (
                        <>
                          <svg aria-hidden="true" width="268" height="268" viewBox="0 0 268 268" style={{ position: "absolute", left: "50%", top: "50%", margin: "-134px 0 0 -134px", pointerEvents: "none" }}>
                            <path d="M107.9 238.8 L89.0 232.2 L71.7 222.3 L56.6 209.3 L44.0 193.8 L34.6 176.2 L28.5 157.2 L26.1 137.4 L27.3 117.5 L32.1 98.1 L40.5 80.0 L52.0 63.7 L66.3 49.8" fill="none" stroke="#B5862F" strokeWidth="1.6" strokeLinecap="round"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(107.9 238.8) rotate(-208.0) scale(1.00)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(107.9 238.8) rotate(-124.0) scale(1.00)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(89.0 232.2) rotate(-197.4) scale(0.96)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(89.0 232.2) rotate(-113.4) scale(0.96)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(71.7 222.3) rotate(-186.8) scale(0.93)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(71.7 222.3) rotate(-102.8) scale(0.93)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(56.6 209.3) rotate(-176.2) scale(0.90)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(56.6 209.3) rotate(-92.2) scale(0.90)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(44.0 193.8) rotate(-165.6) scale(0.86)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(44.0 193.8) rotate(-81.6) scale(0.86)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(34.6 176.2) rotate(-155.0) scale(0.82)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(34.6 176.2) rotate(-71.0) scale(0.82)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(28.5 157.2) rotate(-144.4) scale(0.79)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(28.5 157.2) rotate(-60.4) scale(0.79)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(26.1 137.4) rotate(-133.8) scale(0.76)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(26.1 137.4) rotate(-49.8) scale(0.76)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(27.3 117.5) rotate(-123.2) scale(0.72)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(27.3 117.5) rotate(-39.2) scale(0.72)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(32.1 98.1) rotate(-112.6) scale(0.68)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(32.1 98.1) rotate(-28.6) scale(0.68)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(40.5 80.0) rotate(-102.0) scale(0.65)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(40.5 80.0) rotate(-18.0) scale(0.65)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(52.0 63.7) rotate(-91.4) scale(0.61)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(52.0 63.7) rotate(-7.4) scale(0.61)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(66.3 49.8) rotate(-80.8) scale(0.58)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(66.3 49.8) rotate(3.2) scale(0.58)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(76.4 42.6) rotate(-32.2) scale(0.6)"></path>
                            <path d="M160.1 238.8 L179.0 232.2 L196.3 222.3 L211.4 209.3 L224.0 193.8 L233.4 176.2 L239.5 157.2 L241.9 137.4 L240.7 117.5 L235.9 98.1 L227.5 80.0 L216.0 63.7 L201.7 49.8" fill="none" stroke="#B5862F" strokeWidth="1.6" strokeLinecap="round"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(160.1 238.8) rotate(28.0) scale(1.00)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(160.1 238.8) rotate(-56.0) scale(1.00)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(179.0 232.2) rotate(17.4) scale(0.96)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(179.0 232.2) rotate(-66.6) scale(0.96)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(196.3 222.3) rotate(6.8) scale(0.93)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(196.3 222.3) rotate(-77.2) scale(0.93)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(211.4 209.3) rotate(-3.8) scale(0.90)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(211.4 209.3) rotate(-87.8) scale(0.90)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(224.0 193.8) rotate(-14.4) scale(0.86)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(224.0 193.8) rotate(-98.4) scale(0.86)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(233.4 176.2) rotate(-25.0) scale(0.82)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(233.4 176.2) rotate(-109.0) scale(0.82)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(239.5 157.2) rotate(-35.6) scale(0.79)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(239.5 157.2) rotate(-119.6) scale(0.79)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(241.9 137.4) rotate(-46.2) scale(0.76)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(241.9 137.4) rotate(-130.2) scale(0.76)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(240.7 117.5) rotate(-56.8) scale(0.72)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(240.7 117.5) rotate(-140.8) scale(0.72)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(235.9 98.1) rotate(-67.4) scale(0.68)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(235.9 98.1) rotate(-151.4) scale(0.68)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(227.5 80.0) rotate(-78.0) scale(0.65)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(227.5 80.0) rotate(-162.0) scale(0.65)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(216.0 63.7) rotate(-88.6) scale(0.61)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(216.0 63.7) rotate(-172.6) scale(0.61)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(201.7 49.8) rotate(-99.2) scale(0.58)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#C9973A" transform="translate(201.7 49.8) rotate(-183.2) scale(0.58)"></path>
                            <path d="M0 0 C4 -4.6 11 -5 17 0 C11 5 4 4.6 0 0 Z" fill="#F2B84B" transform="translate(191.6 42.6) rotate(-147.8) scale(0.6)"></path>
                            <path d="M130.0 240.0 q8 4 14 14 M138.0 240.0 q-8 4 -14 14" fill="none" stroke="#B5862F" strokeWidth="1.6" strokeLinecap="round"></path>
                            <circle cx="134.0" cy="241.0" r="3.5" fill="#F2B84B"></circle>
                          </svg>
                        </>
                      ) : null}
                      {' '}
                      <div style={{ position: "absolute", inset: "0", borderRadius: "50%", padding: "4px", boxSizing: "border-box", border: `2px solid ${m.medal}`, background: "#101218" }}>
                        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", background: "#0B0C10" }}>
                          {m.src ? <img src={m.src} alt={`${m.name} 캐릭터`} style={{ position: "absolute", left: `${m.img.left}px`, top: `${m.img.top}px`, width: `${m.img.w}px`, height: `${m.img.h}px`, maxWidth: "none", imageRendering: "pixelated" }} /> : <YoMark size={m.inner} />}
                        </div>
                      </div>
                      {' '}
                      <span aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: "-14px", width: mobile ? "24px" : "32px", height: mobile ? "24px" : "32px", marginLeft: mobile ? "-12px" : "-16px", borderRadius: "50%", background: m.medal, color: "#101218", fontFamily: 'var(--font)', fontSize: mobile ? "13px" : "16px", fontWeight: "900", lineHeight: mobile ? "24px" : "32px", textAlign: "center", boxShadow: "0 0 0 3px #101218" }}>{m.place}</span>
                    </div>
                    {' '}
                    <div style={{ fontFamily: 'var(--font)', fontSize: `${m.nameSize}px`, fontWeight: "900", lineHeight: "1.3", textAlign: "center", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      <span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>{m.place}{"위 "}</span>
                      {m.name}
                    </div>
                    {' '}
                    <div style={{ fontSize: mobile ? "11px" : "13px", fontWeight: "700", color: m.rankColor, marginBottom: mobile ? "6px" : "14px" }}>{m.rank}</div>
                    {' '}
                    <div style={{ width: "100%", height: `${m.ph}px`, boxSizing: "border-box", background: "#1E212B", border: "1px solid #2A2E3A", borderBottom: "0", borderTop: `3px solid ${m.medal}`, borderRadius: "10px 10px 0 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: "14px" }}>
                      <span style={{ fontFamily: 'var(--font)', fontSize: `${m.ptSize}px`, fontWeight: "900", lineHeight: "1", color: m.ptColor }}>
                        {m.points}
                        <span style={{ fontSize: "0.55em", marginLeft: "2px" }}>P</span>
                      </span>
                    </div>
                  </li>
                </Fragment>
              ))}
            </ol>
          </div>
          {' '}
          <div style={{ height: "1px", background: "#2A2E3A" }}></div>
        </section>
        {' '}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "48px" }}>
          <section id="notice" style={{ flex: "999 1 560px", minWidth: "0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
              <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: H2 }}>공지사항</h2>
              {' '}
              <Link to="/board" style={{ fontSize: "14px", color: "#B9B3A5" }}>전체 보기 →</Link>
            </div>
            {' '}
            {(v.notices as any[]).map((n: any, i_n: number) => (
              <Fragment key={i_n}>
                <Link to={n.href} style={{ display: "flex", gap: mobile ? "10px" : "16px", alignItems: "center", padding: mobile ? "14px 0" : "18px 0", borderBottom: "1px solid #2A2E3A" }}>
                  <span style={{ flex: "none", width: mobile ? "44px" : "56px", fontSize: mobile ? "11px" : "12px", fontWeight: "700", color: n.tagColor, border: `1px solid ${n.tagColor}`, borderRadius: "4px", textAlign: "center", padding: "2px 0" }}>{n.tag}</span>
                  {' '}
                  <span style={{ flex: "1", minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.title}</span>
                  {' '}
                  <span style={{ flex: "none", fontSize: mobile ? "12px" : "14px", color: "#8F8A7E" }}>{n.date}</span>
                </Link>
              </Fragment>
            ))}
          </section>
        </div>
        {' '}
        <section id="bus">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "space-between", alignItems: "baseline", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
            <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: H2 }}><Link to="/bus">레이드 버스 →</Link></h2>
            {' '}
            <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
              {"내 포인트 "}
              <strong style={{ color: v.accent, fontSize: "18px" }}>{v.myPoints}</strong>
            </span>
          </div>
          {' '}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "32px", marginTop: "24px" }}>
            <div style={{ flex: "1 1 100%", minWidth: "0" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", marginBottom: "8px", borderRadius: "10px", background: "#1A1D26", border: "1px solid #2A2E3A" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", fontSize: "15px" }}>
                  <span>
                    {"탑승 신청 대기 "}
                    <strong style={{ color: v.accent }}>{v.busQueue}명</strong>
                  </span>
                  {(v.busRaids as any[]).map((r: any, i_r: number) => (
                    <Fragment key={i_r}>
                      <span style={{ color: "#B9B3A5" }}>
                        {r.raid}{" "}
                        <strong style={{ color: "#EDE6D6" }}>{r.n}</strong>
                      </span>
                    </Fragment>
                  ))}
                </div>
                <Link to="/bus" style={{ minHeight: "44px", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: mobile ? "1 1 100%" : undefined, padding: "0 18px", borderRadius: "6px", fontWeight: "700", fontSize: "14px", background: v.accent, color: "#101218" }}>탑승 신청하기</Link>
              </div>
              {(v.buses as any[]).map((b: any, i_b: number) => (
                <Fragment key={i_b}>
                  <div style={{ display: "flex", flexWrap: mobile ? "nowrap" : "wrap", alignItems: "center", gap: mobile ? "12px" : "16px 24px", padding: mobile ? "12px 0" : "16px 0", borderBottom: "1px solid #2A2E3A" }}>
                    <div style={{ flex: "none", width: mobile ? "64px" : "96px" }}>
                      <div style={{ fontSize: "13px", color: "#8F8A7E" }}>{b.day} 출발</div>
                      <div style={{ fontSize: mobile ? "17px" : "22px", fontWeight: "700" }}>{b.time}</div>
                    </div>
                    <div style={{ flex: mobile ? "1 1 0" : "1 1 200px", minWidth: "0" }}>
                      <div style={{ fontWeight: "700" }}>{b.raid}</div>
                      <div style={{ fontSize: "14px", color: "#8F8A7E" }}>{"기사 "}{b.driver}{" · 탑승 "}{b.riders}명</div>
                    </div>
                    <span style={{ flex: "none", fontSize: "12px", fontWeight: "700", padding: "3px 10px", borderRadius: "4px", color: b.color, border: `1px solid ${b.color}` }}>{b.status}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </section>
        {' '}
        <section id="members">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "space-between", alignItems: "baseline", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
            <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: H2 }}><Link to="/members">문파원 명부 →</Link></h2>
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {(v.filters as any[]).map((f: any, i_f: number) => (
                <Fragment key={i_f}>
                  <button type="button" onClick={f.pick} style={{ minHeight: "40px", padding: "0 16px", borderRadius: "20px", font: "inherit", fontSize: "14px", cursor: "pointer", border: `1px solid ${f.border}`, background: f.bg, color: f.fg }}>{f.label}</button>
                </Fragment>
              ))}
            </div>
          </div>
          {' '}
          <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "repeat(auto-fill, minmax(240px, 1fr))", gap: mobile ? "8px" : "16px", marginTop: mobile ? "16px" : "24px" }}>
            {(mobile ? (v.members as any[]).slice(0, 6) : (v.members as any[])).map((m: any, i_m: number) => (
              <Fragment key={i_m}>
                <Link to={m.href} style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: mobile ? "12px" : "20px", display: "flex", gap: "14px", alignItems: "center", color: "#EDE6D6" }}>
                  <div style={{ position: "relative", overflow: "hidden", flex: "none", width: "48px", height: "48px", borderRadius: "50%", background: "#3A1A1A", alignSelf: "flex-start", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: 'var(--font)', fontWeight: "700", color: v.accent }}>
                    {m.img ? <img src={m.img.src} alt="" style={{ position: "absolute", left: `${m.img.left}px`, top: `${m.img.top}px`, width: `${m.img.w}px`, height: `${m.img.h}px`, maxWidth: "none", imageRendering: "pixelated" }} /> : m.initial}
                  </div>
                  {' '}
                  <div style={{ minWidth: "0" }}>
                    <div style={{ fontWeight: "700" }}>
                      {m.name}{" "}
                      <span style={{ fontSize: "12px", color: m.rankColor, fontWeight: "700", marginLeft: "4px" }}>{m.rank}</span>
                    </div>
                    {' '}
                    <div style={{ fontSize: "13px", color: "#8F8A7E" }}>
                      {"전투력 "}
                      <strong style={{ fontFamily: 'var(--font)', fontSize: "17px", color: "#EDE6D6" }}>{m.power}</strong>
                    </div>
                    {' '}
                    <div style={{ fontSize: "13px", color: "#8F8A7E" }}>
                      {"포인트 "}
                      <strong style={{ color: v.accent }}>{m.points}P</strong>
                    </div>
                  </div>
                </Link>
              </Fragment>
            ))}
          </div>
        </section>
        {' '}
        <section id="join" style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "12px", padding: mobile ? "24px 20px" : "56px 48px", display: "flex", flexWrap: "wrap", gap: mobile ? "16px" : "32px", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ maxWidth: "620px" }}>
            <h2 style={{ margin: "0 0 12px", fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "34px" }}>함께 하실 도사를 모집합니다.</h2>
            {' '}
            <p style={{ margin: "0", color: "#B9B3A5" }}>{v.joinSummary}</p>
          </div>
          {' '}
          <Link to={v.joinHref} style={{ flex: mobile ? "1 1 100%" : undefined, textAlign: "center", padding: "16px 32px", background: v.accent, color: "#101218", fontWeight: "700", borderRadius: "6px", fontSize: mobile ? "16px" : "17px" }}>가입 신청서 작성</Link>
        </section>
      </main>
      {' '}
      <Footer />
      {v.popShow ? (
        <div style={{ position: "fixed", inset: "0", zIndex: 50, background: "rgba(8,9,12,0.72)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: mobile ? "72px 16px 16px" : "120px 24px 24px", boxSizing: "border-box" }}>
          <section role="dialog" aria-modal="true" aria-labelledby="pop-title" style={{ position: "relative", width: "100%", maxWidth: "520px", maxHeight: "calc(100vh - 144px)", overflow: "auto", background: "#1A1D26", border: "1px solid #3A3F4D", borderRadius: "14px", boxShadow: "0 24px 64px rgba(0,0,0,0.5)" }}>
            {v.pop.img ? (
              <img src={v.pop.img} alt="" style={{ display: "block", width: "100%", height: "auto", maxHeight: "260px", objectFit: "contain", background: "#101218", borderRadius: "14px 14px 0 0" }} />
            ) : (
              <div aria-hidden="true" style={{ height: "168px", borderRadius: "14px 14px 0 0", background: "linear-gradient(135deg, #2B2617 0%, #1E212B 60%, #172A27 100%)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
                <span style={{ fontSize: "120px", fontWeight: "900", color: "rgba(242,184,75,0.12)", lineHeight: "1" }}>妖</span>
              </div>
            )}
            {' '}
            <button type="button" onClick={v.popClose} aria-label="공지 팝업 닫기" style={{ position: "absolute", top: "12px", right: "12px", width: "40px", height: "40px", border: "0", borderRadius: "50%", background: "rgba(16,18,24,0.7)", color: "#EDE6D6", fontSize: "22px", lineHeight: "1", cursor: "pointer" }}>×</button>
            {' '}
            <div style={{ padding: "24px 28px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", color: v.pop.color, border: `1px solid ${v.pop.color}`, borderRadius: "4px", padding: "0 8px" }}>{v.pop.tag}</span>
                  <span style={{ fontSize: "13px", color: "#8F8A7E" }}>{"공지사항 · "}{v.pop.date}</span>
                </span>
                {v.popMulti ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <button type="button" onClick={v.popPrev} aria-label="이전 공지" style={{ width: "32px", height: "32px", border: "1px solid #4A5062", borderRadius: "6px", background: "transparent", color: "#EDE6D6", cursor: "pointer" }}>‹</button>
                    <span aria-live="polite" style={{ minWidth: "40px", textAlign: "center", fontSize: "13px", color: "#B9B3A5" }}>{v.popPage}</span>
                    <button type="button" onClick={v.popNext} aria-label="다음 공지" style={{ width: "32px", height: "32px", border: "1px solid #4A5062", borderRadius: "6px", background: "transparent", color: "#EDE6D6", cursor: "pointer" }}>›</button>
                  </span>
                ) : null}
              </div>
              <h2 id="pop-title" style={{ margin: "0", fontSize: "24px", lineHeight: "1.35" }}>{v.pop.title}</h2>
              <p style={{ margin: "0", color: "#D6D0C2", whiteSpace: "pre-line" }}>{v.pop.body}</p>
              <Link to={v.pop.href} onClick={v.popClose} style={{ alignSelf: "flex-start", marginTop: "4px", fontSize: "14px", color: v.accent, fontWeight: "700" }}>자세히 보기 →</Link>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "14px 28px", borderTop: "1px solid #2A2E3A" }}>
              <button type="button" onClick={v.popToday} style={{ minHeight: "40px", padding: "0", border: "0", background: "transparent", color: "#B9B3A5", fontSize: "14px", cursor: "pointer" }}>오늘 하루 보지 않기</button>
              <button type="button" onClick={v.popClose} style={{ minHeight: "40px", padding: "0 24px", border: "0", borderRadius: "6px", background: v.accent, color: "#101218", fontWeight: "700", cursor: "pointer" }}>닫기</button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
