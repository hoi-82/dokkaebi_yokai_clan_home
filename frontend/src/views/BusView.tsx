// 디자인 시안(Bus.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useMobile } from '../lib/useMobile';

export default function BusView({ v }: { v: any }) {
  const mobile = useMobile();
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="레이드 버스" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div className="m-head" style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 32px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p className="eb" style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>RAID BUS</p>
          {' '}
          <h1 style={{ margin: "0", fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>레이드 버스</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "720px", color: "#B9B3A5" }}>
            {"남은 레이드 횟수가 "}
            <strong style={{ color: "#EDE6D6" }}>7회 이상</strong>
            인 문파원이 먼저 탑승 신청을 올리고, 기사가 신청 목록에서 인원을 뽑아 출발합니다. 운행이 끝나면 기사가 보상 화면을 올려 정산해요.
          </p>
          {' '}
          <ol className={mobile ? "hs" : undefined} style={{ listStyle: "none", margin: mobile ? "8px -20px 0" : "12px 0 0", padding: mobile ? "0 20px" : "0", display: "flex", flexWrap: mobile ? "nowrap" : "wrap", overflowX: mobile ? "auto" : undefined, gap: "8px" }}>
            {(v.steps as any[]).map((s: any, i_s: number) => (
              <Fragment key={i_s}>
                <li style={{ flex: "none", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: mobile ? "8px" : "10px", padding: mobile ? "6px 12px 6px 6px" : "8px 14px 8px 8px", borderRadius: "999px", background: "#1A1D26", border: "1px solid #2A2E3A", fontSize: "14px" }}>
                  <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#F2B84B", color: "#101218", fontSize: "13px", fontWeight: "900", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{s.n}</span>
                  <span>
                    <strong>{s.t}</strong>
                    {' '}
                    <span style={{ color: "#8F8A7E" }}>{s.who}</span>
                  </span>
                </li>
              </Fragment>
            ))}
          </ol>
        </div>
      </section>
      {' '}
      <main className="m-main" style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "40px 32px 96px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "16px" : "40px", alignItems: "flex-start" }}>
          <div style={{ flex: "999 1 680px", minWidth: "0", display: "flex", flexDirection: "column", gap: mobile ? "36px" : "48px" }}>
            <section aria-labelledby="q-title">
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
                <h2 id="q-title" style={{ margin: "0", fontSize: mobile ? "20px" : "26px" }}>
                  {"탑승 신청 목록 "}
                  <span style={{ fontSize: mobile ? "14px" : "16px", fontWeight: "500", color: "#8F8A7E" }}>{"대기 "}{v.queueCount}명</span>
                </h2>
                {' '}
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                  {(v.raidTabs as any[]).map((t: any, i_t: number) => (
                    <Fragment key={i_t}>
                      <button type="button" onClick={t.pick} aria-pressed={t.on} style={{ minHeight: "36px", padding: "0 14px", borderRadius: "18px", fontSize: "13px", cursor: "pointer", border: `1px solid ${t.border}`, background: t.bg, color: t.fg }}>
                        {t.label}{" "}
                        <span style={{ opacity: "0.7" }}>{t.n}</span>
                      </button>
                    </Fragment>
                  ))}
                  {' '}
                  {v.canApply ? (
                    <>
                      <button type="button" onClick={v.openApply} style={{ minHeight: "40px", padding: "0 18px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", fontSize: "14px", cursor: "pointer" }}>+ 탑승 신청</button>
                    </>
                  ) : null}
                </div>
              </div>
              {' '}
              {v.canBus ? (
                <>
                  <p style={{ margin: "12px 0 0", fontSize: mobile ? "13px" : "14px", color: "#B9B3A5" }}>
                    {"레이드는 기사 포함 "}
                    <strong style={{ color: "#EDE6D6" }}>{v.party}명</strong>
                    {"이라 탑승객은 같은 레이드 신청에서 최대 "}
                    <strong style={{ color: "#EDE6D6" }}>{v.seats}명</strong>
                    까지 고를 수 있어요. 남는 자리는 기사가 채웁니다. 남은 횟수 인증은 ‘보기’로 확인하세요.
                  </p>
                </>
              ) : null}
              {' '}
              {mobile ? (
                <ul style={{ listStyle: "none", margin: "12px 0 0", padding: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {(v.queue as any[]).map((q: any, i_q: number) => (
                    <li key={i_q} style={{ display: "flex", gap: "12px", alignItems: "flex-start", padding: "12px 14px", background: q.sel ? "#232016" : "#1A1D26", border: `1px solid ${q.sel ? "#F2B84B" : "#2A2E3A"}`, borderRadius: "10px", opacity: q.lock ? 0.55 : 1 }}>
                      {v.canBus ? (
                        <label style={{ flex: "none", width: "28px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", margin: "-6px 0 -6px -4px" }}>
                          <input type="checkbox" checked={q.sel} disabled={q.lock} onChange={q.toggle} aria-label={`${q.name} 태우기`} style={{ width: "22px", height: "22px", accentColor: "#F2B84B", cursor: q.cursor }} />
                        </label>
                      ) : null}
                      <div style={{ flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                          <strong style={{ fontSize: "15px" }}>{q.name}</strong>
                          {q.mine ? <span style={{ fontSize: "12px", fontWeight: "700", color: "#101218", background: "#F2B84B", borderRadius: "999px", padding: "0 8px" }}>나</span> : null}
                          <span style={{ fontSize: "13px", color: "#B9B3A5" }}>{q.raid}</span>
                        </div>
                        <div style={{ fontSize: "13px", color: "#8F8A7E" }}>{"전투력 "}{q.power}{q.when ? ` · ${q.when}` : ""}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", fontSize: "13px" }}>
                          <span style={{ color: "#8F8A7E" }}>남은 횟수</span>
                          <span style={{ fontWeight: "700", color: q.leftColor }}>{q.leftText}</span>
                          {q.isEtc ? <span style={{ fontSize: "11px", fontWeight: "700", color: "#101218", background: "#F2B84B", borderRadius: "999px", padding: "0 6px" }}>예외</span> : null}
                          <span style={{ color: "#8F8A7E" }}>{" · "}{q.at}</span>
                        </div>
                        {q.isEtc ? <div style={{ fontSize: "12px", color: "#B9B3A5" }}>{"사유: "}{q.reason}</div> : null}
                      </div>
                      {v.canBus ? <button type="button" onClick={q.proof} style={{ flex: "none", minHeight: "36px", padding: "0 10px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#B9B3A5", fontSize: "12px", cursor: "pointer" }}>보기</button> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div style={{ overflowX: "auto", display: mobile ? "none" : "block" }}>
                <table className="qt" style={{ marginTop: "8px" }}>
                  <thead>
                    <tr>
                      {v.canBus ? (
                        <>
                          <th scope="col" style={{ width: "44px" }}>
                            <span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>선택</span>
                          </th>
                        </>
                      ) : null}
                      <th scope="col">문파원</th>
                      <th scope="col">레이드</th>
                      <th scope="col" style={{ textAlign: "right" }}>전투력</th>
                      <th scope="col">남은 횟수</th>
                      <th scope="col">가능한 시간</th>
                      <th scope="col">신청</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(v.queue as any[]).map((q: any, i_q: number) => (
                      <Fragment key={i_q}>
                        <tr style={{ background: q.bg }}>
                          {v.canBus ? (
                            <>
                              <td>
                                <input type="checkbox" checked={q.sel} disabled={q.lock} onChange={q.toggle} aria-label={`${q.name} 태우기`} style={{ width: "20px", height: "20px", accentColor: "#F2B84B", cursor: q.cursor }} />
                              </td>
                            </>
                          ) : null}
                          <th scope="row" style={{ fontWeight: "700" }}>
                            {q.name}{" "}
                            {q.mine ? (
                              <>
                                <span style={{ fontSize: "12px", fontWeight: "700", color: "#101218", background: "#F2B84B", borderRadius: "999px", padding: "0 8px" }}>나</span>
                              </>
                            ) : null}
                          </th>
                          <td style={{ color: "#B9B3A5" }}>{q.raid}</td>
                          <td style={{ textAlign: "right", color: "#B9B3A5" }}>{q.power}</td>
                          <td>
                            <span style={{ fontWeight: "700", color: q.leftColor }}>{q.leftText}</span>
                            {' '}
                            {q.isEtc ? (
                              <>
                                <span title={q.reason} style={{ fontSize: "11px", fontWeight: "700", color: "#101218", background: "#F2B84B", borderRadius: "999px", padding: "0 6px" }}>예외</span>
                              </>
                            ) : null}
                            {' '}
                            {v.canBus ? (
                              <>
                                <button type="button" onClick={q.proof} style={{ marginLeft: "4px", minHeight: "28px", padding: "0 8px", background: "transparent", border: "1px solid #4A5062", borderRadius: "4px", color: "#B9B3A5", fontSize: "12px", cursor: "pointer" }}>보기</button>
                              </>
                            ) : null}
                            {q.isEtc ? (
                              <>
                                <span style={{ display: "block", fontSize: "12px", color: "#B9B3A5", maxWidth: "220px" }}>{"사유: "}{q.reason}</span>
                              </>
                            ) : null}
                          </td>
                          <td style={{ color: "#B9B3A5" }}>{q.when}</td>
                          <td style={{ color: "#8F8A7E", fontSize: "13px" }}>{q.at}</td>
                        </tr>
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
              {' '}
              {v.queueEmpty ? (
                <>
                  <p style={{ margin: "0", padding: "32px 0", textAlign: "center", color: "#8F8A7E" }}>대기 중인 신청이 없어요.</p>
                </>
              ) : null}
              {' '}
              {v.canBus ? (
                <>
                  <div style={mobile ? { position: "sticky", bottom: "0", zIndex: 20, margin: "16px -20px 0", padding: "10px 20px calc(10px + env(safe-area-inset-bottom))", background: "rgba(16,18,24,0.96)", borderTop: `1px solid ${v.selRing}`, display: "flex", flexDirection: "column", gap: "8px" } : { display: "flex", flexWrap: "wrap", gap: "12px 20px", alignItems: "center", justifyContent: "space-between", marginTop: "16px", padding: "14px 18px", borderRadius: "10px", background: "#1A1D26", border: `1px solid ${v.selRing}` }}>
                    <div style={{ fontSize: mobile ? "13px" : "14px", color: "#B9B3A5" }}>
                      {"탑승객 "}
                      <strong style={{ fontSize: mobile ? "17px" : "20px", color: v.selColor }}>{v.selCount}</strong>
                      {" / "}{v.seats}{"명 "}
                      <span style={{ marginLeft: "8px" }}>{v.selHint}</span>
                    </div>
                    {' '}
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button type="button" onClick={v.clearSel} className="ob" style={{ minHeight: "44px", flex: "none" }}>{mobile ? "해제" : "선택 해제"}</button>
                      {' '}
                      <button type="button" onClick={v.openDepart} disabled={v.departOff} style={{ flex: mobile ? "1" : undefined, minHeight: "44px", padding: "0 22px", border: "0", borderRadius: "6px", fontWeight: "700", fontSize: "15px", cursor: v.departCursor, background: v.departBg, color: v.departFg }}>{"선택한 "}{v.selCount}명 태우고 출발</button>
                    </div>
                  </div>
                </>
              ) : null}
            </section>
            {' '}
            <section aria-labelledby="run-title">
              <div style={{ borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
                <h2 id="run-title" style={{ margin: "0", fontSize: mobile ? "20px" : "26px" }}>
                  {"운행 중 "}
                  <span style={{ fontSize: mobile ? "13px" : "16px", fontWeight: "500", color: "#8F8A7E" }}>{v.runCount}대 · 끝나면 기사가 정산</span>
                </h2>
              </div>
              {' '}
              {(v.runs as any[]).map((r: any, i_r: number) => (
                <Fragment key={i_r}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: mobile ? "10px 12px" : "16px 24px", padding: mobile ? "14px 0" : "18px 0", borderBottom: "1px solid #2A2E3A" }}>
                    <div style={{ flex: "none", width: mobile ? "76px" : "104px" }}>
                      <div style={{ fontSize: "13px", color: "#8F8A7E" }}>{r.day}{" 출발"}</div>
                      <div style={{ fontSize: mobile ? "18px" : "22px", fontWeight: "700" }}>{r.time}</div>
                    </div>
                    {' '}
                    <div style={{ flex: mobile ? "1 1 160px" : "1 1 260px", minWidth: "0" }}>
                      <div style={{ fontWeight: "700" }}>
                        {r.raid}{" "}
                        <span style={{ fontSize: "13px", fontWeight: "500", color: "#8F8A7E" }}>{"· 기사 "}{r.driver}</span>
                      </div>
                      {' '}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "6px" }}>
                        {(r.riders as any[]).map((p: any, i_p: number) => (
                          <Fragment key={i_p}>
                            <span style={{ fontSize: "13px", padding: "2px 10px", borderRadius: "999px", background: "#232734", color: "#D6D0C2" }}>{p}</span>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                    {' '}
                    <span style={{ flex: "none", fontSize: "12px", fontWeight: "700", padding: "3px 10px", borderRadius: "4px", color: "#F2B84B", border: "1px solid #F2B84B" }}>운행 중</span>
                    {' '}
                    {r.canSettle ? (
                      <>
                        <button type="button" onClick={r.cancel} style={{ flex: mobile ? "1" : "none", minHeight: "44px", padding: "0 16px", background: "transparent", border: "1px solid #6A2E28", borderRadius: "6px", color: "#E2604E", fontWeight: "700", fontSize: "14px", cursor: "pointer" }}>출발 취소</button>
                      </>
                    ) : null}
                    {' '}
                    {r.canSettle ? (
                      <>
                        <button type="button" onClick={r.settle} style={{ flex: mobile ? "1" : "none", minHeight: "44px", padding: "0 20px", border: "0", borderRadius: "6px", background: "#F2B84B", color: "#101218", fontWeight: "700", fontSize: "14px", cursor: "pointer" }}>정산하기</button>
                      </>
                    ) : null}
                    {' '}
                    {r.cantSettle ? (
                      <>
                        <span style={{ flex: "none", fontSize: "13px", color: "#8F8A7E" }}>정산 대기</span>
                      </>
                    ) : null}
                  </div>
                </Fragment>
              ))}
              {' '}
              {v.runEmpty ? (
                <>
                  <p style={{ margin: "0", padding: "24px 0", color: "#8F8A7E" }}>운행 중인 버스가 없어요.</p>
                </>
              ) : null}
            </section>
            {' '}
            <section aria-labelledby="done-title">
              <div style={{ borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}><h2 id="done-title" style={{ margin: "0", fontSize: mobile ? "18px" : "22px" }}>최근 정산</h2></div>
              {' '}
              {(v.done as any[]).map((d: any, i_d: number) => (
                <Fragment key={i_d}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 20px", alignItems: "baseline", padding: "14px 0", borderBottom: "1px solid #2A2E3A", fontSize: "14px" }}>
                    <span style={{ flex: "none", width: mobile ? "100%" : "104px", fontSize: mobile ? "12px" : undefined, color: "#8F8A7E" }}>{d.day}{" "}{d.time}</span>
                    {' '}
                    <span style={{ flex: "1 1 240px", minWidth: "0" }}>
                      <strong>{d.raid}</strong>
                      {' '}
                      <span style={{ color: "#8F8A7E" }}>{"· 기사 "}{d.driver}</span>
                    </span>
                    {' '}
                    <span style={{ flex: "none", color: "#B9B3A5" }}>
                      {"탑승 "}
                      <strong style={{ color: "#E2604E" }}>{d.rode}명 −10P</strong>
                      {" · 기사 "}
                      <strong style={{ color: "#4FC1A6" }}>{d.drv}명 +1P</strong>
                      {d.noShow}
                    </span>
                  </div>
                </Fragment>
              ))}
            </section>
          </div>
          {' '}
          <aside style={{ flex: "1 1 320px", minWidth: "0", display: mobile ? "contents" : "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: mobile ? "12px 14px" : "24px", order: mobile ? -2 : undefined, flex: mobile ? "1 1 100%" : undefined, boxSizing: "border-box", display: mobile ? "grid" : "block", gridTemplateColumns: mobile ? "1fr auto" : undefined, alignItems: "center", columnGap: "12px" }}>
              <div style={{ fontSize: mobile ? "13px" : "14px", color: "#8F8A7E" }}>{v.myName} 님의 포인트</div>
              {' '}
              <div style={{ fontSize: mobile ? "24px" : "48px", fontWeight: "900", color: "#F2B84B", lineHeight: "1.2", gridRow: mobile ? "1 / span 2" : undefined, gridColumn: mobile ? "2" : undefined }}>{v.myPoints}P</div>
              {' '}
              <div style={{ fontSize: mobile ? "12px" : "14px", color: "#B9B3A5" }}>탑승은 1회 10P · 정산할 때 차감돼요.</div>
            </div>
            {' '}
            {v.loggedIn ? (
              <>
                <div style={{ background: "#1A1D26", border: `1px solid ${v.myRing}`, borderRadius: "8px", padding: mobile ? "14px" : "24px", display: "flex", flexDirection: "column", gap: mobile ? "8px" : "10px", order: mobile ? -1 : undefined, flex: mobile ? "1 1 100%" : undefined, boxSizing: "border-box" }}>
                  <h3 style={{ margin: "0", fontSize: "16px" }}>내 탑승 신청</h3>
                  {' '}
                  {v.myWaiting ? (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#4FC1A6" }}></span>
                        <strong>대기 중</strong>
                        {' '}
                        <span style={{ color: "#8F8A7E", fontSize: "14px" }}>{v.myApp.raid}{" · "}{v.myApp.when}</span>
                      </div>
                      {' '}
                      <p style={{ margin: "0", fontSize: "14px", color: "#B9B3A5" }}>{"같은 레이드 신청 중 "}{v.myOrder}번째예요. 기사가 뽑으면 운행 중으로 바뀝니다.</p>
                      {' '}
                      <button type="button" onClick={v.cancelMine} className="ob" style={{ alignSelf: "flex-start" }}>신청 취소</button>
                    </>
                  ) : null}
                  {' '}
                  {v.myRiding ? (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#F2B84B" }}></span>
                        <strong>탑승 중</strong>
                        {' '}
                        <span style={{ color: "#8F8A7E", fontSize: "14px" }}>{v.myRun}</span>
                      </div>
                      {' '}
                      <p style={{ margin: "0", fontSize: "14px", color: "#B9B3A5" }}>운행이 끝나면 기사가 정산하고 10P가 차감됩니다.</p>
                    </>
                  ) : null}
                  {' '}
                  {v.myNone ? (
                    <>
                      <p style={{ margin: "0", fontSize: "14px", color: "#B9B3A5" }}>신청한 버스가 없어요.</p>
                      {' '}
                      <button type="button" onClick={v.openApply} disabled={v.applyOff} style={{ alignSelf: mobile ? "stretch" : "flex-start", minHeight: "44px", padding: "0 18px", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer", background: v.applyBg, color: v.applyFg }}>탑승 신청</button>
                    </>
                  ) : null}
                </div>
              </>
            ) : null}
            {' '}
            <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: mobile ? "14px" : "24px", flex: mobile ? "1 1 100%" : undefined, boxSizing: "border-box", marginTop: mobile ? "20px" : undefined }}>
              <h3 style={{ margin: "0 0 8px", fontSize: "16px" }}>포인트 내역</h3>
              {' '}
              {(v.log as any[]).map((l: any, i_l: number) => (
                <Fragment key={i_l}>
                  <div style={{ display: "flex", gap: "12px", alignItems: "baseline", padding: "12px 0", borderTop: "1px solid #2A2E3A", fontSize: "14px" }}>
                    <span style={{ flex: "none", width: "44px", color: "#8F8A7E" }}>{l.date}</span>
                    {' '}
                    <span style={{ flex: "1", minWidth: "0" }}>{l.text}</span>
                    {' '}
                    <span style={{ flex: "none", fontWeight: "700", color: l.color }}>{l.delta}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </aside>
        </div>
        {' '}
        {v.mApply ? (
          <>
            <div className="ov">
              <div role="dialog" aria-modal="true" aria-labelledby="ap-title" className="dlg">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 id="ap-title" style={{ margin: "0", fontSize: "24px" }}>탑승 신청</h2>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#8F8A7E" }}>
                      {"남은 레이드 횟수가 "}
                      <strong style={{ color: "#EDE6D6" }}>7회 이상</strong>
                      이어야 탈 수 있어요. 신청 목록에 올라가고, 기사가 뽑으면 출발해요.
                    </p>
                  </div>
                  {' '}
                  <button type="button" onClick={v.closeModal} aria-label="닫기" className="x">
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4 L16 16 M16 4 L4 16"></path></svg>
                  </button>
                </div>
                {' '}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    레이드
                    <select className="fi" onChange={v.setRaid} value={(v.raidOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                      {(v.raidOpts as any[]).map((o: any, i_o: number) => (
                        <Fragment key={i_o}>
                          <option value={o.value}>{o.value}</option>
                        </Fragment>
                      ))}
                    </select>
                    {v.raidCustom ? <input className="fi" type="text" value={v.raidText} onChange={v.setRaidText} maxLength={100} placeholder="레이드 이름" aria-label="레이드 이름 직접 입력" /> : null}
                  </label>
                  {' '}
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    남은 횟수
                    <select className="fi" onChange={v.setLeft} value={(v.leftOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                      {(v.leftOpts as any[]).map((o: any, i_o: number) => (
                        <Fragment key={i_o}>
                          <option value={o.value}>{o.value}</option>
                        </Fragment>
                      ))}
                    </select>
                  </label>
                  {' '}
                  {v.leftEtc ? (
                    <>
                      <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "6px", padding: "12px 14px", borderRadius: "8px", background: "#2A2620", border: "1px solid #5A4A2A" }}>
                        <label htmlFor="etc-reason" style={{ fontSize: "14px", color: "#EDE6D6" }}>
                          {"예외 사유 "}
                          <span style={{ color: "#E2604E" }}>*</span>
                        </label>
                        <input id="etc-reason" className="fi" type="text" value={v.applyReason} onChange={v.setReason} maxLength={200} placeholder="예: 남은 횟수 5회 · 운영진과 이야기됨" />
                        <span style={{ fontSize: "12px", color: "#B9B3A5" }}>기타 신청은 목록에 ‘예외’로 표시되고, 기사가 사유를 보고 태울지 정해요.</span>
                      </div>
                    </>
                  ) : null}
                  {' '}
                  <label style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    {"가능한 시간 "}
                    <span style={{ fontSize: "12px", color: "#8F8A7E" }}>· 선택</span>
                    <input className="fi" type="text" value={v.applyWhen} onChange={v.setWhen} maxLength={60} placeholder="예: 오늘 21시 이후, 언제든" />
                  </label>
                </div>
                {' '}
                <label onDragOver={v.dragOver} onDragLeave={v.dragLeave} onDrop={v.drop} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "180px", boxSizing: "border-box", padding: "20px", border: `2px dashed ${v.dzBorder}`, borderRadius: "10px", background: v.dzBg, cursor: "pointer", textAlign: "center" }}>
                  <input type="file" accept="image/*" onChange={v.pickFile} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} />
                  {' '}
                  {v.noFile ? (
                    <>
                      <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#F2B84B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 16 V4"></path>
                        <path d="M7 9 L12 4 L17 9"></path>
                        <path d="M4 16 V19 A1 1 0 0 0 5 20 H19 A1 1 0 0 0 20 19 V16"></path>
                      </svg>
                      {' '}
                      <strong>남은 레이드 횟수 인증</strong>
                      {' '}
                      <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                        {"끌어다 놓기 · 눌러서 고르기 · "}
                        <kbd>Ctrl</kbd>
                        +
                        <kbd>V</kbd>
                        {" 붙여넣기"}
                      </span>
                      {' '}
                      <span style={{ fontSize: "12px", color: "#8F8A7E" }}>입장 횟수가 보이는 화면 · 기사와 운영진만 볼 수 있어요</span>
                    </>
                  ) : null}
                  {' '}
                  {v.hasFile ? (
                    <>
                      <img src={v.fileUrl} alt="첨부한 이미지 미리보기" style={{ maxWidth: "100%", maxHeight: "180px", borderRadius: "6px" }} />
                      {' '}
                      <span style={{ fontSize: "13px", color: "#B9B3A5" }}>{v.fileName}{" · 바꾸려면 다시 올리세요"}</span>
                    </>
                  ) : null}
                </label>
                {' '}
                <button type="button" onClick={v.clip} className="ob" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="6" y="4" width="12" height="17" rx="2"></rect>
                    <path d="M9 4 V3 H15 V4"></path>
                    <path d="M9 11 H15 M9 15 H13"></path>
                  </svg>
                  클립보드에서 붙여넣기
                </button>
                {' '}
                {v.clipMsgOn ? (
                  <>
                    <p role="status" style={{ margin: "0", fontSize: "13px", color: "#F2B84B" }}>{v.clipMsg}</p>
                  </>
                ) : null}
                {' '}
                <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>
                  신청만으로는 포인트가 빠지지 않아요. 기사가 태워서 운행을 마치고 정산할 때 10P가 차감됩니다. 대기 중에는 언제든 취소할 수 있어요.
                </p>
                {' '}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                  <button type="button" onClick={v.closeModal} className="ob">취소</button>
                  {' '}
                  <button type="button" onClick={v.submitApply} disabled={v.applyBlocked} style={{ minHeight: "44px", padding: "0 22px", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer", background: v.applyBtnBg, color: v.applyBtnFg }}>신청 목록에 올리기</button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {' '}
        {v.mDepart ? (
          <>
            <div className="ov">
              <div role="dialog" aria-modal="true" aria-labelledby="dp-title" className="dlg">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 id="dp-title" style={{ margin: "0", fontSize: "24px" }}>출발</h2>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#8F8A7E" }}>{v.dep.raid}{" · 탑승 "}{v.dep.count}명</p>
                  </div>
                  {' '}
                  <button type="button" onClick={v.closeModal} aria-label="닫기" className="x">
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4 L16 16 M16 4 L4 16"></path></svg>
                  </button>
                </div>
                {' '}
                <div>
                  <div style={{ fontSize: "14px", color: "#B9B3A5", marginBottom: "8px" }}>태울 문파원</div>
                  {' '}
                  <ul style={{ listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
                    {(v.dep.riders as any[]).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <li style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 8px 8px 12px", borderRadius: "8px", background: "#101218", border: "1px solid #2A2E3A" }}>
                          <span style={{ flex: "1", minWidth: "0" }}>
                            <strong>{p.name}</strong>
                            <span style={{ display: "block", fontSize: "12px", color: "#8F8A7E" }}>{"남은 "}{p.leftText}{" · "}{p.when}</span>
                          </span>
                          {' '}
                          <button type="button" onClick={p.drop} aria-label={`${p.name} 빼기`} style={{ width: "32px", height: "32px", border: "0", borderRadius: "6px", background: "#232734", color: "#B9B3A5", cursor: "pointer" }}>×</button>
                        </li>
                      </Fragment>
                    ))}
                  </ul>
                </div>
                {' '}
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 16px", padding: "14px 16px", borderRadius: "8px", background: "#101218" }}>
                  <span style={{ fontSize: "14px", color: "#B9B3A5" }}>{"파티 "}{v.party}명</span>
                  {' '}
                  <ol aria-label={v.dep.partyLabel} style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", gap: "6px" }}>
                    {(v.dep.party as any[]).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <li title={p.title} style={{ width: "64px", height: "40px", boxSizing: "border-box", borderRadius: "6px", border: `1px ${p.bs} ${p.border}`, background: p.bg, color: p.fg, fontSize: "12px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>{p.label}</li>
                      </Fragment>
                    ))}
                  </ol>
                  {' '}
                  <span style={{ fontSize: "13px", color: "#8F8A7E" }}>{"탑승 "}{v.dep.count}{" + 기사 "}{v.dep.drvCount}</span>
                </div>
                {' '}
                <fieldset style={{ margin: "0", padding: "0", border: "0", minWidth: "0" }}>
                  <legend style={{ padding: "0", marginBottom: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    {"기사 "}
                    <span style={{ fontSize: "12px", color: "#8F8A7E" }}>{"남은 "}{v.dep.slots}자리 · 정산 때 각 +1P</span>
                  </legend>
                  {' '}
                  <div style={{ display: "grid", gridTemplateColumns: `repeat(${v.dep.slots}, minmax(0, 1fr))`, gap: "8px" }}>
                    {(v.driverSlots as any[]).map((s: any, i_s: number) => (
                      <Fragment key={i_s}>
                        <select onChange={s.set} aria-label={s.label} className="fi" style={{ padding: "0 10px" }} value={(s.opts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                          {(s.opts as any[]).map((o: any, i_o: number) => (
                            <Fragment key={i_o}>
                              <option value={o.value} disabled={o.disabled}>{o.label}</option>
                            </Fragment>
                          ))}
                        </select>
                      </Fragment>
                    ))}
                  </div>
                </fieldset>
                {' '}
                <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                  {"메모 "}
                  <span style={{ fontSize: "12px", color: "#8F8A7E" }}>· 탑승객에게 보여요</span>
                  <input className="fi" type="text" value={v.memo} onChange={v.setMemo} maxLength={500} placeholder="예: 21:40 [채널] 집합" />
                </label>
                {' '}
                <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>
                  탑승객을 빼면 기사 자리가 늘어나요. 출발하면 뽑힌 신청은 목록에서 빠지고 운행 중으로 옮겨집니다. 뽑히지 않은 신청은 그대로 남아요.
                </p>
                {' '}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                  <button type="button" onClick={v.closeModal} className="ob">취소</button>
                  {' '}
                  <button type="button" onClick={v.submitDepart} disabled={v.busy} style={{ minHeight: "44px", padding: "0 24px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>{v.dep.count}명 태우고 출발</button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {' '}
        {v.mSettle ? (
          <>
            <div className="ov">
              <div role="dialog" aria-modal="true" aria-labelledby="st-title" className="dlg">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 id="st-title" style={{ margin: "0", fontSize: "24px" }}>정산</h2>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#8F8A7E" }}>{v.st.day}{" "}{v.st.time}{" · "}{v.st.raid}{" · 기사 "}{v.st.driver}</p>
                  </div>
                  {' '}
                  <button type="button" onClick={v.closeModal} aria-label="닫기" className="x">
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4 L16 16 M16 4 L4 16"></path></svg>
                  </button>
                </div>
                {' '}
                <div>
                  <div style={{ fontSize: "14px", color: "#B9B3A5", marginBottom: "8px" }}>
                    {"실제로 탄 사람 "}
                    <span style={{ color: "#8F8A7E" }}>· 안 탄 사람은 눌러서 빼세요</span>
                  </div>
                  {' '}
                  <ul style={{ listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
                    {(v.st.riders as any[]).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <li>
                          <button type="button" role="switch" aria-checked={p.on} onClick={p.toggle} style={{ width: "100%", minHeight: "48px", display: "flex", alignItems: "center", gap: "10px", padding: "8px 12px", borderRadius: "8px", border: `1px solid ${p.border}`, background: p.bg, color: p.fg, textAlign: "left", cursor: "pointer" }}>
                            <span style={{ flex: "1", minWidth: "0", fontWeight: "700" }}>{p.name}</span>
                            <span style={{ fontSize: "13px", fontWeight: "700", color: p.stateColor }}>{p.state}</span>
                          </button>
                        </li>
                      </Fragment>
                    ))}
                  </ul>
                </div>
                {' '}
                <label onDragOver={v.dragOver} onDragLeave={v.dragLeave} onDrop={v.drop} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "160px", boxSizing: "border-box", padding: "20px", border: `2px dashed ${v.dzBorder}`, borderRadius: "10px", background: v.dzBg, cursor: "pointer", textAlign: "center" }}>
                  <input type="file" accept="image/*" onChange={v.pickFile} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} />
                  {' '}
                  {v.noFile ? (
                    <>
                      <strong>보상 화면 올리기</strong>
                      {' '}
                      <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                        {"끌어다 놓기 · 눌러서 고르기 · "}
                        <kbd>Ctrl</kbd>
                        +
                        <kbd>V</kbd>
                        {" 붙여넣기"}
                      </span>
                    </>
                  ) : null}
                  {' '}
                  {v.hasFile ? (
                    <>
                      <img src={v.fileUrl} alt="보상 화면 미리보기" style={{ maxWidth: "100%", maxHeight: "160px", borderRadius: "6px" }} />
                      {' '}
                      <span style={{ fontSize: "13px", color: "#B9B3A5" }}>{v.fileName}</span>
                    </>
                  ) : null}
                </label>
                {' '}
                <button type="button" onClick={v.clip} className="ob" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="6" y="4" width="12" height="17" rx="2"></rect>
                    <path d="M9 4 V3 H15 V4"></path>
                    <path d="M9 11 H15 M9 15 H13"></path>
                  </svg>
                  클립보드에서 붙여넣기
                </button>
                {' '}
                {v.clipMsgOn ? (
                  <>
                    <p role="status" style={{ margin: "0", fontSize: "13px", color: "#F2B84B" }}>{v.clipMsg}</p>
                  </>
                ) : null}
                {' '}
                <dl style={{ margin: "0", padding: "14px 16px", borderRadius: "8px", background: "#101218", display: "grid", gridTemplateColumns: "1fr auto", gap: "6px 16px", fontSize: "14px" }}>
                  <dt style={{ color: "#B9B3A5" }}>{"탑승 "}{v.st.rode}명</dt>
                  <dd style={{ margin: "0", textAlign: "right", fontWeight: "700", color: "#E2604E" }}>각 −10P</dd>
                  {' '}
                  <dt style={{ color: "#B9B3A5" }}>{"기사 "}{v.st.drv}명</dt>
                  <dd style={{ margin: "0", textAlign: "right", fontWeight: "700", color: "#4FC1A6" }}>각 +1P</dd>
                  {' '}
                  {v.st.hasNoShow ? (
                    <>
                      <dt style={{ color: "#B9B3A5" }}>{"안 탄 "}{v.st.noShow}명</dt>
                      <dd style={{ margin: "0", textAlign: "right", color: "#8F8A7E" }}>차감 없음 · 신청 목록으로 되돌림</dd>
                    </>
                  ) : null}
                </dl>
                {' '}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                  <button type="button" onClick={v.closeModal} className="ob">취소</button>
                  {' '}
                  <button type="button" onClick={v.submitSettle} disabled={v.noFile} style={{ minHeight: "44px", padding: "0 22px", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer", background: v.submitBg, color: v.submitFg }}>정산 완료</button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {' '}
        {v.mCancel ? (
          <>
            <div className="ov">
              <div role="alertdialog" aria-modal="true" aria-labelledby="cc-title" aria-describedby="cc-desc" className="dlg" style={{ maxWidth: "480px", borderColor: "#6A2E28" }}>
                <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                  <span aria-hidden="true" style={{ flex: "none", width: "44px", height: "44px", borderRadius: "50%", background: "#3A1F1C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E2604E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3 L22 20 H2 Z"></path>
                      <path d="M12 10 V14 M12 17 V17.5"></path>
                    </svg>
                  </span>
                  {' '}
                  <div>
                    <h2 id="cc-title" style={{ margin: "0", fontSize: "22px", lineHeight: "1.35" }}>출발을 취소할까요?</h2>
                    {' '}
                    <p id="cc-desc" style={{ margin: "4px 0 0", fontSize: "14px", color: "#B9B3A5" }}>{v.cc.day}{" "}{v.cc.time}{" · "}{v.cc.raid}{" · 기사 "}{v.cc.driver}</p>
                  </div>
                </div>
                {' '}
                <div style={{ padding: "14px 16px", borderRadius: "8px", background: "#101218", fontSize: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ color: "#B9B3A5" }}>{"탑승객 "}{v.cc.count}명</div>
                  {' '}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                    {(v.cc.riders as any[]).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <span style={{ fontSize: "13px", padding: "2px 10px", borderRadius: "999px", background: "#232734", color: "#D6D0C2" }}>{p}</span>
                      </Fragment>
                    ))}
                  </div>
                </div>
                {' '}
                <ul style={{ margin: "0", paddingLeft: "20px", fontSize: "14px", color: "#D6D0C2", display: "flex", flexDirection: "column", gap: "4px" }}>
                  <li>
                    {"탑승객은 원래 신청 그대로 "}
                    <strong>신청 목록으로 돌아가요.</strong>
                  </li>
                  <li>아직 정산 전이라 포인트는 아무도 차감되지 않았어요.</li>
                </ul>
                {' '}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                  <button type="button" onClick={v.closeModal} className="ob">돌아가기</button>
                  {' '}
                  <button type="button" onClick={v.submitCancel} disabled={v.busy} style={{ minHeight: "44px", padding: "0 20px", border: "0", borderRadius: "6px", fontWeight: "700", background: "#E2604E", color: "#101218", cursor: "pointer" }}>출발 취소</button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {' '}
        {v.mProof ? (
          <>
            <div className="ov">
              <div role="dialog" aria-modal="true" aria-labelledby="pf-title" className="dlg" style={{ maxWidth: "480px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 id="pf-title" style={{ margin: "0", fontSize: "20px" }}>{v.pf.name}{" · 남은 횟수 인증"}</h2>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#8F8A7E" }}>{v.pf.raid}{" · 남은 "}{v.pf.leftText}{" · "}{v.pf.at}{" 신청"}</p>
                  </div>
                  {' '}
                  <button type="button" onClick={v.closeModal} aria-label="닫기" className="x">
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4 L16 16 M16 4 L4 16"></path></svg>
                  </button>
                </div>
                {' '}
                {v.pf.proof ? <img src={v.pf.proof} alt={`${v.pf.name} 님의 남은 횟수 인증`} style={{ display: "block", width: "100%", height: "auto", borderRadius: "8px", background: "#2A2E3A" }} /> : <div style={{ aspectRatio: "4 / 3", borderRadius: "8px", background: "#2A2E3A", display: "flex", alignItems: "center", justifyContent: "center", color: "#8F8A7E", fontSize: "14px" }}>인증 이미지가 없어요</div>}
              </div>
            </div>
          </>
        ) : null}
      </main>
      {' '}
      <Footer />
    </div>
  );
}
