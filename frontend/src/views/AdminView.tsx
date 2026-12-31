// 디자인 시안(Admin.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useMobile } from '../lib/useMobile';
import { MMatch, MMenu, MSkill, MSync, MWeekly } from './AdminMobile';
import { PartBanner, PartTab } from './AdminParticipation';

export default function AdminView({ v }: { v: any }) {
  const mobile = useMobile();
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="관리" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div className="m-head" style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p className="eb" style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>ADMIN · 문주 · 부문주 · 관리자</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>문파 관리</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>전투력 동기화와 기록 매칭, 문파원 도술 현황, 가입 승인, 권한과 포인트 관리를 합니다.</p>
        </div>
      </section>
      {' '}
      <main className="m-main" style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        {v.denied ? (
          <>
            <div style={{ maxWidth: "520px", margin: "40px auto", textAlign: "center", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "12px", padding: "48px 32px" }}>
              <div style={{ fontFamily: 'var(--font)', fontSize: "24px", fontWeight: "700", marginBottom: "8px" }}>접근 권한이 없습니다</div>
              {' '}
              <p style={{ margin: "0", color: "#B9B3A5" }}>
                {"관리 페이지는 문주 · 부문주 · 관리자만 볼 수 있습니다. 현재 권한: "}
                <strong style={{ color: "#EDE6D6" }}>{v.role}</strong>
              </p>
            </div>
          </>
        ) : null}
        {' '}
        {v.isAdmin ? (
          <>
            {v.dbUsage ? <p style={{ margin: "0 0 12px", fontSize: "13px", textAlign: "right", color: v.dbUsage.color }}>{v.dbUsage.text}</p> : null}
            <PartBanner v={v} mobile={mobile} />
            {mobile ? <MMenu v={v} /> : (
            <div role="tablist" aria-label="관리 메뉴" style={{ display: "flex", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid #2A2E3A", marginBottom: "32px" }}>
              {(v.tabs as any[]).map((t: any, i_t: number) => (
                <Fragment key={i_t}>
                  <button type="button" role="tab" aria-selected={t.selected} onClick={t.pick} style={{ flex: "none", whiteSpace: "nowrap", minHeight: "52px", padding: "0 24px", marginBottom: "-1px", background: "transparent", border: "0", borderBottom: `3px solid ${t.line}`, color: t.fg, fontSize: "17px", fontWeight: t.weight, cursor: "pointer" }}>
                    {t.label}{" "}
                    <span style={{ fontSize: "13px", color: t.badgeColor }}>{t.badge}</span>
                  </button>
                </Fragment>
              ))}
            </div>
            )}
            {' '}
            {v.tabApply ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {v.appsEmpty ? <p style={{ margin: "0", padding: "40px 0", textAlign: "center", color: "#8F8A7E" }}>대기 중인 가입 신청이 없습니다.</p> : null}
                  {(v.apps as any[]).map((a: any, i_a: number) => (
                    <Fragment key={i_a}>
                      <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: mobile ? "14px" : "20px 24px", display: "flex", flexWrap: "wrap", gap: mobile ? "10px 16px" : "16px 32px", alignItems: "center" }}>
                        <div style={{ flex: "1 1 260px", minWidth: "0", display: "flex", alignItems: "center", gap: "14px" }}>
                          <span aria-hidden="true" style={{ flex: "none", width: "44px", height: "44px", borderRadius: "50%", background: "#5865F2", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="22" height="17" viewBox="0 0 127.14 96.36" aria-hidden="true" fill="currentColor" style={{ flex: "none" }}>
                              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"></path>
                            </svg>
                          </span>
                          {' '}
                          <div style={{ minWidth: "0" }}>
                            <div style={{ fontFamily: 'var(--font)', fontSize: mobile ? "17px" : "20px", fontWeight: "700" }}>{a.name}</div>
                            {' '}
                            <div style={{ fontSize: mobile ? "12px" : "14px", color: "#8F8A7E" }}>{"디스코드 "}{a.discord}{" · 신청 "}{a.date}</div>
                          </div>
                        </div>
                        {' '}
                        <div style={{ flex: "none", width: "140px" }}>
                          <div style={{ fontSize: "12px", color: "#8F8A7E" }}>전투력</div>
                          <div style={{ fontFamily: 'var(--font)', fontWeight: "700", fontSize: "18px" }}>{a.power}</div>
                        </div>
                        {' '}
                        <div style={{ flex: "1 1 260px", minWidth: "0", fontSize: "14px", color: "#B9B3A5" }}>
                          <div style={{ fontSize: "12px", color: "#8F8A7E" }}>접속 · 가입 동기</div>
                          {a.times}{" · "}{a.msg}
                        </div>
                        {' '}
                        <div style={{ flex: mobile ? "1 1 100%" : "none", display: "flex", gap: "8px", alignItems: "center" }}>
                          {a.pending ? (
                            <>
                              <button type="button" onClick={a.reject} style={{ flex: mobile ? "1" : undefined, minHeight: "44px", padding: "0 16px", background: "transparent", border: "1px solid #E2604E", borderRadius: "6px", color: "#E2604E", fontWeight: "700", cursor: "pointer" }}>거절</button>
                              {' '}
                              <button type="button" onClick={a.approve} style={{ flex: mobile ? "2" : undefined, minHeight: "44px", padding: "0 20px", background: "#F2B84B", border: "0", borderRadius: "6px", color: "#101218", fontWeight: "700", cursor: "pointer" }}>승인</button>
                            </>
                          ) : null}
                          {' '}
                          {a.decided ? (
                            <>
                              <span style={{ fontWeight: "700", color: a.color }}>{a.result}</span>
                              {' '}
                              {a.undo ? <button type="button" onClick={a.undo} style={{ minHeight: "44px", padding: "0 12px", background: "transparent", border: "0", color: "#8F8A7E", textDecoration: "underline", cursor: "pointer" }}>되돌리기</button> : null}
                            </>
                          ) : null}
                        </div>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </>
            ) : null}
            {' '}
            {v.tabSync && mobile ? <MSync v={v} /> : null}
            {v.tabSync && !mobile ? (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start" }}>
                  <div style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
                    <label onDragOver={v.dragOver} onDragLeave={v.dragLeave} onDrop={v.drop} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "200px", boxSizing: "border-box", padding: "20px", border: `2px dashed ${v.dzBorder}`, borderRadius: "10px", background: v.dzBg, cursor: "pointer", textAlign: "center" }}>
                      <input type="file" accept="image/*" multiple onChange={v.pickFiles} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} />
                      {' '}
                      <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#F2B84B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 16 V4"></path>
                        <path d="M7 9 L12 4 L17 9"></path>
                        <path d="M4 16 V19 A1 1 0 0 0 5 20 H19 A1 1 0 0 0 20 19 V16"></path>
                      </svg>
                      {' '}
                      <strong>문파원 목록 캡처 올리기</strong>
                      {' '}
                      <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                        {"여러 장을 한 번에 끌어다 놓거나 눌러서 고르세요 · "}
                        <kbd style={{ fontFamily: "inherit", padding: "1px 6px", border: "1px solid #4A5062", borderRadius: "4px", fontSize: "12px" }}>Ctrl</kbd>
                        +
                        <kbd style={{ fontFamily: "inherit", padding: "1px 6px", border: "1px solid #4A5062", borderRadius: "4px", fontSize: "12px" }}>V</kbd>
                        로 바로 붙여넣기
                      </span>
                      {' '}
                      <span style={{ fontSize: "12px", color: "#8F8A7E" }}>스크롤하며 찍은 겹치는 캡처도 괜찮습니다 · 중복은 자동으로 합칩니다</span>
                    </label>
                    {' '}
                    <button type="button" onClick={v.syncClip} style={{ minHeight: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", fontSize: "14px", color: "#EDE6D6", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="6" y="4" width="12" height="17" rx="2"></rect>
                        <path d="M9 4 V3 H15 V4"></path>
                        <path d="M9 11 H15 M9 15 H13"></path>
                      </svg>
                      클립보드에서 붙여넣기
                    </button>
                    {' '}
                    {v.syncClipMsgOn ? (
                      <>
                        <p role="status" style={{ margin: "0", fontSize: "13px", color: "#F2B84B" }}>{v.syncClipMsg}</p>
                      </>
                    ) : null}
                    {' '}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
                      {(v.shots as any[]).map((s: any, i_s: number) => (
                        <Fragment key={i_s}>
                          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                            {s.hasUrl ? (
                              <>
                                <img src={s.url} alt="" style={{ width: "100%", aspectRatio: "3 / 4", objectFit: "cover", borderRadius: "6px", background: "#2A2E3A" }} />
                              </>
                            ) : null}
                            {' '}
                            {s.noUrl ? (
                              <>
                                <div style={{ aspectRatio: "3 / 4", borderRadius: "6px", background: "#2A2E3A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: "#8F8A7E" }}>캡처</div>
                              </>
                            ) : null}
                            {' '}
                            <span style={{ fontSize: "12px", color: "#B9B3A5", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                    {' '}
                    <button type="button" onClick={v.extract} disabled={v.busy} style={{ minHeight: "48px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", fontSize: "16px", cursor: "pointer" }}>{v.extractLabel}</button>
                    {' '}
                    <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>{v.lastSync}</p>
                  </div>
                  {' '}
                  <section style={{ flex: "999 1 640px", minWidth: "0" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                      {(v.summary as any[]).map((c: any, i_c: number) => (
                        <Fragment key={i_c}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 12px", borderRadius: "16px", background: "#1A1D26", border: "1px solid #2A2E3A", fontSize: "13px" }}>
                            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: c.color }}></span>
                            {c.label}{" "}
                            <strong>{c.n}</strong>
                          </span>
                        </Fragment>
                      ))}
                    </div>
                    {' '}
                    <div style={{ overflowX: "auto" }}>
                      <table className="at">
                        <thead>
                          <tr>
                            <th scope="col" style={{ width: "6%" }}>반영</th>
                            <th scope="col" style={{ width: "13%" }}>결과</th>
                            <th scope="col" style={{ width: "25%" }}>캡처 닉네임</th>
                            <th scope="col" style={{ width: "10%" }}>직위</th>
                            <th scope="col" style={{ width: "22%", textAlign: "right" }}>전투력 (이전 → 캡처)</th>
                            <th scope="col" style={{ width: "24%" }}>연결</th>
                          </tr>
                        </thead>
                        <tbody>
                          {v.hasDraft ? null : <tr><td colSpan={6} style={{ padding: "40px 0", textAlign: "center", color: "#8F8A7E" }}>캡처를 올리고 추출하면 결과가 여기에 나옵니다.</td></tr>}
                          {(v.syncRows as any[]).map((r: any, i_r: number) => (
                            <Fragment key={i_r}>
                              <tr>
                                <td>
                                  <input type="checkbox" checked={r.checked} onChange={r.toggle} aria-label="반영" style={{ width: "18px", height: "18px", accentColor: "#F2B84B" }} />
                                </td>
                                <td>
                                  <span style={{ fontSize: "12px", fontWeight: "700", padding: "2px 8px", borderRadius: "4px", color: r.color, border: `1px solid ${r.color}`, whiteSpace: "nowrap" }}>{r.status}</span>
                                </td>
                                <th scope="row" style={{ fontWeight: "700" }}>
                                  {r.name}
                                  <div style={{ fontSize: "12px", color: r.noteColor, fontWeight: "400" }}>{r.note}</div>
                                  {r.edit ? <button type="button" onClick={r.edit} style={{ marginTop: "4px", padding: "0", background: "transparent", border: "0", color: "#8F8A7E", fontSize: "12px", textDecoration: "underline", cursor: "pointer" }}>글자 · 전투력 고치기</button> : null}
                                </th>
                                <td style={{ fontSize: "14px", color: r.rankColor }}>{r.rank}</td>
                                <td style={{ textAlign: "right", fontSize: "14px" }}>
                                  <span style={{ color: "#8F8A7E" }}>{r.prev}</span>
                                  {" → "}
                                  <strong style={{ fontFamily: 'var(--font)', fontSize: "16px" }}>{r.power}</strong>
                                  {' '}
                                  <span style={{ fontSize: "12px", color: r.diffColor }}>{r.diff}</span>
                                </td>
                                <td>
                                  {r.hasLink ? (
                                    <>
                                      <label style={{ display: "flex", flexDirection: "column", gap: "2px", fontSize: "12px", color: "#8F8A7E" }}>
                                        같은 사람 연결
                                        <select onChange={r.link} style={{ height: "36px", padding: "0 8px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "13px" }} value={(r.options as any[]).find((o: any) => o.selected)?.value ?? ""}>
                                          {(r.options as any[]).map((o: any, i_o: number) => (
                                            <Fragment key={i_o}>
                                              <option value={o.value}>{o.label}</option>
                                            </Fragment>
                                          ))}
                                        </select>
                                      </label>
                                    </>
                                  ) : null}
                                </td>
                              </tr>
                            </Fragment>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {' '}
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #2A2E3A" }}>
                      <span style={{ fontSize: "13px", color: "#8F8A7E", maxWidth: "620px" }}>
                        {"같은 사람으로 연결하면 명부의 닉네임이 캡처의 새 닉네임으로 바뀌고 전투력 기록이 이어집니다. 연결하지 않은 신규 닉네임은 "}
                        <strong style={{ color: "#8FA8FF" }}>미연결 기록</strong>
                        으로 저장되어, 회원 가입이나 기록 매칭 탭에서 나중에 연결할 수 있습니다. 직위는 게임의 문주 · 부문주 · 문파원만 맞추며 기사 권한은 바뀌지 않습니다.
                      </span>
                      {' '}
                      {v.hasDraft ? <button type="button" onClick={v.discardSync} disabled={v.busy} style={{ minHeight: "48px", padding: "0 20px", background: "transparent", color: "#EDE6D6", border: "1px solid #4A5062", borderRadius: "6px", cursor: "pointer" }}>추출 결과 버리기</button> : null}
                      <button type="button" onClick={v.confirmSync} disabled={v.busy || !v.hasDraft} style={{ minHeight: "48px", padding: "0 28px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>{"선택한 "}{v.checkedCount}건 반영</button>
                    </div>
                  </section>
                </div>
              </>
            ) : null}
            {' '}
            {v.tabMatch && mobile ? <MMatch v={v} /> : null}
            {v.tabMatch && !mobile ? (
              <>
                <p style={{ margin: "0 0 24px", color: "#B9B3A5", maxWidth: "760px" }}>
                  동기화로 쌓인 게임 캐릭터 기록 중 회원 계정과 아직 연결되지 않은 기록입니다. 회원 가입 때 적은 닉네임이 기록과 똑같으면 자동으로 연결되고, 그렇지 않으면 여기서 직접 연결하거나 다른 기록과 합칩니다.
                </p>
                {' '}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start" }}>
                  <section style={{ flex: "999 1 560px", minWidth: "0" }}>
                    <h2 style={{ margin: "0 0 8px", fontFamily: 'var(--font)', fontSize: "22px", borderBottom: "2px solid #EDE6D6", paddingBottom: "10px" }}>
                      {"미연결 게임 기록 "}
                      <span style={{ fontSize: "14px", color: "#8F8A7E", fontWeight: "500" }}>{v.unlinkedCount}건</span>
                    </h2>
                    {v.unlinkedEmpty ? <p style={{ margin: "0", padding: "32px 0", textAlign: "center", color: "#8F8A7E" }}>연결할 기록이 없습니다.</p> : null}
                    {(v.unlinked as any[]).map((u: any, i_u: number) => (
                      <Fragment key={i_u}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", padding: "16px 0", borderBottom: "1px solid #2A2E3A" }}>
                          <div style={{ flex: "1 1 200px", minWidth: "0" }}>
                            <div style={{ fontWeight: "700", fontSize: "17px" }}>
                              {u.name}{" "}
                              <span style={{ fontSize: "12px", color: "#B9B3A5", fontWeight: "400" }}>{u.rank}</span>
                            </div>
                            <div style={{ fontSize: "13px", color: "#8F8A7E" }}>{"전투력 "}{u.power}{" · 첫 기록 "}{u.first}{" · 기록 "}{u.count}회</div>
                          </div>
                          {' '}
                          {u.open ? (
                            <>
                              <label style={{ flex: "0 1 240px", display: "flex", flexDirection: "column", gap: "2px", fontSize: "12px", color: "#8F8A7E" }}>
                                회원 계정 연결
                                <select onChange={u.pick} style={{ height: "40px", padding: "0 8px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(v.accountOpts as any[]).find((a: any) => a.selected)?.value ?? ""}>
                                  <option value="">계정 선택</option>
                                  {(v.accountOpts as any[]).map((a: any, i_a: number) => (
                                    <Fragment key={i_a}>
                                      <option value={a.id}>{a.label}</option>
                                    </Fragment>
                                  ))}
                                </select>
                              </label>
                              {' '}
                              <label style={{ flex: "0 1 200px", display: "flex", flexDirection: "column", gap: "2px", fontSize: "12px", color: "#8F8A7E" }}>
                                기존 기록과 합치기
                                <select onChange={u.merge} value="" style={{ height: "40px", padding: "0 8px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }}>
                                  <option value="">합칠 기록 선택</option>
                                  {(u.mergeOpts as any[]).map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                              </label>
                            </>
                          ) : null}
                          {' '}
                          {u.done ? (
                            <>
                              <span style={{ fontSize: "14px", fontWeight: "700", color: "#4FC1A6" }}>{u.doneText}</span>
                              <button type="button" onClick={u.undo} style={{ minHeight: "40px", padding: "0 10px", background: "transparent", border: "0", color: "#8F8A7E", textDecoration: "underline", cursor: "pointer" }}>되돌리기</button>
                            </>
                          ) : null}
                        </div>
                      </Fragment>
                    ))}
                  </section>
                  {' '}
                  <aside style={{ flex: "1 1 320px", minWidth: "0", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px" }}>
                    <h3 style={{ margin: "0 0 4px", fontSize: "16px" }}>캐릭터가 연결되지 않은 회원</h3>
                    {' '}
                    <p style={{ margin: "0 0 8px", fontSize: "13px", color: "#8F8A7E" }}>가입 때 적은 닉네임과 같은 기록이 없었던 계정입니다.</p>
                    {' '}
                    {(v.accounts as any[]).map((a: any, i_a: number) => (
                      <Fragment key={i_a}>
                        <div style={{ padding: "12px 0", borderTop: "1px solid #2A2E3A", fontSize: "14px" }}>
                          <div>
                            <strong>{a.label}</strong>
                            {' '}
                            <span style={{ color: "#8F8A7E" }}>{"가입 "}{a.date}</span>
                          </div>
                          <div style={{ color: a.hintColor }}>{a.hint}</div>
                        </div>
                      </Fragment>
                    ))}
                  </aside>
                </div>
              </>
            ) : null}
            {' '}
            {v.tabSkill && mobile ? <MSkill v={v} /> : null}
            {v.tabSkill && !mobile ? (
              <>
                <div role="tablist" aria-label="도술 현황 보기" style={{ display: "inline-flex", gap: "4px", padding: "4px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", marginBottom: "20px" }}>
                  {(v.skillViews as any[]).map((v: any, i_v: number) => (
                    <Fragment key={i_v}>
                      <button type="button" role="tab" aria-selected={v.on} onClick={v.pick} style={{ minHeight: "40px", padding: "0 18px", border: "0", borderRadius: "6px", fontSize: "14px", cursor: "pointer", background: v.bg, color: v.fg, fontWeight: v.weight }}>{v.label}</button>
                    </Fragment>
                  ))}
                </div>
                {' '}
                {v.viewLevel ? (
                  <>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 24px", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "16px" }}>
                      <p style={{ margin: "0", color: "#B9B3A5", maxWidth: "620px" }}>{v.unified ? '문파원별 도술 강화 레벨(0~100)입니다. 2027.01.06부터 12계열 강화가 하나로 합쳐졌어요.' : '문파원별 12계열 레벨(0~100)입니다. 궁극기는 돌파가 없어 도술 현황에서 뺐습니다.'}</p>
                      {' '}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-end" }}>
                        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", color: "#8F8A7E" }}>
                          {"정렬 "}
                          <select onChange={v.sortLevel} style={{ width: "190px", height: "40px", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(v.levelSortOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                            {(v.levelSortOpts as any[]).map((o: any, i_o: number) => (
                              <Fragment key={i_o}>
                                <option value={o.value}>{o.label}</option>
                              </Fragment>
                            ))}
                          </select>
                        </label>
                        {' '}
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px", fontSize: "13px", color: "#B9B3A5", minHeight: "40px" }}>
                          <span>{v.unified ? '강화 레벨' : '계열 레벨'}</span>
                          {' '}
                          {(v.legend as any[]).map((l: any, i_l: number) => (
                            <Fragment key={i_l}>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                <span style={{ width: "18px", height: "12px", borderRadius: "3px", background: l.bg, border: "1px solid #2A2E3A" }}></span>
                                {l.label}
                              </span>
                            </Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                    {' '}
                    {v.unified ? (
                    <div style={{ overflowX: "auto" }}>
                      <table className="st">
                        <thead>
                          <tr>
                            <th scope="col">문파원</th>
                            <th scope="col" style={{ width: "160px", textAlign: "center" }}>도술 강화 레벨</th>
                            <th scope="col" style={{ width: "120px", textAlign: "center" }}>보유 도술</th>
                            <th scope="col" style={{ width: "100px", textAlign: "right" }}>입력일</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(v.levelRows as any[]).map((m: any, i_m: number) => (
                            <tr key={i_m}>
                              <th scope="row" style={{ fontWeight: "700" }}>
                                <Link to={m.href}>{m.name}</Link>
                                <div style={{ fontSize: "12px", color: "#8F8A7E", fontWeight: "400" }}>{m.power}</div>
                              </th>
                              <td style={{ textAlign: "center" }}>
                                <span title={m.uni.tip} style={{ display: "inline-block", minWidth: "64px", padding: "4px 0", borderRadius: "4px", fontWeight: "700", fontSize: "14px", background: m.uni.bg, color: m.uni.fg }}>{m.uni.text}</span>
                              </td>
                              <td style={{ textAlign: "center", color: "#B9B3A5" }}>{m.uni.owned}</td>
                              <td style={{ textAlign: "right", fontSize: "13px", color: m.dateColor }}>{m.date}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <th scope="row" style={{ fontSize: "13px", color: "#B9B3A5", fontWeight: "500" }}>평균 Lv · Lv 40 이상</th>
                            <td style={{ textAlign: "center", fontWeight: "700" }}>{v.uniAvg}{" · "}{v.uniHigh}</td>
                            <td></td>
                            <td style={{ textAlign: "right", fontSize: "13px", color: "#8F8A7E" }}>{"미입력 "}{v.noInput}명</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    ) : (
                    <div style={{ overflowX: "auto" }}>
                      <table className="st">
                        <thead>
                          <tr>
                            <th scope="col" rowSpan={2} style={{ width: "12%", verticalAlign: "bottom" }}>문파원</th>
                            {(v.groupCols as any[]).map((g: any, i_g: number) => (
                              <Fragment key={i_g}>
                                <th scope="colgroup" colSpan={g.span} style={{ textAlign: "center", fontSize: "12px", color: "#B9B3A5", fontWeight: "700", letterSpacing: "0.1em", borderBottom: "1px solid #2A2E3A", padding: "6px 4px", borderLeft: "1px solid #2A2E3A" }}>{g.label}</th>
                              </Fragment>
                            ))}
                            <th scope="col" rowSpan={2} style={{ width: "8%", textAlign: "right", verticalAlign: "bottom" }}>입력일</th>
                          </tr>
                          <tr>
                            {(v.styleCols as any[]).map((h: any, i_h: number) => (
                              <Fragment key={i_h}>
                                <th scope="col" style={{ width: "6.6%", textAlign: "center", color: h.fg, fontWeight: h.weight, borderLeft: h.sep }}>
                                  <span style={{ position: "relative", display: "inline-flex", width: "30px", height: "30px", alignItems: "center", justifyContent: "center" }}>
                                    <span aria-hidden="true" style={{ position: "absolute", width: "20px", height: "20px", transform: "rotate(45deg)", borderRadius: "3px", background: "#2B2617", border: "1px solid #C9973A" }}></span>
                                    <img src={h.glyph} alt="" width="16" height="16" style={{ position: "relative", width: "16px", height: "16px" }} />
                                  </span>
                                  <div>{h.name}</div>
                                </th>
                              </Fragment>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(v.levelRows as any[]).map((m: any, i_m: number) => (
                            <Fragment key={i_m}>
                              <tr>
                                <th scope="row" style={{ fontWeight: "700" }}>
                                  <Link to={m.href}>{m.name}</Link>
                                  <div style={{ fontSize: "12px", color: "#8F8A7E", fontWeight: "400" }}>{m.power}</div>
                                </th>
                                {(m.cells as any[]).map((c: any, i_c: number) => (
                                  <Fragment key={i_c}>
                                    <td style={{ textAlign: "center", background: c.colBg, borderLeft: c.sep }}>
                                      <span title={c.tip} style={{ display: "block", padding: "4px 0", borderRadius: "4px", fontWeight: "700", fontSize: "14px", background: c.bg, color: c.fg }}>{c.text}</span>
                                    </td>
                                  </Fragment>
                                ))}
                                <td style={{ textAlign: "right", fontSize: "13px", color: m.dateColor }}>{m.date}</td>
                              </tr>
                            </Fragment>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <th scope="row" style={{ fontSize: "13px", color: "#B9B3A5", fontWeight: "500" }}>평균 Lv</th>
                            {(v.styleAvg as any[]).map((t: any, i_t: number) => (
                              <Fragment key={i_t}>
                                <td style={{ textAlign: "center", fontWeight: "700" }}>{t}</td>
                              </Fragment>
                            ))}
                            <td style={{ textAlign: "right", fontSize: "13px", color: "#8F8A7E" }}>{"미입력 "}{v.noInput}명</td>
                          </tr>
                          <tr>
                            <th scope="row" style={{ fontSize: "13px", color: "#B9B3A5", fontWeight: "500", borderTop: "0" }}>Lv 40 이상</th>
                            {(v.styleHigh as any[]).map((t: any, i_t: number) => (
                              <Fragment key={i_t}>
                                <td style={{ textAlign: "center", fontWeight: "700", borderTop: "0" }}>{t}</td>
                              </Fragment>
                            ))}
                            <td style={{ borderTop: "0" }}></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    )}
                    {' '}
                    <p style={{ margin: "12px 0 0", fontSize: "13px", color: "#8F8A7E" }}>
                      평균은 레벨을 올린 문파원만 셉니다. 30일 넘게 갱신하지 않은 입력일은 붉게 표시합니다.
                    </p>
                  </>
                ) : null}
                {' '}
                {v.viewFilter ? (
                  <>
                    <section aria-labelledby="flt-title" style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "10px", padding: "20px 24px", marginBottom: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between" }}>
                        <h2 id="flt-title" style={{ margin: "0", fontSize: "18px" }}>조건</h2>
                        {' '}
                        <div role="radiogroup" aria-label="조건을 묶는 방식" style={{ display: "flex", gap: "4px", padding: "4px", background: "#101218", border: "1px solid #2A2E3A", borderRadius: "8px" }}>
                          {(v.fModes as any[]).map((o: any, i_o: number) => (
                            <Fragment key={i_o}>
                              <button type="button" role="radio" aria-checked={o.on} onClick={o.pick} style={{ minHeight: "34px", padding: "0 14px", border: "0", borderRadius: "6px", fontSize: "13px", cursor: "pointer", background: o.bg, color: o.fg, fontWeight: o.weight }}>{o.label}</button>
                            </Fragment>
                          ))}
                        </div>
                      </div>
                      {' '}
                      <ol style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
                        {(v.fConds as any[]).map((c: any, i_c: number) => (
                          <Fragment key={i_c}>
                            <li style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", padding: "10px 12px", borderRadius: "8px", background: "#101218", border: "1px solid #2A2E3A" }}>
                              <span style={{ flex: "none", minWidth: "52px", fontSize: "12px", fontWeight: "700", color: "#8F8A7E" }}>{c.join}</span>
                              {' '}
                              <select onChange={c.setKind} aria-label="조건 종류" style={{ height: "40px", boxSizing: "border-box", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(c.kindOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                                {(c.kindOpts as any[]).map((o: any, i_o: number) => (
                                  <Fragment key={i_o}>
                                    <option value={o.value}>{o.value}</option>
                                  </Fragment>
                                ))}
                              </select>
                              {' '}
                              {c.hasStyle ? (
                              <select onChange={c.setStyle} aria-label="도술 타입" style={{ height: "40px", boxSizing: "border-box", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(c.styleOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                                {(c.styleOpts as any[]).map((o: any, i_o: number) => (
                                  <Fragment key={i_o}>
                                    <option value={o.value}>{o.value}</option>
                                  </Fragment>
                                ))}
                              </select>
                              ) : null}
                              {' '}
                              {c.isSkill ? (
                                <>
                                  <select onChange={c.setSkill} aria-label="도술" style={{ height: "40px", boxSizing: "border-box", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(c.skillOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                                    {(c.skillOpts as any[]).map((o: any, i_o: number) => (
                                      <Fragment key={i_o}>
                                        <option value={o.value}>{o.value}</option>
                                      </Fragment>
                                    ))}
                                  </select>
                                </>
                              ) : null}
                              {' '}
                              <span style={{ fontSize: "14px", color: "#B9B3A5" }}>{c.pre}</span>
                              {' '}
                              <input type="number" value={c.n} min={c.min} max={c.max} onInput={c.setN} aria-label={c.nLabel} style={{ width: "72px", height: "40px", boxSizing: "border-box", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} />
                              {' '}
                              <span style={{ fontSize: "14px", color: "#B9B3A5" }}>{c.post}</span>
                              {' '}
                              <span style={{ flex: "1" }}></span>
                              {' '}
                              <span style={{ fontSize: "13px", color: "#8F8A7E" }}>{c.hit}명</span>
                              {' '}
                              <button type="button" onClick={c.remove} aria-label="이 조건 빼기" style={{ width: "36px", height: "36px", border: "0", borderRadius: "6px", background: "#232734", color: "#B9B3A5", cursor: "pointer" }}>×</button>
                            </li>
                          </Fragment>
                        ))}
                      </ol>
                      {' '}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                        <button type="button" onClick={v.fAdd} style={{ minHeight: "40px", padding: "0 16px", background: "transparent", border: "1px dashed #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>+ 조건 추가</button>
                        {' '}
                        <button type="button" onClick={v.fSaveOpenFn} disabled={v.fSaveOff} style={{ minHeight: "40px", padding: "0 16px", display: "inline-flex", alignItems: "center", gap: "6px", background: "transparent", border: `1px solid ${v.fSaveBtnBorder}`, borderRadius: "6px", color: v.fSaveBtnFg, fontSize: "14px", fontWeight: "700", cursor: v.fSaveBtnCursor }}>
                          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 3h11l3 3v15H5z"></path>
                            <path d="M8 3v6h8V3M8 21v-7h8v7"></path>
                          </svg>
                          조건 저장
                        </button>
                        {' '}
                        {v.fSavedMsgOn ? (
                          <>
                            <span role="status" style={{ fontSize: "13px", fontWeight: "700", color: "#4FC1A6" }}>{v.fSavedMsg}</span>
                          </>
                        ) : null}
                      </div>
                      {' '}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", paddingTop: "12px", borderTop: "1px solid #2A2E3A" }}>
                        <span style={{ fontSize: "13px", color: "#8F8A7E", minWidth: "84px" }}>저장한 조건</span>
                        {' '}
                        {v.fNoSaved ? (
                          <>
                            <span style={{ fontSize: "13px", color: "#8F8A7E" }}>아직 없어요. 조건을 맞춘 뒤 ‘조건 저장’을 눌러 보세요.</span>
                          </>
                        ) : null}
                        {' '}
                        {(v.fSaved as any[]).map((v: any, i_v: number) => (
                          <Fragment key={i_v}>
                            <span style={{ display: "inline-flex", alignItems: "center", borderRadius: "17px", border: `1px solid ${v.border}`, background: v.bg, overflow: "hidden" }}>
                              <button type="button" onClick={v.pick} title={v.tip} aria-pressed={v.on} style={{ minHeight: "34px", padding: "0 6px 0 12px", border: "0", background: "transparent", color: v.fg, fontSize: "13px", fontWeight: "700", cursor: "pointer" }}>
                                {v.name}{" "}
                                <span style={{ fontWeight: "400", color: "#8F8A7E" }}>{"· "}{v.count}개 조건</span>
                              </button>
                              <button type="button" onClick={v.remove} aria-label={v.removeLabel} style={{ width: "30px", minHeight: "34px", border: "0", background: "transparent", color: "#8F8A7E", cursor: "pointer" }}>×</button>
                            </span>
                          </Fragment>
                        ))}
                      </div>
                    </section>
                    {' '}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                      <p style={{ margin: "0", color: "#B9B3A5" }}>
                        {"조건에 맞는 문파원 "}
                        <strong style={{ fontSize: "22px", color: "#F2B84B" }}>{v.fHitCount}명</strong>
                        {' '}
                        <span style={{ fontSize: "14px" }}>{"/ 도술 현황 입력 "}{v.fTotal}{"명 · 미입력 "}{v.fMissing}명은 제외</span>
                      </p>
                      {' '}
                      <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#B9B3A5", cursor: "pointer" }}>
                        <input type="checkbox" checked={v.fShowAll} onChange={v.fToggleAll} style={{ width: "18px", height: "18px", accentColor: "#F2B84B" }} />
                        맞지 않는 문파원도 흐리게 보기
                      </label>
                    </div>
                    {' '}
                    <div style={{ overflowX: "auto" }}>
                      <table className="at">
                        <thead>
                          <tr>
                            <th scope="col">문파원</th>
                            <th scope="col" style={{ textAlign: "right" }}>전투력</th>
                            {(v.fHeads as any[]).map((h: any, i_h: number) => (
                              <Fragment key={i_h}>
                                <th scope="col" style={{ textAlign: "center" }}>{h}</th>
                              </Fragment>
                            ))}
                            <th scope="col" style={{ textAlign: "center" }}>결과</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(v.fRows as any[]).map((r: any, i_r: number) => (
                            <Fragment key={i_r}>
                              <tr style={{ opacity: r.op }}>
                                <th scope="row" style={{ fontWeight: "700" }}>{r.name}</th>
                                <td style={{ textAlign: "right", color: "#B9B3A5" }}>{r.power}</td>
                                {(r.cells as any[]).map((x: any, i_x: number) => (
                                  <Fragment key={i_x}>
                                    <td style={{ textAlign: "center" }}>
                                      <span style={{ display: "inline-block", minWidth: "56px", padding: "2px 8px", borderRadius: "4px", fontSize: "13px", fontWeight: "700", background: x.bg, color: x.fg }}>{x.text}</span>
                                    </td>
                                  </Fragment>
                                ))}
                                <td style={{ textAlign: "center" }}>
                                  <span style={{ fontSize: "13px", fontWeight: "700", color: r.resColor }}>{r.res}</span>
                                </td>
                              </tr>
                            </Fragment>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {' '}
                    {v.fNone ? (
                      <>
                        <p style={{ margin: "0", padding: "32px 0", textAlign: "center", color: "#8F8A7E" }}>조건에 맞는 문파원이 없어요. 숫자를 낮추거나 ‘하나라도 맞으면’으로 바꿔 보세요.</p>
                      </>
                    ) : null}
                    {' '}
                    <p style={{ margin: "12px 0 0", fontSize: "13px", color: "#8F8A7E" }}>돌파 조건은 그 도술을 가진 경우만 셉니다. 보유 개수는 궁극기를 빼고 셉니다.</p>
                    {' '}
                    {v.fSaveOpen ? (
                      <>
                        <div style={{ position: "fixed", inset: "0", zIndex: "60", background: "rgba(6,7,10,0.78)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "96px 24px 24px", boxSizing: "border-box" }}>
                          <form role="dialog" aria-modal="true" aria-labelledby="fs-title" onSubmit={v.fSaveSubmit} style={{ width: "100%", maxWidth: "480px", maxHeight: "calc(100vh - 120px)", overflowY: "auto", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "12px", padding: "28px 32px", boxShadow: "0 24px 64px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", gap: "16px" }}>
                            <div>
                              <h2 id="fs-title" style={{ margin: "0", fontSize: "22px", lineHeight: "1.35" }}>조건 저장</h2>
                              {' '}
                              <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#B9B3A5" }}>이름을 붙여 두면 ‘저장한 조건’에서 눌러 바로 불러올 수 있어요.</p>
                            </div>
                            {' '}
                            <div style={{ padding: "12px 14px", borderRadius: "8px", background: "#101218", display: "flex", flexDirection: "column", gap: "6px" }}>
                              <span style={{ fontSize: "12px", fontWeight: "700", color: "#8F8A7E" }}>{v.fSaveModeText}</span>
                              {' '}
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                {(v.fHeads as any[]).map((h: any, i_h: number) => (
                                  <Fragment key={i_h}>
                                    <span style={{ fontSize: "13px", fontWeight: "700", padding: "2px 10px", borderRadius: "12px", background: "#22252F", color: "#EDE6D6" }}>{h}</span>
                                  </Fragment>
                                ))}
                              </div>
                            </div>
                            {' '}
                            <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                              조건 이름
                              <input type="text" value={v.fSaveName} onInput={v.fSaveInput} maxLength={20} placeholder="예: 레이드 딜러 후보" autoComplete="off" style={{ height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: `1px solid ${v.fSaveInputBorder}`, borderRadius: "6px", color: "#EDE6D6", fontSize: "15px" }} />
                            </label>
                            {' '}
                            <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", marginTop: "-8px", fontSize: "13px" }}>
                              <span style={{ color: v.fSaveHintColor }}>{v.fSaveHint}</span>
                              <span style={{ color: "#8F8A7E" }}>{v.fSaveLen}/20</span>
                            </div>
                            {' '}
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                              <button type="button" onClick={v.fSaveCancel} style={{ minHeight: "44px", padding: "0 18px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                              {' '}
                              <button type="submit" disabled={v.fSaveBlocked} style={{ minHeight: "44px", padding: "0 20px", border: "0", borderRadius: "6px", fontWeight: "700", background: v.fSaveSubmitBg, color: v.fSaveSubmitFg, cursor: v.fSaveSubmitCursor }}>{v.fSaveSubmitLabel}</button>
                            </div>
                          </form>
                        </div>
                      </>
                    ) : null}
                  </>
                ) : null}
                {' '}
                {v.viewBreak ? (
                  <>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 0", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "16px 8px", marginBottom: "16px" }}>
                      {(v.typePicker as any[]).map((grp: any, i_grp: number) => (
                        <Fragment key={i_grp}>
                          <div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "0 16px", borderLeft: `1px solid ${grp.line}` }}>
                            <div style={{ fontSize: "12px", color: "#B9B3A5", fontWeight: "700", letterSpacing: "0.1em" }}>{grp.label}</div>
                            {' '}
                            <div style={{ display: "flex", gap: "2px" }}>
                              {(grp.items as any[]).map((d: any, i_d: number) => (
                                <Fragment key={i_d}>
                                  <button type="button" onClick={d.pick} aria-pressed={d.on} style={{ width: "64px", display: "flex", flexDirection: "column", alignItems: "center", gap: "2px", padding: "2px 0", background: "transparent", border: "0", cursor: "pointer", color: d.fg, fontWeight: d.weight }}>
                                    <span style={{ position: "relative", width: "52px", height: "52px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                      <span aria-hidden="true" style={{ position: "absolute", width: "34px", height: "34px", transform: "rotate(45deg)", borderRadius: "5px", background: d.fill, border: `2px solid ${d.border}` }}></span>
                                      {' '}
                                      <img src={d.glyph} alt="" width="24" height="24" style={{ position: "relative", width: "24px", height: "24px" }} />
                                    </span>
                                    {' '}
                                    <span style={{ fontSize: "13px" }}>{d.name}</span>
                                  </button>
                                </Fragment>
                              ))}
                            </div>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                    {' '}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 28px", alignItems: "center", marginBottom: "16px" }}>
                      <span style={{ position: "relative", flex: "none", width: "64px", height: "64px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span aria-hidden="true" style={{ position: "absolute", width: "44px", height: "44px", transform: "rotate(45deg)", borderRadius: "6px", background: "#F2B84B", border: "2px solid #F2B84B" }}></span>
                        {' '}
                        <img src={v.type.gd} alt="" width="32" height="32" style={{ position: "relative", width: "32px", height: "32px" }} />
                      </span>
                      {' '}
                      <div style={{ flex: "1 1 320px", minWidth: "0" }}>
                        <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "24px" }}>
                          {v.type.n}{" "}
                          <span style={{ fontSize: "16px", color: "#F2B84B" }}>{"| "}{v.type.tag}</span>
                        </h2>
                        {' '}
                        <p style={{ margin: "2px 0 0", fontSize: "14px", color: "#B9B3A5" }}>{v.type.desc}</p>
                      </div>
                      {' '}
                      <div style={{ display: "flex", gap: "24px", fontSize: "13px", color: "#8F8A7E" }}>
                        <div>
                          보유 문파원
                          <div style={{ fontFamily: 'var(--font)', fontSize: "24px", fontWeight: "700", color: "#EDE6D6" }}>{v.typeOwners}명</div>
                        </div>
                        {' '}
                        <div>
                          평균 {v.lvColLabel}
                          <div style={{ fontFamily: 'var(--font)', fontSize: "24px", fontWeight: "700", color: "#EDE6D6" }}>{v.typeAvgLv}</div>
                        </div>
                        {' '}
                        <div>
                          평균 돌파
                          <div style={{ fontFamily: 'var(--font)', fontSize: "24px", fontWeight: "700", color: "#EDE6D6" }}>{v.typeAvgBt}</div>
                        </div>
                      </div>
                    </div>
                    {' '}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px", fontSize: "13px", color: "#B9B3A5" }}>
                        <span>돌파</span>
                        {' '}
                        {(v.btLegend as any[]).map((l: any, i_l: number) => (
                          <Fragment key={i_l}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                              <span style={{ width: "18px", height: "12px", borderRadius: "3px", background: l.bg, border: "1px solid #2A2E3A" }}></span>
                              {l.label}
                            </span>
                          </Fragment>
                        ))}
                        {' '}
                        <span style={{ color: "#8F8A7E" }}>· 미보유</span>
                      </div>
                      {' '}
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#8F8A7E" }}>
                        {"정렬 "}
                        <select onChange={v.sortType} style={{ width: "170px", height: "40px", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(v.typeSortOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                          {(v.typeSortOpts as any[]).map((o: any, i_o: number) => (
                            <Fragment key={i_o}>
                              <option value={o.value}>{o.label}</option>
                            </Fragment>
                          ))}
                        </select>
                      </label>
                    </div>
                    {' '}
                    <div style={{ overflowX: "auto" }}>
                      <table className="st">
                        <thead>
                          <tr>
                            <th scope="col" style={{ minWidth: "110px" }}>문파원</th>
                            <th scope="col" style={{ textAlign: "center", minWidth: "56px" }}>{v.lvColLabel}</th>
                            {(v.typeCols as any[]).map((h: any, i_h: number) => (
                              <Fragment key={i_h}>
                                <th scope="col" style={{ textAlign: "center", minWidth: "62px", verticalAlign: "bottom" }}>
                                  <img src={h.icon} alt="" width="36" height="36" style={{ display: "block", margin: "0 auto 4px", width: "36px", height: "36px", borderRadius: "6px", border: "1px solid #4A5062" }} />
                                  <div style={{ fontSize: "12px", lineHeight: "1.3", color: "#B9B3A5" }}>{h.name}</div>
                                </th>
                              </Fragment>
                            ))}
                            <th scope="col" style={{ textAlign: "right", minWidth: "64px" }}>보유</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(v.typeRows as any[]).map((m: any, i_m: number) => (
                            <Fragment key={i_m}>
                              <tr>
                                <th scope="row" style={{ fontWeight: "700" }}>
                                  <Link to={m.href}>{m.name}</Link>
                                  <div style={{ fontSize: "12px", color: "#8F8A7E", fontWeight: "400" }}>{m.power}</div>
                                </th>
                                <td style={{ textAlign: "center", fontWeight: "700", color: "#F2B84B" }}>{m.lv}</td>
                                {(m.cells as any[]).map((c: any, i_c: number) => (
                                  <Fragment key={i_c}>
                                    <td style={{ textAlign: "center" }}>
                                      <span title={c.tip} style={{ display: "inline-block", minWidth: "36px", padding: "4px 0", borderRadius: "4px", fontWeight: "700", fontSize: "14px", background: c.bg, color: c.fg }}>{c.text}</span>
                                    </td>
                                  </Fragment>
                                ))}
                                <td style={{ textAlign: "right", fontSize: "14px" }}>{m.owned}</td>
                              </tr>
                            </Fragment>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <th scope="row" colSpan={2} style={{ fontSize: "13px", color: "#B9B3A5", fontWeight: "500" }}>보유 인원</th>
                            {(v.typeOwnCount as any[]).map((t: any, i_t: number) => (
                              <Fragment key={i_t}>
                                <td style={{ textAlign: "center", fontWeight: "700" }}>{t}</td>
                              </Fragment>
                            ))}
                            <td></td>
                          </tr>
                          <tr>
                            <th scope="row" colSpan={2} style={{ fontSize: "13px", color: "#B9B3A5", fontWeight: "500", borderTop: "0" }}>평균 돌파</th>
                            {(v.typeBtAvg as any[]).map((t: any, i_t: number) => (
                              <Fragment key={i_t}>
                                <td style={{ textAlign: "center", fontWeight: "700", borderTop: "0" }}>{t}</td>
                              </Fragment>
                            ))}
                            <td style={{ borderTop: "0" }}></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    {' '}
                    <p style={{ margin: "12px 0 0", fontSize: "13px", color: "#8F8A7E" }}>
                      이 계열 도술을 하나 이상 가진 문파원만 보여 줍니다{v.typeHidden}. 평균 돌파는 보유자 기준입니다.
                    </p>
                  </>
                ) : null}
              </>
            ) : null}
            {' '}
            {v.tabRole ? (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: mobile ? "100%" : undefined }}>
                    <p style={{ margin: "0", color: "#B9B3A5", fontSize: mobile ? "13px" : undefined }}>
                      {"문파원 "}
                      <strong style={{ color: "#EDE6D6" }}>{v.memberCount}명</strong>
                      {` · 가입 ${v.regCount}명 · 미가입 ${v.unregCount}명 · 권한을 바꾸거나, 탈퇴한 문파원의 기록을 삭제합니다.`}
                    </p>
                    <div role="radiogroup" aria-label="가입 여부" style={{ display: mobile ? "grid" : "flex", gridTemplateColumns: "repeat(3, 1fr)", gap: "4px", padding: "4px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", width: mobile ? "auto" : "fit-content" }}>
                      {(v.mFilters as any[]).map((f: any) => (
                        <button key={f.label} type="button" role="radio" aria-checked={f.on} onClick={f.pick} style={{ minHeight: mobile ? "40px" : "34px", padding: "0 14px", border: "0", borderRadius: "6px", fontSize: mobile ? "14px" : "13px", cursor: "pointer", background: f.bg, color: f.fg, fontWeight: f.weight }}>
                          {f.label} <span style={{ opacity: 0.75 }}>{f.n}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {' '}
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", width: mobile ? "100%" : undefined }}>
                    <label htmlFor="mq" style={{ fontSize: "14px", color: "#8F8A7E", flex: "none" }}>검색</label>
                    <input id="mq" type="search" placeholder="닉네임" value={v.mq} onChange={v.setMq} style={{ width: mobile ? "auto" : "200px", flex: mobile ? "1" : undefined, minWidth: "0", fontSize: mobile ? "16px" : undefined, height: mobile ? "44px" : "40px", boxSizing: "border-box", padding: "0 12px", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                  </div>
                </div>
                {' '}
                {v.delDoneOn ? (
                  <>
                    <div role="status" style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px", padding: "12px 16px", borderRadius: "8px", background: "#16241F", border: "1px solid #2F5A4E", fontSize: "14px" }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#4FC1A6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12 L10 17 L19 7"></path></svg>
                      {v.delDone}
                    </div>
                  </>
                ) : null}
                {' '}
                {mobile ? (
                  <ul style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {(v.members as any[]).map((m: any, i_m: number) => {
                      const cur = (m.opts as any[]).find((o) => o.on === 'true');
                      return (
                        <li key={m.id} style={{ background: "#1A1D26", border: `1px solid ${m.unreg ? "#2A3046" : "#2A2E3A"}`, borderRadius: "10px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "10px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "flex-start" }}>
                            <div style={{ minWidth: "0" }}>
                              <div style={{ fontWeight: "700", fontSize: "16px" }}>{m.name}</div>
                              <div style={{ fontSize: "12px", color: "#8F8A7E" }}>{m.unreg ? "전투력 " : "가입 " + m.joined + " · 전투력 "}{m.power}</div>
                            </div>
                            <span style={{ flex: "none", fontWeight: "700", color: "#F2B84B" }}>{m.points}P</span>
                          </div>
                          {m.unreg ? (
                            <div style={{ marginTop: "-4px", fontSize: "12px", color: "#8F8A7E" }}>
                              <span style={{ display: "inline-block", marginRight: "6px", padding: "0 6px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", color: "#8FA8FF", background: "#1C2236", border: "1px solid #34406A" }}>미가입</span>
                              {"첫 동기화 "}{m.first}{" · 동기화 "}{m.syncs}{"회"}
                            </div>
                          ) : null}
                          {m.showMemo ? (
                            <div style={{ marginTop: "-4px", display: "flex", gap: "5px", fontSize: "12px", color: "#B9B3A5" }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#8F8A7E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", marginTop: "3px" }}><path d="M4 20 H8 L19 9 L15 5 L4 16 Z"></path></svg>
                              <span>{m.memo}</span>
                            </div>
                          ) : null}
                          <div style={{ display: "flex", gap: "8px" }}>
                            <select aria-label={`${m.name} ${m.unreg ? "게임 직위" : "권한"}`} value={cur?.label ?? ''} onChange={(e) => (m.opts as any[]).find((o) => o.label === e.target.value)?.pick()} style={{ flex: "1", minWidth: "0", height: "44px", padding: "0 10px", background: "#101218", border: `1px solid ${cur?.border ?? "#4A5062"}`, borderRadius: "6px", color: cur?.bg && cur.bg !== "transparent" ? cur.bg : "#EDE6D6", fontSize: "15px", fontWeight: 700 }}>
                              {(m.opts as any[]).map((o: any) => <option key={o.label} value={o.label}>{o.label}</option>)}
                            </select>
                            {m.unreg ? (
                              <button type="button" aria-label={`${m.name} 메모`} aria-expanded={m.editing} onClick={m.toggleMemo} style={{ flex: "none", width: "44px", height: "44px", display: "grid", placeItems: "center", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#D6D0C2", cursor: "pointer" }}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20 H8 L19 9 L15 5 L4 16 Z"></path></svg>
                              </button>
                            ) : null}
                            <button type="button" onClick={m.del} disabled={m.delOff} title={m.delTip} aria-label={`${m.name} 삭제`} style={{ flex: "none", minHeight: "44px", padding: "0 14px", borderRadius: "6px", fontSize: "14px", fontWeight: "700", background: "transparent", border: `1px solid ${m.delBorder}`, color: m.delFg, cursor: m.delCursor }}>삭제</button>
                          </div>
                          {m.editing ? (
                            <form onSubmit={v.memoSave} style={{ padding: "10px", border: "1px solid #3A3F4D", borderRadius: "8px", background: "#14161C", display: "flex", flexDirection: "column", gap: "8px" }}>
                              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", color: "#B9B3A5" }}>
                                운영진 메모
                                <textarea rows={3} maxLength={100} value={v.memoDraft} onChange={v.memoInput} placeholder="예: 디스코드 초대 보냄 (12.05)" style={{ boxSizing: "border-box", padding: "8px 10px", resize: "vertical", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "16px", lineHeight: "1.5", fontFamily: "inherit" }} />
                                <span style={{ alignSelf: "flex-end", fontSize: "12px", color: "#8F8A7E" }}>{v.memoLen} / 100</span>
                              </label>
                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                                <button type="button" onClick={v.memoCancel} style={{ minHeight: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                                <button type="submit" disabled={v.busy} style={{ minHeight: "44px", background: "#F2B84B", border: "0", borderRadius: "6px", color: "#101218", fontWeight: "700", cursor: "pointer" }}>저장</button>
                              </div>
                            </form>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                <div style={{ overflowX: "auto", display: mobile ? "none" : "block" }}>
                  <table className="at">
                    <thead>
                      <tr>
                        <th scope="col" style={{ width: "26%" }}>닉네임</th>
                        <th scope="col" style={{ width: "14%", textAlign: "right" }}>전투력</th>
                        <th scope="col" style={{ width: "12%", textAlign: "right" }}>포인트</th>
                        <th scope="col" style={{ width: "34%" }}>권한 · 게임 직위</th>
                        <th scope="col" style={{ width: "14%", textAlign: "right" }}>관리</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(v.members as any[]).map((m: any, i_m: number) => (
                        <Fragment key={i_m}>
                          <tr>
                            <th scope="row" style={{ fontWeight: "700" }}>
                              {m.name}
                              {m.unreg ? <span style={{ display: "inline-block", marginLeft: "6px", padding: "1px 7px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", verticalAlign: "2px", background: "#1C2236", color: "#8FA8FF", border: "1px solid #34406A", whiteSpace: "nowrap" }}>미가입</span> : null}
                              <span style={{ display: "block", fontSize: "12px", fontWeight: "400", color: "#8F8A7E" }}>{m.sub}</span>
                              {m.hasMemo ? (
                                <span style={{ display: "flex", alignItems: "flex-start", gap: "5px", marginTop: "4px", fontSize: "12px", fontWeight: "400", color: "#B9B3A5" }}>
                                  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#8F8A7E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", marginTop: "2px" }}><path d="M4 20 H8 L19 9 L15 5 L4 16 Z"></path></svg>
                                  <span>{m.memo}</span>
                                </span>
                              ) : null}
                            </th>
                            <td style={{ textAlign: "right", fontWeight: "700" }}>{m.power}</td>
                            <td style={{ textAlign: "right", color: "#F2B84B", fontWeight: "700" }}>{m.points}P</td>
                            <td>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                                {m.unreg ? <span style={{ fontSize: "12px", color: "#8F8A7E", marginRight: "2px" }}>게임 직위</span> : null}
                                {(m.opts as any[]).map((o: any, i_o: number) => (
                                  <Fragment key={i_o}>
                                    <button type="button" onClick={o.pick} aria-pressed={o.on} style={{ minHeight: "36px", padding: "0 12px", borderRadius: "18px", fontSize: "13px", fontWeight: "700", cursor: "pointer", border: `1px solid ${o.border}`, background: o.bg, color: o.fg }}>{o.label}</button>
                                  </Fragment>
                                ))}
                              </div>
                            </td>
                            <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                              {m.unreg ? (
                                <button type="button" onClick={m.memoOpen} aria-label={`${m.name} 메모`} style={{ minHeight: "36px", padding: "0 12px", marginRight: "6px", display: "inline-flex", alignItems: "center", gap: "6px", borderRadius: "6px", fontSize: "13px", fontWeight: "700", background: "transparent", border: "1px solid #4A5062", color: "#D6D0C2", cursor: "pointer" }}>
                                  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20 H8 L19 9 L15 5 L4 16 Z"></path></svg>
                                  메모
                                </button>
                              ) : null}
                              <button type="button" onClick={m.del} disabled={m.delOff} title={m.delTip} aria-label={`${m.name} 삭제`} style={{ minHeight: "36px", padding: "0 12px", display: "inline-flex", alignItems: "center", gap: "6px", borderRadius: "6px", fontSize: "13px", fontWeight: "700", background: "transparent", border: `1px solid ${m.delBorder}`, color: m.delFg, cursor: m.delCursor }}>
                                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 20 H17 L18 7"></path>
                                </svg>
                                삭제
                              </button>
                            </td>
                          </tr>
                        </Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
                {' '}
                {v.mNone ? <p style={{ margin: "0", padding: "32px 0", textAlign: "center", color: "#8F8A7E" }}>{v.mNoneText}</p> : null}
                <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", color: "#8F8A7E" }}>
                  <p style={{ margin: "0" }}>문주는 다른 사람에게 문주를 넘긴 뒤에 삭제할 수 있어요.</p>
                  <p style={{ margin: "0" }}>
                    <span style={{ color: "#8FA8FF", fontWeight: "700" }}>미가입</span>
                    은 사이트에 가입하지 않은 캐릭터예요. 전투력 동기화로 자동으로 추가되고, 포인트도 똑같이 쌓여요. 가입한 뒤 ‘기록 매칭’에서 연결하면 전투력 기록과 포인트를 그대로 이어받아요.
                  </p>
                </div>
                {' '}
                {v.delOpen ? (
                  <>
                    <div style={{ position: "fixed", inset: "0", zIndex: "60", background: "rgba(6,7,10,0.78)", display: "flex", alignItems: mobile ? "flex-end" : "flex-start", justifyContent: "center", padding: mobile ? "0" : "96px 24px 24px", boxSizing: "border-box" }}>
                      <form role="alertdialog" aria-modal="true" aria-labelledby="del-title" aria-describedby="del-desc" onSubmit={v.delConfirm} style={{ width: "100%", maxWidth: mobile ? "none" : "520px", maxHeight: mobile ? "92vh" : "calc(100vh - 120px)", overflowY: "auto", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #6A2E28", borderRadius: mobile ? "16px 16px 0 0" : "12px", padding: mobile ? "20px" : "28px 32px", boxShadow: "0 24px 64px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                          <span aria-hidden="true" style={{ flex: "none", width: "44px", height: "44px", borderRadius: "50%", background: "#3A1F1C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E2604E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 3 L22 20 H2 Z"></path>
                              <path d="M12 10 V14 M12 17 V17.5"></path>
                            </svg>
                          </span>
                          {' '}
                          <div>
                            <h2 id="del-title" style={{ margin: "0", fontSize: mobile ? "18px" : "22px", lineHeight: "1.35" }}>{v.delTitle}</h2>
                            {' '}
                            <p id="del-desc" style={{ margin: "4px 0 0", fontSize: "14px", color: "#B9B3A5" }}>
                              {`탈퇴한 ${v.delWho}의 기록을 `}
                              <strong style={{ color: "#E2604E" }}>모두 지웁니다. 되돌릴 수 없어요.</strong>
                            </p>
                          </div>
                        </div>
                        {' '}
                        <ul style={{ margin: "0", padding: "14px 16px 14px 34px", borderRadius: "8px", background: "#101218", fontSize: "14px", color: "#D6D0C2", display: "flex", flexDirection: "column", gap: "4px" }}>
                          {(v.delItems as any[]).map((d: any, i_d: number) => (
                            <Fragment key={i_d}>
                              <li>
                                {d.label}{" "}
                                <span style={{ color: "#8F8A7E" }}>{d.n}</span>
                              </li>
                            </Fragment>
                          ))}
                        </ul>
                        {v.delUnreg ? <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>다음 동기화 캡처에 이 캐릭터가 다시 나오면 새 미가입 캐릭터로 추가돼요.</p> : null}
                        <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                          {"확인을 위해 닉네임 "}
                          <strong style={{ color: "#EDE6D6" }}>{v.delTarget.name}</strong>
                          {" 을(를) 그대로 입력하세요"}
                          <input type="text" value={v.delTyped} onInput={v.delInput} autoComplete="off" style={{ height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: `1px solid ${v.delInputBorder}`, borderRadius: "6px", color: "#EDE6D6" }} />
                        </label>
                        {' '}
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                          <button type="button" onClick={v.delCancel} style={{ minHeight: "44px", padding: "0 18px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                          {' '}
                          <button type="submit" disabled={v.delBlocked} style={{ minHeight: "44px", padding: "0 20px", border: "0", borderRadius: "6px", fontWeight: "700", background: v.delBtnBg, color: v.delBtnFg, cursor: v.delBtnCursor }}>기록 모두 삭제</button>
                        </div>
                      </form>
                    </div>
                  </>
                ) : null}
                {v.memoOn && !mobile ? (
                  <div style={{ position: "fixed", inset: "0", zIndex: "60", background: "rgba(6,7,10,0.78)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "96px 24px 24px", boxSizing: "border-box" }}>
                    <form role="dialog" aria-modal="true" aria-labelledby="memo-title" onSubmit={v.memoSave} style={{ width: "100%", maxWidth: "480px", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #3A3F4D", borderRadius: "12px", padding: "28px 32px", boxShadow: "0 24px 64px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", gap: "14px" }}>
                      <div>
                        <h2 id="memo-title" style={{ margin: "0", fontSize: "22px", lineHeight: "1.35" }}>{v.memoName}{" 메모"}<span style={{ display: "inline-block", marginLeft: "6px", padding: "1px 7px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", verticalAlign: "2px", background: "#1C2236", color: "#8FA8FF", border: "1px solid #34406A", whiteSpace: "nowrap" }}>미가입</span></h2>
                        <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#B9B3A5" }}>운영진만 보는 메모예요. 가입 안내 여부, 본캐 · 부캐 같은 내용을 적어 두세요.</p>
                      </div>
                      <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                        메모
                        <textarea rows={4} maxLength={100} value={v.memoDraft} onChange={v.memoInput} autoFocus placeholder="예: 디스코드 초대 보냄 (12.05)" style={{ boxSizing: "border-box", padding: "10px 12px", resize: "vertical", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", lineHeight: "1.5", fontFamily: "inherit", fontSize: "15px" }} />
                        <span style={{ alignSelf: "flex-end", fontSize: "12px", color: "#8F8A7E" }}>{v.memoLen} / 100</span>
                      </label>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                        <button type="button" onClick={v.memoClear} disabled={v.busy} style={{ minHeight: "44px", padding: "0 4px", background: "transparent", border: "0", color: "#8F8A7E", textDecoration: "underline", cursor: "pointer" }}>메모 지우기</button>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button type="button" onClick={v.memoCancel} style={{ minHeight: "44px", padding: "0 18px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                          <button type="submit" disabled={v.busy} style={{ minHeight: "44px", padding: "0 20px", border: "0", borderRadius: "6px", fontWeight: "700", background: "#F2B84B", color: "#101218", cursor: "pointer" }}>저장</button>
                        </div>
                      </div>
                    </form>
                  </div>
                ) : null}
              </>
            ) : null}
            {' '}
            {v.tabWeekly && mobile ? <MWeekly v={v} /> : null}
            {v.tabWeekly && !mobile ? (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 24px", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <button type="button" aria-label="이전 주" onClick={v.prevWeek} style={{ width: "40px", height: "40px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>
                      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 L5 8 L10 13"></path></svg>
                    </button>
                    {' '}
                    <div>
                      <div style={{ fontWeight: "700" }}>{v.wkPeriod}</div>
                      <div style={{ fontSize: "13px", color: "#8F8A7E" }}>
                        {"매주 수요일 05:00 마감 · "}
                        <span style={{ color: "#F2B84B", fontWeight: "700" }}>{v.wkStatus}</span>
                      </div>
                    </div>
                    {' '}
                    <button type="button" aria-label="다음 주" onClick={v.nextWeek} disabled={v.atLatest} style={{ width: "40px", height: "40px", background: "transparent", border: `1px solid ${v.atLatest ? "#2A2E3A" : "#4A5062"}`, borderRadius: "6px", color: v.atLatest ? "#4A5062" : "#EDE6D6", cursor: v.atLatest ? "default" : "pointer" }}>
                      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3 L11 8 L6 13"></path></svg>
                    </button>
                  </div>
                  {' '}
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                      {"지급 예정 "}
                      <strong style={{ fontFamily: 'var(--font)', fontSize: "22px", color: "#F2B84B" }}>{v.wkGrand}P</strong>
                      {" · "}{v.wkMemberCount}명
                    </span>
                    {' '}
                    <button type="button" onClick={v.confirmWeek} disabled={v.wkLocked} style={{ minHeight: "44px", padding: "0 20px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>{v.confirmLabel}</button>
                  </div>
                </div>
                {' '}
                <p style={{ margin: "-8px 0 16px", fontSize: "13px", color: "#8F8A7E" }}>
                  <span style={{ color: "#8FA8FF", fontWeight: "700" }}>미가입</span>
                  {" 캐릭터도 순위와 적립에 똑같이 들어가요. 가입하면 쌓인 포인트를 그대로 이어받아요."}
                </p>
                <div role="tablist" aria-label="주간 포인트 적립 항목" style={{ display: "flex", flexWrap: "wrap", gap: "4px", padding: "4px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", marginBottom: "20px", width: "fit-content", maxWidth: "100%" }}>
                  {(v.wkViews as any[]).map((v: any, i_v: number) => (
                    <Fragment key={i_v}>
                      <button type="button" role="tab" aria-selected={v.on} onClick={v.pick} style={{ minHeight: "40px", padding: "0 16px", border: "0", borderRadius: "6px", fontSize: "14px", cursor: "pointer", background: v.bg, color: v.fg, fontWeight: v.weight }}>
                        {v.label}{" "}
                        <span style={{ fontSize: "12px", opacity: "0.8" }}>{v.sub}</span>
                      </button>
                    </Fragment>
                  ))}
                </div>
                {' '}
                {v.wkIsPower ? (
                  <>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                      <p style={{ margin: "0", color: "#B9B3A5" }}>
                        {"그 주 마감 전 마지막 전투력 기록 순위로 자동 계산합니다."}
                      </p>
                      {' '}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {(v.wkTiers as any[]).map((r: any, i_r: number) => (
                          <Fragment key={i_r}>
                            <span style={{ fontSize: "13px", padding: "4px 10px", borderRadius: "999px", background: "#1A1D26", border: "1px solid #2A2E3A", color: "#B9B3A5" }}>
                              {r.label}{" "}
                              <strong style={{ color: "#F2B84B" }}>{r.p}P</strong>
                            </span>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                    {' '}
                    <table className="at">
                      <thead>
                        <tr>
                          <th scope="col" style={{ width: "12%" }}>순위</th>
                          <th scope="col">문파원</th>
                          <th scope="col" style={{ width: "24%", textAlign: "right" }}>전투력</th>
                          <th scope="col" style={{ width: "16%", textAlign: "right" }}>적립</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(v.wkPowerRows as any[]).map((r: any, i_r: number) => (
                          <Fragment key={i_r}>
                            <tr style={{ borderTop: r.sepTop }}>
                              <td style={{ fontFamily: 'var(--font)', fontWeight: "700", color: "#8F8A7E", borderTop: `2px solid ${r.sep}` }}>{r.place}</td>
                              <th scope="row" style={{ fontWeight: "700", borderTop: `2px solid ${r.sep}` }}>
                                {r.name}{" "}
                                <span style={{ fontSize: "12px", fontWeight: "700", color: r.rankColor }}>{r.rank}</span>
                                {r.unreg ? <span style={{ display: "inline-block", marginLeft: "6px", padding: "1px 7px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", verticalAlign: "2px", background: "#1C2236", color: "#8FA8FF", border: "1px solid #34406A", whiteSpace: "nowrap" }}>미가입</span> : null}
                              </th>
                              <td style={{ textAlign: "right", fontFamily: 'var(--font)', borderTop: `2px solid ${r.sep}` }}>{r.power}</td>
                              <td style={{ textAlign: "right", fontWeight: "700", color: r.ptColor, borderTop: `2px solid ${r.sep}` }}>{r.pt}P</td>
                            </tr>
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                  </>
                ) : null}
                {' '}
                {v.wkIsContent ? (
                  <>
                    <section aria-labelledby="cap-title" style={{ marginBottom: "28px", padding: "20px 24px", background: "#14161C", border: `1px solid ${v.wkCap.ring}`, borderRadius: "12px", display: "flex", flexDirection: "column", gap: "16px" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px", alignItems: "baseline", justifyContent: "space-between" }}>
                        <h2 id="cap-title" style={{ margin: "0", fontSize: "18px" }}>1회차 결과 캡처 <span style={{ fontSize: "13px", fontWeight: "500", color: "#8F8A7E" }}>한 장으로 콘텐츠 4개까지</span></h2>
                        <span role="status" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: "700", color: v.wkCap.statusColor }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: v.wkCap.statusColor }}></span>{v.wkCap.statusText}</span>
                      </div>
                      {v.wkCap.none ? (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "stretch" }}>
                          <label onDragOver={v.wkCap.dragOver} onDragLeave={v.wkCap.dragLeave} onDrop={v.wkCap.drop} style={{ position: "relative", flex: "1 1 340px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", minHeight: "140px", boxSizing: "border-box", padding: "16px", border: `2px dashed ${v.wkCap.dzBorder}`, borderRadius: "8px", background: v.wkCap.dzBg, cursor: "pointer", textAlign: "center" }}>
                            <input type="file" accept="image/*" onChange={v.wkCap.pick} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} />
                            <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#F2B84B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16 V4"></path><path d="M7 9 L12 4 L17 9"></path><path d="M4 16 V19 A1 1 0 0 0 5 20 H19 A1 1 0 0 0 20 19 V16"></path></svg>
                            <strong style={{ fontSize: "15px" }}>결과 캡처 한 장 올리기</strong>
                            <span style={{ fontSize: "13px", color: "#B9B3A5" }}>{"끌어다 놓기 · 눌러서 고르기 · "}<kbd style={{ fontFamily: "inherit", padding: "1px 6px", border: "1px solid #4A5062", borderRadius: "4px", fontSize: "12px" }}>Ctrl</kbd>+<kbd style={{ fontFamily: "inherit", padding: "1px 6px", border: "1px solid #4A5062", borderRadius: "4px", fontSize: "12px" }}>V</kbd></span>
                          </label>
                          <div style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: "10px", justifyContent: "center" }}>
                            <p style={{ margin: "0", fontSize: "14px", color: "#B9B3A5" }}>캡처의 글자를 읽어 콘텐츠마다 적힌 이름을 <strong style={{ color: "#E2604E" }}>미참여</strong>로 1회차에 넣어요. 콘텐츠 이름은 띄어쓰기가 달라도 알아봐요.</p>
                            <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#1A1D26", border: "1px solid #2A2E3A", fontSize: "13px", color: "#EDE6D6" }}><span style={{ display: "block", fontSize: "12px", color: "#8F8A7E", marginBottom: "2px" }}>이런 글자를 읽어요</span>요신 토벌령: 수란, 초석, 가지순대; 결계지 방어: 수란, 초석</div>
                            <button type="button" onClick={v.wkCap.clip} style={{ minHeight: "40px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", fontSize: "14px", color: "#EDE6D6", cursor: "pointer" }}>클립보드에서 붙여넣기</button>
                          </div>
                        </div>
                      ) : null}
                      {v.wkCap.lockedNone ? <p style={{ margin: "0", fontSize: "14px", color: "#8F8A7E" }}>이 주는 결과 캡처를 넣지 않았어요.</p> : null}
                      {v.wkCap.reading ? <p style={{ margin: "0", padding: "24px 0", textAlign: "center", fontSize: "14px", color: "#8FA8FF" }}>캡처의 글자를 읽는 중이에요…</p> : null}
                      {v.wkCap.preview ? (
                        <>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
                            <div style={{ flex: "none", width: "160px" }}>
                              <div style={{ width: "160px", height: "110px" }}>{v.wkCap.hasUrl ? <a href={v.wkCap.url} target="_blank" rel="noreferrer"><img src={v.wkCap.url} alt="읽은 결과 캡처" style={{ display: "block", width: "160px", height: "110px", objectFit: "cover", borderRadius: "6px", background: "#2A2E3A" }} /></a> : <div aria-hidden="true" style={{ width: "100%", height: "100%", boxSizing: "border-box", padding: "10px", borderRadius: "6px", background: "#2B2D36", display: "flex", gap: "8px" }}><span style={{ flex: "none", width: "18px", height: "18px", borderRadius: "50%", background: "#5865F2" }}></span><span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "6px" }}><span style={{ height: "6px", width: "60%", borderRadius: "3px", background: "#6D6F78" }}></span><span style={{ height: "5px", borderRadius: "3px", background: "#4E5058" }}></span><span style={{ height: "5px", width: "85%", borderRadius: "3px", background: "#4E5058" }}></span></span></div>}</div>
                              <span style={{ display: "block", marginTop: "4px", fontSize: "12px", color: "#8F8A7E", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.wkCap.fileName}</span>
                            </div>
                            <div style={{ flex: "1 1 360px", minWidth: "0" }}>
                              <div style={{ fontSize: "12px", color: "#8F8A7E", marginBottom: "4px" }}>읽은 글자</div>
                              <p style={{ margin: "0", padding: "10px 14px", borderRadius: "8px", background: "#1A1D26", border: "1px solid #2A2E3A", fontSize: "14px", lineHeight: "1.7", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{v.wkCap.raw}</p>
                            </div>
                          </div>
                          <table className="at">
                            <thead><tr><th scope="col" style={{ width: "18%" }}>콘텐츠</th><th scope="col" style={{ width: "16%" }}>1회차</th><th scope="col">미참여로 넣을 이름</th></tr></thead>
                            <tbody>
                              {(v.wkCap.rows as any[]).map((r: any) => (
                                <tr key={r.name}>
                                  <th scope="row" style={{ fontWeight: "700", color: r.nameFg }}>{r.name}</th>
                                  <td><span style={{ fontSize: "13px", fontWeight: "700", color: r.statusFg }}>{r.status}</span></td>
                                  <td>
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                                      {(r.names as string[]).map((n) => <span key={n} style={{ fontSize: "13px", padding: "2px 10px", borderRadius: "999px", background: "#3A1F1C", color: "#F08A7A" }}>{n}</span>)}
                                      {(r.unknown as any[]).map((u: any) => (
                                        <span key={u.text} style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "2px 4px 2px 10px", borderRadius: "999px", background: "#2A2620", border: "1px dashed #F2B84B", fontSize: "13px", color: "#F2B84B" }}>
                                          {u.text} ?
                                          <select value={u.value} onChange={u.pick} aria-label={`${u.text}는 누구인가요`} style={{ height: "26px", padding: "0 6px", background: "#101218", border: "1px solid #4A5062", borderRadius: "999px", color: "#EDE6D6", fontSize: "12px" }}>
                                            {(u.opts as any[]).map((o: any) => <option key={o.v} value={o.v}>{o.label}</option>)}
                                          </select>
                                        </span>
                                      ))}
                                      {r.empty ? <span style={{ fontSize: "13px", color: "#5A5E6B" }}>{r.emptyText}</span> : null}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", justifyContent: "space-between" }}>
                            <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E", maxWidth: "640px" }}>넣으면 캡처에 있는 콘텐츠의 1회차는 캡처 내용으로 바뀌고, 캡처에 없는 콘텐츠의 1회차는 그대로 둬요. 노란 이름은 문파원 닉네임과 맞지 않은 글자예요. 누구인지 고르거나 빼세요.{v.wkCap.hasUnknown ? <strong style={{ color: "#F2B84B" }}> 고르지 않은 {v.wkCap.unknownN}명은 빼고 넣어요.</strong> : null}</p>
                            <div style={{ display: "flex", gap: "8px" }}>
                              {v.wkCap.review ? <button type="button" onClick={v.wkCap.close} style={{ minHeight: "44px", padding: "0 16px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>닫기</button> : null}
                              <label style={{ position: "relative", minHeight: "44px", padding: "0 16px", display: "flex", alignItems: "center", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>다시 올리기<input type="file" accept="image/*" onChange={v.wkCap.pick} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} /></label>
                              <button type="button" onClick={v.wkCap.apply} disabled={!v.wkCap.foundN || v.busy} style={{ minHeight: "44px", padding: "0 20px", background: v.wkCap.foundN ? "#F2B84B" : "#3A3F4D", color: v.wkCap.foundN ? "#101218" : "#8F8A7E", border: "0", borderRadius: "6px", fontWeight: "700", cursor: v.wkCap.foundN ? "pointer" : "default" }}>{v.wkCap.applyLabel}</button>
                            </div>
                          </div>
                        </>
                      ) : null}
                      {v.wkCap.applied ? (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 16px", alignItems: "center" }}>
                          <div style={{ flex: "none", width: "72px", height: "52px" }}>{v.wkCap.appliedHasUrl ? <a href={v.wkCap.appliedUrl} target="_blank" rel="noreferrer"><img src={v.wkCap.appliedUrl} alt="넣은 결과 캡처" style={{ display: "block", width: "72px", height: "52px", objectFit: "cover", borderRadius: "6px", background: "#2A2E3A" }} /></a> : <div aria-hidden="true" style={{ width: "100%", height: "100%", boxSizing: "border-box", padding: "10px", borderRadius: "6px", background: "#2B2D36", display: "flex", gap: "8px" }}><span style={{ flex: "none", width: "18px", height: "18px", borderRadius: "50%", background: "#5865F2" }}></span><span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "6px" }}><span style={{ height: "6px", width: "60%", borderRadius: "3px", background: "#6D6F78" }}></span><span style={{ height: "5px", borderRadius: "3px", background: "#4E5058" }}></span><span style={{ height: "5px", width: "85%", borderRadius: "3px", background: "#4E5058" }}></span></span></div>}</div>
                          <div style={{ flex: "1 1 360px", minWidth: "0", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                            {(v.wkCap.summary as any[]).map((x: any) => <span key={x.name} style={{ fontSize: "13px", padding: "4px 10px", borderRadius: "999px", background: "#1A1D26", border: `1px solid ${x.border}`, color: x.fg }}>{x.name} <strong>{x.n}</strong></span>)}
                          </div>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button type="button" onClick={v.wkCap.reviewShot} style={{ minHeight: "40px", padding: "0 14px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>읽은 내용 보기</button>
                            {!v.wkC.locked ? <label style={{ position: "relative", minHeight: "40px", padding: "0 14px", display: "flex", alignItems: "center", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>다른 캡처로 바꾸기<input type="file" accept="image/*" onChange={v.wkCap.pick} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} /></label> : null}
                          </div>
                        </div>
                      ) : null}
                      {v.wkC.clipMsgOn ? <p role="status" style={{ margin: "0", fontSize: "13px", color: "#F2B84B" }}>{v.wkC.clipMsg}</p> : null}
                    </section>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div>
                        <h2 style={{ margin: "0", fontSize: "22px" }}>
                          {v.wkC.name}{" "}
                          <span style={{ fontSize: "14px", fontWeight: "500", color: "#8F8A7E" }}>{"만점 "}{v.wkC.pLabel}P · 참여한 비율만큼 지급</span>
                        </h2>
                        {' '}
                        <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#B9B3A5" }}>{v.wkC.desc}</p>
                      </div>
                      {' '}
                      {v.wkC.retry ? (
                        <>
                          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <span id="wk-att-label" style={{ fontSize: "14px", color: "#B9B3A5" }}>이번 주 문파 도전 횟수</span>
                            {' '}
                            <div role="radiogroup" aria-labelledby="wk-att-label" style={{ display: "flex", gap: "4px", padding: "4px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px" }}>
                              {(v.wkC.attemptOpts as any[]).map((o: any, i_o: number) => (
                                <Fragment key={i_o}>
                                  <button type="button" role="radio" aria-checked={o.on} onClick={o.pick} style={{ minWidth: "56px", minHeight: "36px", padding: "0 12px", border: "0", borderRadius: "6px", fontSize: "14px", cursor: "pointer", background: o.bg, color: o.fg, fontWeight: o.weight }}>{o.label}</button>
                                </Fragment>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : null}
                      {' '}
                      {v.wkC.noRetry ? (
                        <>
                          <span style={{ fontSize: "13px", padding: "6px 12px", borderRadius: "999px", background: "#1A1D26", border: "1px solid #2A2E3A", color: "#B9B3A5" }}>재도전 없음 · 1회</span>
                        </>
                      ) : null}
                    </div>
                    {' '}
                    <div style={{ display: "grid", gridTemplateColumns: `repeat(${v.wkC.cardCols}, minmax(0, 1fr))`, gap: "12px", marginBottom: "12px" }}>
                      {(v.wkC.cards as any[]).map((a: any, i_a: number) => (
                        <section key={i_a} aria-label={a.label} style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "16px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "10px", minWidth: "0" }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                            <strong style={{ fontSize: "16px" }}>{a.label}</strong>
                            <span style={{ fontSize: "12px", fontWeight: "700", padding: "2px 10px", borderRadius: "999px", color: a.tagFg, border: `1px solid ${a.tagFg}` }}>{a.tag}</span>
                          </div>
                          <p style={{ margin: "0", fontSize: "13px", color: "#B9B3A5" }}>{a.desc}</p>
                          <div>
                            <div style={{ fontSize: "12px", color: "#8F8A7E", marginBottom: "4px" }}>{"미참여 "}<strong style={{ color: "#E2604E" }}>{a.outN}</strong></div>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                              {(a.outs as string[]).map((n) => <span key={n} style={{ fontSize: "12px", padding: "2px 8px", borderRadius: "999px", background: "#3A1F1C", color: "#F08A7A" }}>{n}</span>)}
                              {a.noOuts ? <span style={{ fontSize: "12px", color: "#5A5E6B" }}>없음</span> : null}
                            </div>
                          </div>
                        </section>
                      ))}
                    </div>
                    <p style={{ margin: "0 0 4px", fontSize: "13px", color: "#8F8A7E" }}>
                      {"결과 캡처는 회차를 나눠 주지 않아서 "}<strong style={{ color: "#EDE6D6" }}>1회차만 캡처로 한 번에 넣을 수 있어요</strong>. 1·2·3회차 모두 아래 명단에서 회차 칸을 눌러 직접 표시할 수도 있어요.
                    </p>
                    {' '}
                    {v.wkC.hasPending ? (
                      <>
                        <div role="note" style={{ display: "flex", gap: "10px", alignItems: "center", margin: "12px 0 0", padding: "12px 16px", borderRadius: "8px", background: "#2A2620", border: "1px solid #5A4A2A", fontSize: "14px", color: "#EDE6D6" }}>
                          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#F2B84B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 3 L22 20 H2 Z"></path>
                            <path d="M12 10 V14 M12 17 V17.5"></path>
                          </svg>
                          <span>{v.wkC.pendingText}</span>
                        </div>
                      </>
                    ) : null}
                    {' '}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between", margin: "24px 0 12px" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", fontSize: "13px", color: "#B9B3A5" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <span style={{ width: "14px", height: "14px", borderRadius: "4px", border: "1px solid #4FC1A6", background: "#1F3A33" }}></span>
                          참여
                        </span>
                        {' '}
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <span style={{ width: "14px", height: "14px", borderRadius: "4px", border: "1px solid #E2604E", background: "#3A1F1C" }}></span>
                          미참여
                        </span>
                      </div>
                      {' '}
                      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                        <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                          {"만점 "}
                          <strong style={{ color: "#4FC1A6" }}>{v.wkC.fullN}명</strong>
                          {" · 일부 "}
                          <strong style={{ color: "#F2B84B" }}>{v.wkC.partN}명</strong>
                          {" · 0P "}
                          <strong style={{ color: "#E2604E" }}>{v.wkC.zeroN}명</strong>
                          {" · 지급 "}
                          <strong style={{ color: "#F2B84B" }}>{v.wkC.sum}P</strong>
                        </span>
                        {' '}
                        <button type="button" onClick={v.wkC.resetAll} disabled={!v.wkC.canReset} style={{ minHeight: "40px", padding: "0 14px", background: "transparent", border: `1px solid ${v.wkC.canReset ? "#4A5062" : "#2A2E3A"}`, borderRadius: "6px", color: v.wkC.canReset ? "#EDE6D6" : "#5A5E6B", fontSize: "14px", cursor: v.wkC.canReset ? "pointer" : "default" }}>1회차를 캡처대로 되돌리기</button>
                      </div>
                    </div>
                    {' '}
                    <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#8F8A7E" }}>
                      {"칸을 눌러 참여 ↔ 미참여를 바꾸세요. 점수 = "}{v.wkC.pLabel}P × 참여 횟수 ÷ 도전 횟수, 소수점 둘째 자리 반올림.
                    </p>
                    {' '}
                    <ul style={{ listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "8px" }}>
                      {(v.wkC.rows as any[]).map((r: any, i_r: number) => (
                        <Fragment key={i_r}>
                          <li style={{ display: "flex", alignItems: "center", gap: "10px", minHeight: "52px", padding: "8px 12px", boxSizing: "border-box", background: r.bg, border: `1px solid ${r.border}`, borderRadius: "8px" }}>
                            <span style={{ flex: "1", minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: "700", color: r.fg }}>
                              {r.name}{" "}
                              <span style={{ fontSize: "12px", color: r.rankColor }}>{r.rank}</span>
                              {r.unreg ? <span style={{ display: "inline-block", marginLeft: "6px", padding: "1px 7px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", verticalAlign: "2px", background: "#1C2236", color: "#8FA8FF", border: "1px solid #34406A", whiteSpace: "nowrap" }}>미가입</span> : null}
                            </span>
                            {' '}
                            <span style={{ flex: "none", display: "flex", gap: "4px" }}>
                              {(r.marks as any[]).map((k: any, i_k: number) => (
                                <Fragment key={i_k}>
                                  <button type="button" onClick={k.toggle} aria-label={k.label} title={k.label} disabled={k.disabled} style={{ width: "40px", height: "30px", padding: "0", boxSizing: "border-box", borderRadius: "6px", border: `1px ${k.borderStyle} ${k.border}`, background: k.bg, color: k.fg, fontSize: "12px", fontWeight: "700", cursor: k.cursor }}>
                                    {k.num}
                                    <span style={{ fontWeight: "500", marginLeft: "2px" }}>{k.short}</span>
                                  </button>
                                </Fragment>
                              ))}
                            </span>
                            {' '}
                            <span style={{ flex: "none", width: "54px", textAlign: "right" }}>
                              <span style={{ display: "block", fontSize: "14px", fontWeight: "700", color: r.ptColor }}>{r.pt}P</span>
                              <span style={{ display: "block", fontSize: "11px", color: "#8F8A7E" }}>{r.frac}</span>
                            </span>
                          </li>
                        </Fragment>
                      ))}
                    </ul>
                  </>
                ) : null}
                {' '}
                {v.wkIsTotal ? (
                  <>
                    <p style={{ margin: "0 0 12px", color: "#B9B3A5" }}>
                      {"확정하면 각 문파원 포인트에 더해지고, 합계 1~3위가 홈 화면 "}
                      <strong style={{ color: "#EDE6D6" }}>주간 MVP</strong>
                      에 올라갑니다. 레이드 버스 운행 포인트(기사 +1P)도 합계에 들어갑니다. 콘텐츠 점수는 참여 비율로 계산해 소수점 둘째 자리까지 표시합니다.
                    </p>
                    {' '}
                    <table className="at">
                      <thead>
                        <tr>
                          <th scope="col" style={{ width: "8%" }}>순위</th>
                          <th scope="col">문파원</th>
                          <th scope="col" style={{ textAlign: "right" }}>전투력</th>
                          {(v.wkContentHeads as any[]).map((h: any, i_h: number) => (
                            <Fragment key={i_h}>
                              <th scope="col" style={{ textAlign: "right" }}>{h}</th>
                            </Fragment>
                          ))}
                          <th scope="col" style={{ textAlign: "right" }}>버스 운행</th>
                          <th scope="col" style={{ textAlign: "right" }}>합계</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(v.wkTotalRows as any[]).map((r: any, i_r: number) => (
                          <Fragment key={i_r}>
                            <tr>
                              <td>
                                <span style={{ display: "inline-block", minWidth: "28px", height: "28px", lineHeight: "28px", textAlign: "center", borderRadius: "50%", fontFamily: 'var(--font)', fontWeight: "700", background: r.medalBg, color: r.medalFg }}>{r.place}</span>
                              </td>
                              <th scope="row" style={{ fontWeight: "700" }}>
                                {r.name}{" "}
                                <span style={{ fontSize: "12px", color: r.rankColor }}>{r.rank}</span>
                                {r.unreg ? <span style={{ display: "inline-block", marginLeft: "6px", padding: "1px 7px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", verticalAlign: "2px", background: "#1C2236", color: "#8FA8FF", border: "1px solid #34406A", whiteSpace: "nowrap" }}>미가입</span> : null}
                              </th>
                              <td style={{ textAlign: "right", color: "#B9B3A5" }}>{r.powerPt}</td>
                              {(r.cells as any[]).map((c: any, i_c: number) => (
                                <Fragment key={i_c}>
                                  <td style={{ textAlign: "right", color: c.fg }}>{c.v}</td>
                                </Fragment>
                              ))}
                              <td style={{ textAlign: "right", color: "#B9B3A5" }}>{r.bus}</td>
                              <td style={{ textAlign: "right", fontFamily: 'var(--font)', fontSize: "18px", fontWeight: "700", color: "#F2B84B" }}>{r.total}P</td>
                            </tr>
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                  </>
                ) : null}
              </>
            ) : null}
            {' '}
            {v.tabPart ? <PartTab v={v} mobile={mobile} /> : null}
            {v.tabPoint ? (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "28px" : "40px", alignItems: "flex-start" }}>
                  <form style={{ flex: "1 1 360px", minWidth: "0", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: mobile ? "16px" : "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
                    <h2 style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "22px" }}>포인트 수동 조정</h2>
                    {' '}
                    <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                      대상 문파원
                      <select value={v.pf.accountId} onChange={(e) => v.setPf("accountId", e.target.value)} style={{ height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }}>
                        <option value="">문파원 선택</option>
                        <optgroup label="가입">
                          {(v.pointMembers as any[]).map((m: any) => <option key={m.id} value={m.id}>{m.label}</option>)}
                        </optgroup>
                        {(v.pointUnreg as any[]).length ? (
                          <optgroup label="미가입">
                            {(v.pointUnreg as any[]).map((m: any) => <option key={m.id} value={m.id}>{m.label}</option>)}
                          </optgroup>
                        ) : null}
                      </select>
                      <span style={{ fontSize: "12px", color: "#8F8A7E" }}>미가입 캐릭터에 준 포인트는 가입 후 기록 매칭으로 연결하면 그대로 이어받아요.</span>
                    </label>
                    {' '}
                    <div style={{ display: "flex", gap: "12px" }}>
                      <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5", flex: mobile ? "0 0 108px" : "0 0 120px" }}>
                        구분
                        <select value={v.pf.sign} onChange={(e) => v.setPf("sign", e.target.value)} style={{ height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }}>
                          <option value="+">지급 (+)</option>
                          <option value="-">차감 (−)</option>
                        </select>
                      </label>
                      {' '}
                      <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5", flex: "1", minWidth: "0" }}>
                        포인트
                        <input type="number" min="0.01" step="0.01" value={v.pf.amount} onChange={(e) => v.setPf("amount", e.target.value)} inputMode="decimal" style={{ width: "100%", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                      </label>
                    </div>
                    {' '}
                    <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                      사유 *
                      <input type="text" maxLength={200} value={v.pf.reason} onChange={(e) => v.setPf("reason", e.target.value)} placeholder="예: 이벤트 보상, 운행 기록 누락 보정" style={{ height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                    </label>
                    {' '}
                    <button type="button" onClick={v.applyPoint} disabled={v.busy} style={{ minHeight: "44px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>적용</button>
                  </form>
                  {' '}
                  <section style={{ flex: "999 1 520px", minWidth: "0" }}>
                    <h2 style={{ margin: "0 0 8px", fontFamily: 'var(--font)', fontSize: "22px", borderBottom: "2px solid #EDE6D6", paddingBottom: "10px" }}>최근 포인트 변동</h2>
                    {v.plogEmpty ? <p style={{ margin: "0", color: "#8F8A7E" }}>아직 변동 기록이 없습니다.</p> : null}
                    {' '}
                    {(v.plog as any[]).map((l: any, i_l: number) => (
                      <Fragment key={i_l}>
                        <div style={{ display: "flex", flexWrap: mobile ? "wrap" : "nowrap", gap: mobile ? "2px 10px" : "16px", alignItems: "baseline", padding: "12px 0", borderBottom: "1px solid #2A2E3A", fontSize: mobile ? "13px" : "14px" }}>
                          <span style={{ flex: "none", width: mobile ? "40px" : "48px", color: "#8F8A7E" }}>{l.date}</span>
                          {' '}
                          <span style={{ flex: "none", width: mobile ? (l.unreg ? "auto" : "72px") : "150px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.who}{l.unreg ? <span style={{ display: "inline-block", marginLeft: "6px", padding: "1px 7px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", verticalAlign: "2px", background: "#1C2236", color: "#8FA8FF", border: "1px solid #34406A", whiteSpace: "nowrap" }}>미가입</span> : null}</span>
                          {' '}
                          <span style={{ flex: "1", minWidth: mobile ? "120px" : "0", color: "#B9B3A5" }}>{l.text}</span>
                          {' '}
                          <span style={{ flex: "none", width: mobile ? "auto" : "64px", textAlign: "right", fontWeight: "700", color: l.color }}>{l.delta}</span>
                        </div>
                      </Fragment>
                    ))}
                  </section>
                </div>
              </>
            ) : null}
          </>
        ) : null}
      </main>
      {' '}
      <Footer />
    </div>
  );
}
