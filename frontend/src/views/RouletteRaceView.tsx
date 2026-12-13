// 디자인 시안(RouletteRace.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { useMobile, useViewportWidth } from '../lib/useMobile';

export default function RouletteRaceView({ v }: { v: any }) {
  const mobile = useMobile();
  const vw = useViewportWidth();
  // 모바일: 720×760 판을 화면 너비에 맞춰 줄인다. 글자 배지·결과 카드는 줄이지 않고 위에 겹친다.
  const k = mobile ? Math.min(1, (vw - 40) / 720) : 1;
  const BW = Math.round(720 * k), BH = Math.round(760 * k);
  const ovPad = mobile ? "12px" : "24px";
  const cardPad = mobile ? "18px" : "28px";
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="놀이터" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div className="m-head" style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 32px", display: "flex", flexWrap: "wrap", gap: "16px 32px", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "0" }}>
            <nav aria-label="위치" style={{ fontSize: "14px", color: "#8F8A7E" }}>
              <Link to="/play" style={{ color: "#B9B3A5" }}>놀이터</Link>
              {" › "}
              <Link to={v.backTo} style={{ color: "#B9B3A5" }}>{v.backLabel}</Link>
              {" › 레이스"}
            </nav>
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
              <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "34px", lineHeight: "1.2" }}>{v.title}</h1>
              {' '}
              {v.live ? (
                <>
                  <span style={{ fontSize: "13px", fontWeight: "700", padding: "2px 12px", borderRadius: "12px", color: "#FFFFFF", background: "#B83A2A" }}>LIVE 레이스 중</span>
                </>
              ) : null}
              {' '}
              {v.replay ? (
                <>
                  <span style={{ fontSize: "13px", fontWeight: "700", padding: "2px 12px", borderRadius: "12px", color: "#101218", background: "#B9B3A5" }}>다시 보기</span>
                </>
              ) : null}
              {' '}
              <span style={{ fontSize: "14px", fontWeight: "700", padding: "2px 12px", borderRadius: "12px", border: "1px solid #F2B84B", color: "#F2B84B" }}>{"당첨: "}{v.ruleText}</span>
              {' '}
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: "700", padding: "2px 12px", borderRadius: "12px", border: `1px solid ${v.serverBorder}`, color: v.serverColor }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: v.serverColor }}></span>
                {v.serverChip}
              </span>
            </div>
          </div>
          {' '}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", width: mobile ? "100%" : undefined }}>
            {v.replay ? (
              <>
                <button type="button" onClick={v.togglePause} style={{ minHeight: "44px", padding: "0 18px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", cursor: "pointer" }}>{v.pauseLabel}</button>
                {' '}
                <button type="button" onClick={v.rewind} style={{ minHeight: "44px", padding: "0 18px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", cursor: "pointer" }}>처음부터</button>
              </>
            ) : null}
            {' '}
            {v.canRestart ? <button type="button" onClick={v.restart} title="다른 레이스 번호로 계산부터 다시 해요" style={{ minHeight: "44px", padding: "0 18px", borderRadius: "6px", border: "1px dashed #4A5062", background: "transparent", color: "#B9B3A5", cursor: "pointer" }}>다른 레이스 번호로 시연</button> : null}
          </div>
        </div>
      </section>
      {' '}
      <main className="m-main" style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "32px 32px 80px", display: "flex", flexWrap: "wrap", gap: mobile ? "16px" : "24px", alignItems: "flex-start" }}>
        <div style={{ flex: "none", maxWidth: "100%", overflowX: mobile ? "visible" : "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div aria-hidden="true" style={{ position: "relative", width: `${BW}px`, height: `${BH}px`, overflow: "hidden", borderRadius: "10px", border: `1px solid ${v.frameBorder}`, background: "#0B0C10", boxSizing: "content-box" }}>
            <div style={{ position: "absolute", left: "0", top: "0", width: "720px", height: "760px", overflow: "hidden", transformOrigin: "0 0", transform: k < 1 ? `scale(${k})` : undefined }}>
            <div style={{ position: "absolute", left: "0", top: "0", width: "720px", height: `${v.courseH}px`, transformOrigin: "0 0", transform: `translate(${v.camX}px, ${v.camY}px) scale(${v.camZ})` }}>
              {(v.bands as any[]).map((b: any, i_b: number) => (
                <Fragment key={i_b}>
                  <div style={{ position: "absolute", left: "0", top: `${b.t}px`, width: "720px", height: `${b.h}px`, background: b.bg }}></div>
                </Fragment>
              ))}
              {' '}
              <div style={{ position: "absolute", left: "316px", top: `${v.finishY}px`, width: "88px", height: "80px", background: "#000000" }}></div>
              {' '}
              <div style={{ position: "absolute", left: "302px", top: `${v.finishLineY}px`, width: "116px", height: "3px", background: "#F2B84B" }}></div>
              {' '}
              <span style={{ position: "absolute", left: "426px", top: `${v.finishLabelY}px`, fontFamily: 'var(--font)', fontWeight: "900", fontSize: "15px", color: "#F2B84B" }}>골인</span>
              {' '}
              {(v.blocks as any[]).map((k: any, i_k: number) => (
                <Fragment key={i_k}>
                  <div style={{ position: "absolute", left: "0", top: "0", width: "720px", height: `${k.h}px`, background: "#1E2029", clipPath: k.clip }}></div>
                </Fragment>
              ))}
              {' '}
              {(v.walls as any[]).map((w: any, i_w: number) => (
                <Fragment key={i_w}>
                  <div style={{ position: "absolute", left: `${w.l}px`, top: `${w.t}px`, width: `${w.w}px`, height: `${w.h}px`, borderRadius: `${w.o}px`, background: w.c, transformOrigin: `${w.o}px ${w.o}px`, transform: `rotate(${w.deg}deg)` }}></div>
                </Fragment>
              ))}
              {' '}
              {(v.pegs as any[]).map((p: any, i_p: number) => (
                <Fragment key={i_p}>
                  <div style={{ position: "absolute", left: `${p.l}px`, top: `${p.t}px`, width: `${p.s}px`, height: `${p.s}px`, boxSizing: "border-box", borderRadius: "50%", background: p.bg, border: p.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {p.bump ? (
                      <>
                        <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#F2B84B" }}></span>
                      </>
                    ) : null}
                  </div>
                </Fragment>
              ))}
              {' '}
              {(v.spinners as any[]).map((s: any, i_s: number) => (
                <Fragment key={i_s}>
                  <div style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0" }}>
                    <div style={{ position: "absolute", left: `${s.l}px`, top: `${s.t}px`, width: `${s.w}px`, height: `${s.h}px`, borderRadius: "8px", background: "#B9B3A5", transform: `translate(-50%, -50%) rotate(${s.deg}deg)` }}></div>
                    {' '}
                    <div style={{ position: "absolute", left: `${s.l}px`, top: `${s.t}px`, width: "12px", height: "12px", margin: "-6px 0 0 -6px", borderRadius: "50%", background: "#101218", border: "2px solid #B9B3A5", boxSizing: "border-box" }}></div>
                  </div>
                </Fragment>
              ))}
              {' '}
              {(v.fx as any[]).map((f: any, i_f: number) => (
                <Fragment key={i_f}>
                  <div style={{ position: "absolute", left: `${f.l}px`, top: `${f.t}px`, width: `${f.s}px`, height: `${f.s}px`, boxSizing: "border-box", borderRadius: "50%", border: `3px solid ${f.c}`, background: f.fill, opacity: f.o }}></div>
                </Fragment>
              ))}
              {' '}
              {(v.marbles as any[]).map((m: any, i_m: number) => (
                <Fragment key={i_m}>
                  <div style={{ position: "absolute", left: `${m.l}px`, top: `${m.t}px`, width: "21px", height: "21px", borderRadius: "50%", background: m.bg, boxShadow: m.glow }}></div>
                </Fragment>
              ))}
            </div>
            </div>
            {' '}
            {v.hlTag ? (
              <div style={{ position: "absolute", left: `${v.hlTag.x * k}px`, top: `${v.hlTag.y * k - (mobile ? 4 : 6)}px`, transform: "translate(-50%, -100%)", pointerEvents: "none", display: "flex", flexDirection: "column", alignItems: "center", zIndex: 1 }}>
                <span style={{ padding: mobile ? "1px 8px" : "2px 10px", borderRadius: "10px", background: "rgba(16, 18, 24, 0.9)", border: `1px solid ${v.hlTag.c}`, color: v.hlTag.me ? "#F2B84B" : "#EDE6D6", fontSize: mobile ? "11px" : "13px", fontWeight: "700", lineHeight: "1.4", whiteSpace: "nowrap" }}>{v.hlTag.name}{v.hlTag.me ? " (나)" : ""}</span>
                <span style={{ width: "0", height: "0", borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: `5px solid ${v.hlTag.c}` }}></span>
              </div>
            ) : null}
            {' '}
            <div style={{ position: "absolute", inset: "0", pointerEvents: "none", background: `radial-gradient(ellipse at 50% 50%, rgba(11, 12, 16, 0) 42%, rgba(11, 12, 16, ${v.vignette}) 100%)` }}></div>
            {' '}
            {v.camOn ? (
              <>
                <div style={{ position: "absolute", left: mobile ? "8px" : "14px", top: mobile ? "8px" : "14px", display: "inline-flex", alignItems: "center", gap: "8px", padding: mobile ? "3px 10px 3px 5px" : "6px 14px 6px 8px", borderRadius: "16px", background: "rgba(16, 18, 24, 0.88)", border: "1px solid #4A5062", fontSize: mobile ? "12px" : "14px", lineHeight: "1.3", pointerEvents: "none" }}>
                  <span style={{ width: "16px", height: "16px", borderRadius: "50%", background: v.camBall }}></span>
                  {' '}
                  <span style={{ fontWeight: "700", color: v.camColor }}>{v.camName}</span>
                  {' '}
                  <span style={{ color: "#B9B3A5" }}>{v.camWhy}</span>
                </div>
              </>
            ) : null}
            {' '}
            <div aria-live="off" style={{ position: "absolute", left: mobile ? "8px" : "14px", bottom: mobile ? "8px" : "14px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "6px", pointerEvents: "none" }}>
              {(v.skillLog as any[]).map((g: any, i_g: number) => (
                <Fragment key={i_g}>
                  <div style={{ opacity: g.o, transform: `translateY(${g.y}px)`, display: "inline-flex", alignItems: "center", gap: "8px", padding: "6px 14px 6px 8px", borderRadius: "16px", background: g.bg, border: `1px solid ${g.c}`, fontSize: mobile ? "12px" : "14px", lineHeight: "1.3", whiteSpace: "nowrap", boxShadow: "0 4px 14px rgba(0, 0, 0, 0.4)" }}>
                    <span style={{ flex: "none", width: "14px", height: "14px", borderRadius: "50%", background: g.ball, boxShadow: `0 0 6px ${g.oc}` }}></span>
                    <strong style={{ color: "#EDE6D6" }}>{g.name}</strong>
                    <span style={{ color: g.c, fontWeight: "800" }}>{g.skill}</span>
                    <span style={{ color: "#B9B3A5" }}>발동</span>
                  </div>
                </Fragment>
              ))}
            </div>
            {' '}
            {v.slowOn ? (
              <>
                <div style={{ position: "absolute", left: "0", right: "0", top: mobile ? "40px" : "18px", display: "flex", justifyContent: "center", pointerEvents: "none", opacity: v.slowO }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "10px", padding: "6px 16px", borderRadius: "18px", background: "rgba(16, 18, 24, 0.85)", border: "1px solid #F2B84B", color: "#F2B84B", fontWeight: "800", fontSize: mobile ? "12px" : "15px", letterSpacing: "0.08em" }}>
                    {"슬로 모션 · "}{v.slowWhat}
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "#EDE6D6", fontVariantNumeric: "tabular-nums" }}>×{v.speedText}</span>
                  </span>
                </div>
              </>
            ) : null}
            {' '}
            {v.calcOn ? (
              <>
                <div style={{ position: "absolute", inset: "0", background: "rgba(11, 12, 16, 0.82)", display: "flex", alignItems: "center", justifyContent: "center", padding: ovPad }}>
                  <div role="status" style={{ width: "100%", maxWidth: "400px", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "12px", padding: cardPad, display: "flex", flexDirection: "column", gap: mobile ? "8px" : "12px", textAlign: "center" }}>
                    <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.2em", fontWeight: "700", color: "#8FA8FF" }}>{v.calcHead}</p>
                    {' '}
                    <p style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: mobile ? "18px" : "22px", lineHeight: "1.35" }}>{v.calcTitle}</p>
                    {' '}
                    <div style={{ height: "6px", borderRadius: "3px", background: "#2A2E3A", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${v.calcPct}%`, background: "#8FA8FF" }}></div>
                    </div>
                    {' '}
                    <p style={{ margin: "0", fontSize: "14px", color: "#B9B3A5" }}>{v.calcText}</p>
                  </div>
                </div>
              </>
            ) : null}
            {' '}
            {v.readyOn ? (
              <>
                <div style={{ position: "absolute", inset: "0", background: "rgba(11, 12, 16, 0.7)", display: "flex", alignItems: "center", justifyContent: "center", padding: ovPad }}>
                  <div role="status" style={{ width: "100%", maxWidth: "400px", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #4FC1A6", borderRadius: "12px", padding: cardPad, display: "flex", flexDirection: "column", alignItems: "center", gap: mobile ? "4px" : "8px", textAlign: "center" }}>
                    <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.2em", fontWeight: "700", color: "#4FC1A6" }}>{v.readyHead}</p>
                    {' '}
                    <p style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: mobile ? "44px" : "64px", lineHeight: "1.1", fontVariantNumeric: "tabular-nums" }}>{v.countText}</p>
                    {' '}
                    <p style={{ margin: "0", fontSize: "14px", color: "#B9B3A5" }}>{v.readyText}</p>
                    {' '}
                    <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>{"결과 지문 "}{v.fingerprint}</p>
                  </div>
                </div>
              </>
            ) : null}
            {' '}
            {v.hasWinner ? (
              <>
                <div style={{ position: "absolute", inset: "0", background: "rgba(11, 12, 16, 0.8)", display: "flex", alignItems: "center", justifyContent: "center", padding: ovPad }}>
                  <div style={{ width: "100%", maxWidth: "380px", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #F2B84B", borderRadius: "12px", padding: mobile ? "18px 16px" : "32px 28px", display: "flex", flexDirection: "column", alignItems: "center", gap: mobile ? "4px" : "10px", textAlign: "center" }}>
                    <span style={{ width: mobile ? "40px" : "56px", height: mobile ? "40px" : "56px", borderRadius: "50%", background: v.winnerColor, boxShadow: "0 0 0 4px rgba(237, 230, 214, 0.15)" }}></span>
                    {' '}
                    <p style={{ margin: "6px 0 0", fontSize: "13px", letterSpacing: "0.2em", color: "#F2B84B", fontWeight: "700" }}>{v.ruleText}{" · "}{v.winTime}초</p>
                    {' '}
                    <p style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: mobile ? "24px" : "32px", lineHeight: "1.25", wordBreak: "break-all" }}>{v.winnerName}</p>
                    {' '}
                    <p style={{ margin: "0", color: "#B9B3A5" }}>{v.prizeName} 당첨</p>
                    {' '}
                    {v.meWon ? (
                      <>
                        <p style={{ margin: "0", fontWeight: "700", color: "#F2B84B" }}>축하해요! 내 구슬이 당첨됐어요.</p>
                      </>
                    ) : null}
                    {' '}
                    <p style={{ margin: "6px 0 0", fontSize: "12px", color: "#8F8A7E" }}>{v.winFoot}{v.fingerprint}</p>
                  </div>
                </div>
              </>
            ) : null}
          </div>
          {' '}
          {v.replay ? (
            <>
              <div style={{ width: `${BW}px`, maxWidth: "100%", display: "flex", flexDirection: "column", gap: "6px" }}>
                <div onClick={v.seek} title="눌러서 원하는 지점으로 이동" style={{ position: "relative", height: mobile ? "20px" : "14px", borderRadius: "7px", background: "#1A1D26", border: "1px solid #2A2E3A", overflow: "hidden", cursor: "pointer" }}>
                  <div style={{ position: "absolute", left: `${v.slowL}%`, top: "0", width: `${v.slowW}%`, height: "100%", background: "rgba(242, 184, 75, 0.25)" }}></div>
                  {' '}
                  <div style={{ position: "absolute", left: "0", top: "0", width: `${v.playPct}%`, height: "100%", background: "#B9B3A5", opacity: "0.55" }}></div>
                </div>
                {' '}
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#8F8A7E" }}>
                  <span>{v.elapsed}{"초 / "}{v.endText}초</span>
                  <span>
                    <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "2px", background: "rgba(242, 184, 75, 0.5)", verticalAlign: "middle" }}></span>
                    {" 슬로 모션 구간"}
                  </span>
                </div>
              </div>
            </>
          ) : null}
        </div>
        {' '}
        <div style={{ flex: "1 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: mobile ? "14px" : "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px", order: mobile ? -1 : undefined }}>
            <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "12px 14px" }}>
              <div style={{ fontSize: "12px", color: "#8F8A7E" }}>경과</div>
              <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "18px" : "22px", fontWeight: "700", fontVariantNumeric: "tabular-nums" }}>{v.elapsed}초</div>
            </div>
            {' '}
            <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "12px 14px" }}>
              <div style={{ fontSize: "12px", color: "#8F8A7E" }}>골인</div>
              <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "18px" : "22px", fontWeight: "700" }}>
                {v.doneCount}
                <span style={{ fontSize: "14px", color: "#8F8A7E" }}>{" / "}{v.allCount}</span>
              </div>
            </div>
            {' '}
            <div style={{ background: "#1A1D26", border: "1px solid #F2B84B", borderRadius: "8px", padding: "12px 14px" }}>
              <div style={{ fontSize: "12px", color: "#8F8A7E" }}>내 구슬</div>
              <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "18px" : "22px", fontWeight: "700", color: "#F2B84B" }}>{v.myAlive}</div>
            </div>
          </div>
          {' '}
          <section aria-labelledby="sync-title" style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: v.serverColor }}></span>
              <h2 id="sync-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "16px" }}>{v.syncTitle}</h2>
            </div>
            {' '}
            <p style={{ margin: "0", fontSize: "13px", color: "#B9B3A5", lineHeight: "1.55" }}>{v.syncText}</p>
            {' '}
            <dl style={{ margin: "0", display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: "4px 14px", fontSize: "13px" }}>
              <dt style={{ color: "#8F8A7E" }}>레이스 번호</dt>
              <dd style={{ margin: "0", fontVariantNumeric: "tabular-nums" }}>#{v.raceNo}</dd>
              {' '}
              <dt style={{ color: "#8F8A7E" }}>결과 지문</dt>
              <dd style={{ margin: "0", fontVariantNumeric: "tabular-nums", color: v.fpColor }}>{v.fingerprint}</dd>
              {' '}
              <dt style={{ color: "#8F8A7E" }}>재생 위치</dt>
              <dd style={{ margin: "0", fontVariantNumeric: "tabular-nums" }}>{v.syncAt}</dd>
            </dl>
          </section>
          {' '}
          <div role="group" aria-label="화면 따라가기" style={{ order: mobile ? -2 : undefined, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", border: "1px solid #4A5062", borderRadius: "6px", overflow: "hidden" }}>
            {(v.follows as any[]).map((f: any, i_f: number) => (
              <Fragment key={i_f}>
                <button type="button" aria-pressed={f.on} onClick={f.pick} style={{ minHeight: "44px", border: "0", background: f.bg, color: f.fg, fontWeight: "700", fontSize: "14px", cursor: "pointer" }}>{f.label}</button>
              </Fragment>
            ))}
          </div>
          {' '}
          <section aria-labelledby="goal-title" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", borderBottom: "2px solid #EDE6D6", paddingBottom: "8px" }}>
              <h2 id="goal-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "20px" }}>골인 순서</h2>
              {' '}
              <span style={{ fontSize: "13px", color: "#B9B3A5" }}>{v.goalHint}</span>
            </div>
            {' '}
            {v.noFinish ? (
              <>
                <p style={{ margin: "0", fontSize: "14px", color: "#8F8A7E" }}>아직 골인한 구슬이 없어요.</p>
              </>
            ) : null}
            {' '}
            <ol style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {(v.finished as any[]).map((g: any, i_g: number) => (
                <Fragment key={i_g}>
                  <li style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "2px 10px 2px 4px", borderRadius: "14px", fontSize: "13px", background: g.bg, border: `1px solid ${g.border}` }}>
                    <span style={{ width: "18px", height: "18px", borderRadius: "50%", background: g.c, color: "#101218", fontSize: "11px", fontWeight: "700", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{g.no}</span>
                    {g.name}
                  </li>
                </Fragment>
              ))}
            </ol>
          </section>
          {' '}
          <section aria-labelledby="lead-title" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <h2 id="lead-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "20px", borderBottom: "2px solid #EDE6D6", paddingBottom: "8px" }}>구슬 현황</h2>
            {' '}
            <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
              <div aria-hidden="true" style={{ display: mobile ? "none" : "block", flex: "none", position: "relative", width: "72px", height: `${v.miniH}px`, borderRadius: "6px", border: "1px solid #2A2E3A", background: "#0B0C10", overflow: "hidden" }}>
                {(v.miniBands as any[]).map((b: any, i_b: number) => (
                  <Fragment key={i_b}>
                    <div style={{ position: "absolute", left: "0", top: `${b.t}px`, width: "72px", height: `${b.h}px`, background: b.bg }}></div>
                  </Fragment>
                ))}
                {' '}
                {(v.miniBlocks as any[]).map((k: any, i_k: number) => (
                  <Fragment key={i_k}>
                    <div style={{ position: "absolute", left: "0", top: "0", width: "72px", height: `${k.h}px`, background: "#2A2E3A", clipPath: k.clip }}></div>
                  </Fragment>
                ))}
                {' '}
                {(v.miniWalls as any[]).map((w: any, i_w: number) => (
                  <Fragment key={i_w}>
                    <div style={{ position: "absolute", left: `${w.l}px`, top: `${w.t}px`, width: `${w.w}px`, height: `${w.h}px`, borderRadius: `${w.o}px`, background: w.c, transformOrigin: `${w.o}px ${w.o}px`, transform: `rotate(${w.deg}deg)` }}></div>
                  </Fragment>
                ))}
                {' '}
                {(v.mini as any[]).map((d: any, i_d: number) => (
                  <Fragment key={i_d}>
                    <div style={{ position: "absolute", left: `${d.l}px`, top: `${d.t}px`, width: "3px", height: "3px", borderRadius: "50%", background: d.c }}></div>
                  </Fragment>
                ))}
                {' '}
                <div style={{ position: "absolute", left: `${v.viewL}px`, top: `${v.viewT}px`, width: `${v.viewW}px`, height: `${v.viewH}px`, boxSizing: "border-box", border: "1px solid #F2B84B", borderRadius: "3px" }}></div>
              </div>
              {' '}
              <ol style={{ flex: "1", minWidth: "0", listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column" }}>
                {(v.leaders as any[]).map((r: any, i_r: number) => (
                  <Fragment key={i_r}>
                    <li style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 44px", gap: "2px 8px", alignItems: "center", padding: "6px 4px", borderBottom: "1px solid #2A2E3A", background: r.rowBg }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: "0", fontSize: "14px", fontWeight: "700" }}>
                        <span style={{ flex: "none", width: "10px", height: "10px", borderRadius: "50%", background: r.c, boxShadow: `0 0 6px ${r.c}` }}></span>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</span>
                      </span>
                      {' '}
                      <span style={{ textAlign: "right", fontSize: "13px", color: "#B9B3A5" }}>{r.count}개</span>
                      {' '}
                      <span style={{ gridColumn: "span 2", height: "4px", borderRadius: "2px", background: "#2A2E3A", overflow: "hidden" }}>
                        <span style={{ display: "block", height: "100%", width: `${r.pct}%`, background: r.c }}></span>
                      </span>
                    </li>
                  </Fragment>
                ))}
              </ol>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
