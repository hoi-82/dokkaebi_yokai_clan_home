// 디자인 시안(Admin.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';

export default function AdminView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: "'Noto Sans KR', sans-serif", fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="관리" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>ADMIN · 문주 · 부문주 · 관리자</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>문파 관리</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>전투력 동기화와 기록 매칭, 문파원 도술 현황, 가입 승인, 권한과 포인트 관리를 합니다.</p>
        </div>
      </section>
      {' '}
      <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        {v.denied ? (
          <>
            <div style={{ maxWidth: "520px", margin: "40px auto", textAlign: "center", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "12px", padding: "48px 32px" }}>
              <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "24px", fontWeight: "700", marginBottom: "8px" }}>접근 권한이 없습니다</div>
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
            <div role="tablist" aria-label="관리 메뉴" style={{ display: "flex", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid #2A2E3A", marginBottom: "32px" }}>
              {(v.tabs as any[]).map((t: any, i_t: number) => (
                <Fragment key={i_t}>
                  <button type="button" role="tab" aria-selected={t.selected} onClick={t.pick} style={{ minHeight: "52px", padding: "0 24px", marginBottom: "-1px", background: "transparent", border: "0", borderBottom: `3px solid ${t.line}`, color: t.fg, fontSize: "17px", fontWeight: t.weight, cursor: "pointer" }}>
                    {t.label}{" "}
                    <span style={{ fontSize: "13px", color: "#F2B84B" }}>{t.badge}</span>
                  </button>
                </Fragment>
              ))}
            </div>
            {' '}
            {v.tabApply ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {v.appsEmpty ? <p style={{ margin: "0", padding: "40px 0", textAlign: "center", color: "#8F8A7E" }}>대기 중인 가입 신청이 없습니다.</p> : null}
                  {(v.apps as any[]).map((a: any, i_a: number) => (
                    <Fragment key={i_a}>
                      <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px", display: "flex", flexWrap: "wrap", gap: "16px 32px", alignItems: "center" }}>
                        <div style={{ flex: "1 1 260px", minWidth: "0", display: "flex", alignItems: "center", gap: "14px" }}>
                          <span aria-hidden="true" style={{ flex: "none", width: "44px", height: "44px", borderRadius: "50%", background: "#5865F2", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="22" height="17" viewBox="0 0 127.14 96.36" aria-hidden="true" fill="currentColor" style={{ flex: "none" }}>
                              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"></path>
                            </svg>
                          </span>
                          {' '}
                          <div style={{ minWidth: "0" }}>
                            <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "20px", fontWeight: "700" }}>{a.name}</div>
                            {' '}
                            <div style={{ fontSize: "14px", color: "#8F8A7E" }}>{"디스코드 "}{a.discord}{" · 신청 "}{a.date}</div>
                          </div>
                        </div>
                        {' '}
                        <div style={{ flex: "none", width: "140px" }}>
                          <div style={{ fontSize: "12px", color: "#8F8A7E" }}>전투력</div>
                          <div style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: "700", fontSize: "18px" }}>{a.power}</div>
                        </div>
                        {' '}
                        <div style={{ flex: "1 1 260px", minWidth: "0", fontSize: "14px", color: "#B9B3A5" }}>
                          <div style={{ fontSize: "12px", color: "#8F8A7E" }}>접속 · 가입 동기</div>
                          {a.times}{" · "}{a.msg}
                        </div>
                        {' '}
                        <div style={{ flex: "none", display: "flex", gap: "8px", alignItems: "center" }}>
                          {a.pending ? (
                            <>
                              <button type="button" onClick={a.reject} style={{ minHeight: "44px", padding: "0 16px", background: "transparent", border: "1px solid #E2604E", borderRadius: "6px", color: "#E2604E", fontWeight: "700", cursor: "pointer" }}>거절</button>
                              {' '}
                              <button type="button" onClick={a.approve} style={{ minHeight: "44px", padding: "0 20px", background: "#F2B84B", border: "0", borderRadius: "6px", color: "#101218", fontWeight: "700", cursor: "pointer" }}>승인</button>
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
            {v.tabSync ? (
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
                      <span style={{ fontSize: "14px", color: "#B9B3A5" }}>여러 장을 한 번에 끌어다 놓거나 눌러서 고르세요</span>
                      {' '}
                      <span style={{ fontSize: "12px", color: "#8F8A7E" }}>스크롤하며 찍은 겹치는 캡처도 괜찮습니다 · 중복은 자동으로 합칩니다</span>
                    </label>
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
                                  <strong style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "16px" }}>{r.power}</strong>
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
            {v.tabMatch ? (
              <>
                <p style={{ margin: "0 0 24px", color: "#B9B3A5", maxWidth: "760px" }}>
                  동기화로 쌓인 게임 캐릭터 기록 중 회원 계정과 아직 연결되지 않은 기록입니다. 회원 가입 때 적은 닉네임이 기록과 똑같으면 자동으로 연결되고, 그렇지 않으면 여기서 직접 연결하거나 다른 기록과 합칩니다.
                </p>
                {' '}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start" }}>
                  <section style={{ flex: "999 1 560px", minWidth: "0" }}>
                    <h2 style={{ margin: "0 0 8px", fontFamily: "'Noto Serif KR', serif", fontSize: "22px", borderBottom: "2px solid #EDE6D6", paddingBottom: "10px" }}>
                      {"미연결 게임 기록 "}
                      <span style={{ fontSize: "14px", color: "#8F8A7E", fontWeight: "500" }}>{v.unlinkedCount}건</span>
                    </h2>
                    {' '}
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
            {v.tabSkill ? (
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
                      <p style={{ margin: "0", color: "#B9B3A5", maxWidth: "620px" }}>
                        문파원별 12계열 레벨(0~50)입니다. 칸 아래 숫자는 그 계열에서 가진 일반 도술 수입니다. 궁극기는 돌파가 없어 도술 현황에서 뺐습니다.
                      </p>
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
                          <span>계열 레벨</span>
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
                                  <Link to="/me">{m.name}</Link>
                                  <div style={{ fontSize: "12px", color: "#8F8A7E", fontWeight: "400" }}>{m.power}</div>
                                </th>
                                {(m.cells as any[]).map((c: any, i_c: number) => (
                                  <Fragment key={i_c}>
                                    <td style={{ textAlign: "center", background: c.colBg, borderLeft: c.sep }}>
                                      <span title={c.tip} style={{ display: "block", padding: "4px 0", borderRadius: "4px", fontWeight: "700", fontSize: "14px", background: c.bg, color: c.fg }}>{c.text}</span>
                                      <span style={{ display: "block", fontSize: "11px", color: "#8F8A7E", marginTop: "2px" }}>{c.sub}</span>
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
                    {' '}
                    <p style={{ margin: "12px 0 0", fontSize: "13px", color: "#8F8A7E" }}>
                      평균은 레벨을 올린 문파원만 셉니다. 30일 넘게 갱신하지 않은 입력일은 붉게 표시합니다.
                    </p>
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
                        <h2 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontSize: "24px" }}>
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
                          <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "24px", fontWeight: "700", color: "#EDE6D6" }}>{v.typeOwners}명</div>
                        </div>
                        {' '}
                        <div>
                          평균 계열 Lv
                          <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "24px", fontWeight: "700", color: "#EDE6D6" }}>{v.typeAvgLv}</div>
                        </div>
                        {' '}
                        <div>
                          평균 돌파
                          <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "24px", fontWeight: "700", color: "#EDE6D6" }}>{v.typeAvgBt}</div>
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
                            <th scope="col" style={{ textAlign: "center", minWidth: "56px" }}>계열 Lv</th>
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
                                  <Link to="/me">{m.name}</Link>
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
                      이 계열 도술을 하나 이상 가진 문파원만 보여 줍니다{v.typeHidden}. 평균 돌파는 보유자 기준입니다. 문파원 값은 [예시 데이터]입니다.
                    </p>
                  </>
                ) : null}
              </>
            ) : null}
            {' '}
            {v.tabRole ? (
              <>
                <div style={{ overflowX: "auto" }}>
                  <table className="at">
                    <thead>
                      <tr>
                        <th scope="col" style={{ width: "30%" }}>닉네임</th>
                        <th scope="col" style={{ width: "20%", textAlign: "right" }}>전투력</th>
                        <th scope="col" style={{ width: "14%", textAlign: "right" }}>포인트</th>
                        <th scope="col" style={{ width: "36%" }}>권한</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(v.members as any[]).map((m: any, i_m: number) => (
                        <Fragment key={i_m}>
                          <tr>
                            <th scope="row" style={{ fontWeight: "700" }}>{m.name}</th>
                            <td style={{ textAlign: "right", fontFamily: "'Noto Serif KR', serif", fontWeight: "700" }}>{m.power}</td>
                            <td style={{ textAlign: "right", color: "#F2B84B", fontWeight: "700" }}>{m.points}P</td>
                            <td>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                {(m.opts as any[]).map((o: any, i_o: number) => (
                                  <Fragment key={i_o}>
                                    <button type="button" onClick={o.pick} aria-pressed={o.on} style={{ minHeight: "36px", padding: "0 12px", borderRadius: "18px", fontSize: "13px", fontWeight: "700", cursor: "pointer", border: `1px solid ${o.border}`, background: o.bg, color: o.fg }}>{o.label}</button>
                                  </Fragment>
                                ))}
                              </div>
                            </td>
                          </tr>
                        </Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
                {' '}
                <p style={{ margin: "16px 0 0", fontSize: "13px", color: "#8F8A7E" }}>관리자(SUPER)는 이 화면에서 줄 수 없습니다. 데이터베이스에서 직접 지정합니다.</p>
              </>
            ) : null}
            {' '}
            {v.tabWeekly ? (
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
                    <button type="button" aria-label="다음 주" onClick={v.nextWeek} disabled={v.atLatest} style={{ width: "40px", height: "40px", background: "transparent", border: "1px solid #2A2E3A", borderRadius: "6px", color: "#4A5062", cursor: "default" }}>
                      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3 L11 8 L6 13"></path></svg>
                    </button>
                  </div>
                  {' '}
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                      {"지급 예정 "}
                      <strong style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "22px", color: "#F2B84B" }}>{v.wkGrand}P</strong>
                      {" · "}{v.wkMemberCount}명
                    </span>
                    {' '}
                    <button type="button" onClick={v.confirmWeek} disabled={v.wkLocked} style={{ minHeight: "44px", padding: "0 20px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>{v.confirmLabel}</button>
                  </div>
                </div>
                {' '}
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
                        {"마지막 전투력 동기화 "}
                        <strong style={{ color: "#EDE6D6" }}>[12.09 22:10]</strong>
                        {" 순위로 자동 계산합니다."}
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
                              <td style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: "700", color: "#8F8A7E", borderTop: `2px solid ${r.sep}` }}>{r.place}</td>
                              <th scope="row" style={{ fontWeight: "700", borderTop: `2px solid ${r.sep}` }}>
                                {r.name}{" "}
                                <span style={{ fontSize: "12px", fontWeight: "700", color: r.rankColor }}>{r.rank}</span>
                              </th>
                              <td style={{ textAlign: "right", fontFamily: "'Noto Serif KR', serif", borderTop: `2px solid ${r.sep}` }}>{r.power}</td>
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
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div>
                        <h2 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontSize: "22px" }}>
                          {v.wkC.name}{" "}
                          <span style={{ fontFamily: "'Noto Sans KR', sans-serif", fontSize: "14px", fontWeight: "500", color: "#8F8A7E" }}>{"참여 "}{v.wkC.p}P · 미참여 0P</span>
                        </h2>
                        {' '}
                        <p style={{ margin: "2px 0 0", fontSize: "14px", color: "#B9B3A5" }}>
                          {"기본은 모두 참여입니다. 참여하지 않은 문파원만 눌러 "}
                          <strong style={{ color: "#EDE6D6" }}>미참여</strong>
                          로 바꾸세요.
                        </p>
                      </div>
                      {' '}
                      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                        <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                          {"참여 "}
                          <strong style={{ color: "#4FC1A6" }}>{v.wkC.inCount}명</strong>
                          {" · 미참여 "}
                          <strong style={{ color: "#E2604E" }}>{v.wkC.outCount}명</strong>
                          {" · 지급 "}
                          <strong style={{ color: "#F2B84B" }}>{v.wkC.sum}P</strong>
                        </span>
                        {' '}
                        <button type="button" onClick={v.wkC.resetAll} style={{ minHeight: "40px", padding: "0 14px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>모두 참여로</button>
                      </div>
                    </div>
                    {' '}
                    <ul style={{ listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "8px" }}>
                      {(v.wkC.rows as any[]).map((r: any, i_r: number) => (
                        <Fragment key={i_r}>
                          <li>
                            <button type="button" role="switch" aria-checked={r.checked} onClick={r.toggle} aria-label={r.label} style={{ width: "100%", minHeight: "52px", display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", boxSizing: "border-box", background: r.bg, border: `1px solid ${r.border}`, borderRadius: "8px", color: r.fg, textAlign: "left", cursor: "pointer" }}>
                              <span style={{ flex: "1", minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: "700" }}>
                                {r.name}{" "}
                                <span style={{ fontSize: "12px", color: r.rankColor }}>{r.rank}</span>
                              </span>
                              {' '}
                              <span style={{ flex: "none", fontSize: "13px", fontWeight: "700", color: r.ptColor, width: "32px", textAlign: "right" }}>{r.pt}P</span>
                              {' '}
                              <span aria-hidden="true" style={{ flex: "none", position: "relative", width: "40px", height: "22px", borderRadius: "11px", background: r.track }}>
                                <span style={{ position: "absolute", top: "3px", left: `${r.knob}px`, width: "16px", height: "16px", borderRadius: "50%", background: "#EDE6D6" }}></span>
                              </span>
                              {' '}
                              <span style={{ flex: "none", width: "40px", fontSize: "13px", color: r.stateColor }}>{r.state}</span>
                            </button>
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
                      에 올라갑니다. 레이드 버스 운행 포인트(기사 +1P)도 합계에 들어갑니다.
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
                                <span style={{ display: "inline-block", minWidth: "28px", height: "28px", lineHeight: "28px", textAlign: "center", borderRadius: "50%", fontFamily: "'Noto Serif KR', serif", fontWeight: "700", background: r.medalBg, color: r.medalFg }}>{r.place}</span>
                              </td>
                              <th scope="row" style={{ fontWeight: "700" }}>
                                {r.name}{" "}
                                <span style={{ fontSize: "12px", color: r.rankColor }}>{r.rank}</span>
                              </th>
                              <td style={{ textAlign: "right", color: "#B9B3A5" }}>{r.powerPt}</td>
                              {(r.cells as any[]).map((c: any, i_c: number) => (
                                <Fragment key={i_c}>
                                  <td style={{ textAlign: "right", color: c.fg }}>{c.v}</td>
                                </Fragment>
                              ))}
                              <td style={{ textAlign: "right", color: "#B9B3A5" }}>{r.bus}</td>
                              <td style={{ textAlign: "right", fontFamily: "'Noto Serif KR', serif", fontSize: "18px", fontWeight: "700", color: "#F2B84B" }}>{r.total}P</td>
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
            {v.tabPoint ? (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "flex-start" }}>
                  <form style={{ flex: "1 1 360px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
                    <h2 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontSize: "22px" }}>포인트 수동 조정</h2>
                    {' '}
                    <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                      대상 문파원
                      <select value={v.pf.accountId} onChange={(e) => v.setPf("accountId", e.target.value)} style={{ height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }}>
                        <option value="">문파원 선택</option>
                        {(v.pointMembers as any[]).map((m: any) => <option key={m.id} value={m.id}>{m.label}</option>)}
                      </select>
                    </label>
                    {' '}
                    <div style={{ display: "flex", gap: "12px" }}>
                      <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5", flex: "0 0 120px" }}>
                        구분
                        <select value={v.pf.sign} onChange={(e) => v.setPf("sign", e.target.value)} style={{ height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }}>
                          <option value="+">지급 (+)</option>
                          <option value="-">차감 (−)</option>
                        </select>
                      </label>
                      {' '}
                      <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5", flex: "1" }}>
                        포인트
                        <input type="number" min="1" value={v.pf.amount} onChange={(e) => v.setPf("amount", e.target.value)} style={{ height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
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
                    <h2 style={{ margin: "0 0 8px", fontFamily: "'Noto Serif KR', serif", fontSize: "22px", borderBottom: "2px solid #EDE6D6", paddingBottom: "10px" }}>최근 포인트 변동</h2>
                    {' '}
                    {v.plogEmpty ? <p style={{ margin: "0", color: "#8F8A7E" }}>아직 변동 기록이 없습니다.</p> : null}
                    {(v.plog as any[]).map((l: any, i_l: number) => (
                      <Fragment key={i_l}>
                        <div style={{ display: "flex", gap: "16px", alignItems: "baseline", padding: "12px 0", borderBottom: "1px solid #2A2E3A", fontSize: "14px" }}>
                          <span style={{ flex: "none", width: "48px", color: "#8F8A7E" }}>{l.date}</span>
                          {' '}
                          <span style={{ flex: "none", width: "96px", fontWeight: "700" }}>{l.who}</span>
                          {' '}
                          <span style={{ flex: "1", minWidth: "0", color: "#B9B3A5" }}>{l.text}</span>
                          {' '}
                          <span style={{ flex: "none", width: "48px", textAlign: "right", fontWeight: "700", color: l.color }}>{l.delta}</span>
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
