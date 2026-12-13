// 디자인 시안(Board.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useMobile } from '../lib/useMobile';

export default function BoardView({ v }: { v: any }) {
  const mobile = useMobile();
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="공지사항" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div className="m-head" style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p className="eb" style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>NOTICE</p>
          {' '}
          <h1 style={{ margin: "0", fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>공지사항</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>운영진이 올리는 공지만 모아 둡니다. 공지는 문주 · 부문주 · 관리자만 쓸 수 있고, 중요한 공지는 홈 화면에 팝업으로 띄웁니다.</p>
        </div>
      </section>
      {' '}
      <main className="m-main" style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        {v.showList ? (
          <>
            {v.isAdmin ? (
              <>
                <section aria-labelledby="pop-now" style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "8px" : "12px 24px", alignItems: "center", padding: mobile ? "12px 14px" : "16px 20px", marginBottom: mobile ? "16px" : "24px", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "10px" }}>
                  <h2 id="pop-now" style={{ margin: "0", fontSize: "15px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#F2B84B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="5" width="18" height="14" rx="2"></rect>
                      <rect x="7" y="9" width="10" height="7" rx="1"></rect>
                    </svg>
                    {"지금 홈 화면 팝업 "}
                    <span style={{ fontWeight: "500", color: "#8F8A7E" }}>{v.popCount}개</span>
                  </h2>
                  {' '}
                  <div style={{ flex: mobile ? "1 1 100%" : "1", minWidth: "0", display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {(v.popNow as any[]).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "6px 6px 6px 12px", borderRadius: "999px", background: "#101218", border: "1px solid #3A3F4D", fontSize: "13px" }}>
                          <span style={{ fontWeight: "700", color: p.color }}>{p.tag}</span>
                          <span style={{ maxWidth: mobile ? "150px" : "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</span>
                          <span style={{ color: "#8F8A7E" }}>~{p.until}</span>
                          {' '}
                          <button type="button" onClick={p.off} aria-label={`${p.title} 팝업 내리기`} style={{ minHeight: "28px", padding: "0 10px", border: "0", borderRadius: "999px", background: "#2A2E3A", color: "#EDE6D6", fontSize: "12px", cursor: "pointer" }}>내리기</button>
                        </span>
                      </Fragment>
                    ))}
                    {' '}
                    {v.popNone ? (
                      <>
                        <span style={{ fontSize: "13px", color: "#8F8A7E" }}>띄운 팝업이 없어요. 공지를 쓸 때 ‘홈 화면 팝업으로 띄우기’를 켜세요.</span>
                      </>
                    ) : null}
                  </div>
                  {' '}
                  {!mobile ? <span style={{ fontSize: "12px", color: "#8F8A7E" }}>여러 개면 최신 순으로 넘겨 봅니다</span> : null}
                </section>
              </>
            ) : null}
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: mobile ? "10px" : "16px", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                {"전체 "}
                <strong style={{ color: "#EDE6D6" }}>{v.total}</strong>
                개
              </span>
              {' '}
              <div style={{ display: "flex", gap: "8px", alignItems: "center", width: mobile ? "100%" : undefined }}>
                <label htmlFor="bq" style={mobile ? { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" } : { fontSize: "14px", color: "#8F8A7E" }}>검색</label>
                {' '}
                <input id="bq" type="search" placeholder={mobile ? "제목, 내용 검색" : "제목, 내용"} value={v.q} onChange={v.setQ} style={{ width: mobile ? "auto" : "220px", flex: mobile ? "1" : undefined, minWidth: "0", height: mobile ? "44px" : "40px", fontSize: mobile ? "16px" : undefined, boxSizing: "border-box", padding: "0 12px", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                {' '}
                {v.isAdmin ? (
                  <>
                    <button type="button" onClick={v.toggleWrite} style={{ flex: "none", whiteSpace: "nowrap", height: mobile ? "44px" : "40px", padding: mobile ? "0 14px" : "0 18px", background: "#F2B84B", color: "#101218", fontWeight: "700", border: "0", borderRadius: "6px", fontSize: "14px", cursor: "pointer" }}>{v.writeLabel}</button>
                  </>
                ) : null}
              </div>
            </div>
            {' '}
            {v.writing ? (
              <>
                <form aria-label={v.formLabel} onSubmit={v.submitPost} style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: mobile ? "16px" : "24px", marginBottom: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                    <label style={{ flex: "0 1 140px", display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                      말머리
                      <select className="fi" value={v.form.category} onChange={v.setCategory}>
                        <option>공지</option>
                        <option>필독</option>
                        <option>이벤트</option>
                      </select>
                    </label>
                    {' '}
                    <label style={{ flex: "1 1 360px", display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                      제목
                      <input className="fi" type="text" placeholder="제목을 입력하세요" maxLength={200} value={v.form.title} onChange={v.setTitle} />
                    </label>
                  </div>
                  {' '}
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    내용
                    <textarea rows={7} placeholder="내용을 입력하세요" value={v.form.body} onChange={v.setBody} style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", resize: "vertical" }} />
                  </label>
                  {' '}
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <span style={{ fontSize: "14px", color: "#B9B3A5" }}>
                      {"이미지 "}
                      <span style={{ color: "#8F8A7E" }}>· 선택</span>
                    </span>
                    {' '}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "stretch" }}>
                      {(v.imgs as any[]).map((m: any, i_m: number) => (
                        <Fragment key={i_m}>
                          <div style={{ position: "relative", width: "120px", height: "90px", borderRadius: "6px", overflow: "hidden", background: "#2A2E3A" }}>
                            {m.hasUrl ? (
                              <>
                                <img src={m.url} alt={m.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                              </>
                            ) : null}
                            {' '}
                            {m.noUrl ? (
                              <>
                                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: "#8F8A7E" }}>{m.name}</div>
                              </>
                            ) : null}
                            {' '}
                            <button type="button" onClick={m.remove} aria-label={`${m.name} 빼기`} style={{ position: "absolute", top: "4px", right: "4px", width: "24px", height: "24px", padding: "0", border: "0", borderRadius: "50%", background: "rgba(16,18,24,0.8)", color: "#EDE6D6", cursor: "pointer" }}>×</button>
                          </div>
                        </Fragment>
                      ))}
                      {' '}
                      <label onDragOver={v.dragOver} onDragLeave={v.dragLeave} onDrop={v.drop} style={{ position: "relative", flex: "1 1 280px", minHeight: "90px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4px", padding: "12px", border: `2px dashed ${v.dzBorder}`, borderRadius: "8px", background: v.dzBg, cursor: "pointer", textAlign: "center" }}>
                        <input type="file" accept="image/*" multiple onChange={v.pickFiles} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} />
                        {' '}
                        <strong style={{ fontSize: "14px" }}>이미지 넣기</strong>
                        {' '}
                        <span style={{ fontSize: "13px", color: "#B9B3A5" }}>
                          {"끌어다 놓기 · 눌러서 고르기 · "}
                          <kbd>Ctrl</kbd>
                          +
                          <kbd>V</kbd>
                          {" 붙여넣기"}
                        </span>
                      </label>
                      {' '}
                      <button type="button" onClick={v.clip} className="ob" style={{ minHeight: "90px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4px", width: "120px" }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="6" y="4" width="12" height="17" rx="2"></rect>
                          <path d="M9 4 V3 H15 V4"></path>
                          <path d="M9 11 H15 M9 15 H13"></path>
                        </svg>
                        <span style={{ fontSize: "13px" }}>
                          클립보드에서
                          <br />
                          붙여넣기
                        </span>
                      </button>
                    </div>
                    {' '}
                    {v.clipMsgOn ? (
                      <>
                        <p role="status" style={{ margin: "0", fontSize: "13px", color: "#F2B84B" }}>{v.clipMsg}</p>
                      </>
                    ) : null}
                  </div>
                  {' '}
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "16px", borderRadius: "8px", background: "#14161C", border: "1px solid #2A2E3A" }}>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "10px", fontSize: "14px", minHeight: "32px", cursor: "pointer" }}>
                      <input type="checkbox" checked={v.pinned} onChange={v.togglePin} style={{ width: "18px", height: "18px", accentColor: "#F2B84B" }} />
                      목록 맨 위에 고정
                    </label>
                    {' '}
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "10px", fontSize: "14px", minHeight: "32px", cursor: "pointer" }}>
                      <input type="checkbox" checked={v.popup} onChange={v.togglePop} style={{ width: "18px", height: "18px", accentColor: "#F2B84B" }} />
                      홈 화면 팝업으로 띄우기
                    </label>
                    {' '}
                    {v.popup ? (
                      <>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "flex-end", paddingLeft: mobile ? "0" : "28px" }}>
                          <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", color: "#B9B3A5" }}>
                            시작
                            <input className="fi" type="date" value={v.form.popupFrom} onChange={v.setPopFrom} style={{ width: mobile ? "140px" : "170px" }} />
                          </label>
                          {' '}
                          <span style={{ paddingBottom: "10px", color: "#8F8A7E" }}>~</span>
                          {' '}
                          <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", color: "#B9B3A5" }}>
                            끝
                            <input className="fi" type="date" value={v.form.popupUntil} min={v.form.popupFrom} onChange={v.setPopUntil} style={{ width: mobile ? "140px" : "170px" }} />
                          </label>
                          {' '}
                          <p style={{ margin: "0 0 10px", fontSize: "13px", color: "#8F8A7E" }}>기간이 끝나면 자동으로 내려갑니다. 문파원은 ‘오늘 하루 보지 않기’로 닫을 수 있어요.</p>
                        </div>
                      </>
                    ) : null}
                  </div>
                  {' '}
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button type="button" onClick={v.toggleWrite} className="ob">취소</button>
                    {' '}
                    <button type="submit" disabled={v.saving} style={{ minHeight: "40px", padding: "0 24px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>{v.submitLabel}</button>
                  </div>
                </form>
              </>
            ) : null}
            {' '}
            {mobile ? (
              <ul style={{ listStyle: "none", margin: "0", padding: "0", borderTop: "2px solid #EDE6D6" }}>
                {(v.rows as any[]).map((r: any, i_r: number) => (
                  <li key={i_r} style={{ borderBottom: "1px solid #2A2E3A", background: r.bg }}>
                    <button type="button" onClick={r.open} style={{ width: "100%", display: "flex", flexDirection: "column", gap: "4px", padding: "14px 4px", background: "transparent", border: "0", color: "#EDE6D6", textAlign: "left", cursor: "pointer" }}>
                      <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px" }}>
                        <span style={{ flex: "none", fontSize: "12px", fontWeight: "700", color: r.color, border: `1px solid ${r.color}`, borderRadius: "4px", padding: "0 6px" }}>{r.tag}</span>
                        {r.popOn ? <span style={{ fontSize: "12px", fontWeight: "700", color: "#101218", background: "#F2B84B", borderRadius: "999px", padding: "0 8px" }}>팝업 ~{r.until}</span> : null}
                        {r.hasImg ? <svg width="14" height="14" viewBox="0 0 24 24" role="img" aria-label="이미지 있음" fill="none" stroke="#8F8A7E" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"></rect><circle cx="9" cy="10" r="2"></circle><path d="M21 17 L15 11 L5 19"></path></svg> : null}
                      </span>
                      <span style={{ fontSize: "15px", fontWeight: r.weight, lineHeight: "1.45", wordBreak: "keep-all" }}>{r.title}</span>
                      <span style={{ fontSize: "12px", color: "#8F8A7E" }}>{r.author}{" · "}{r.date}{" · 조회 "}{r.views}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            <div style={{ overflowX: "auto", display: mobile ? "none" : "block" }}>
              <table className="bt">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: "8%" }}>번호</th>
                    <th scope="col" style={{ width: "56%" }}>제목</th>
                    <th scope="col" style={{ width: "14%" }}>작성자</th>
                    <th scope="col" style={{ width: "10%" }}>작성일</th>
                    <th scope="col" style={{ width: "12%", textAlign: "right" }}>조회</th>
                  </tr>
                </thead>
                <tbody>
                  {(v.rows as any[]).map((r: any, i_r: number) => (
                    <Fragment key={i_r}>
                      <tr style={{ background: r.bg }}>
                        <td style={{ fontSize: "14px", color: r.noColor, fontWeight: r.noWeight }}>{r.no}</td>
                        <th scope="row" style={{ fontWeight: r.weight }}>
                          <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                            <span style={{ flex: "none", fontSize: "12px", fontWeight: "700", color: r.color, border: `1px solid ${r.color}`, borderRadius: "4px", padding: "0 8px" }}>{r.tag}</span>
                            {' '}
                            <button type="button" onClick={r.open} style={{ padding: "0", border: "0", background: "transparent", color: "#EDE6D6", fontSize: "16px", fontWeight: "inherit", textAlign: "left", cursor: "pointer" }}>{r.title}</button>
                            {' '}
                            {r.popOn ? (
                              <>
                                <span style={{ fontSize: "12px", fontWeight: "700", color: "#101218", background: "#F2B84B", borderRadius: "999px", padding: "0 8px" }}>팝업 ~{r.until}</span>
                              </>
                            ) : null}
                            {' '}
                            {r.hasImg ? (
                              <>
                                <svg width="16" height="16" viewBox="0 0 24 24" role="img" aria-label="이미지 있음" fill="none" stroke="#8F8A7E" strokeWidth="1.8">
                                  <rect x="3" y="5" width="18" height="14" rx="2"></rect>
                                  <circle cx="9" cy="10" r="2"></circle>
                                  <path d="M21 17 L15 11 L5 19"></path>
                                </svg>
                              </>
                            ) : null}
                          </span>
                        </th>
                        <td style={{ fontSize: "14px", color: "#B9B3A5" }}>{r.author}</td>
                        <td style={{ fontSize: "14px", color: "#8F8A7E" }}>{r.date}</td>
                        <td style={{ fontSize: "14px", color: "#8F8A7E", textAlign: "right" }}>{r.views}</td>
                      </tr>
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            {' '}
            {v.empty ? <p style={{ margin: "0", padding: "48px 0", textAlign: "center", color: "#8F8A7E" }}>{v.emptyText}</p> : null}
            {v.showPager ? (
              <nav aria-label="페이지" style={{ display: "flex", justifyContent: "center", gap: "4px", marginTop: "32px" }}>
                <button type="button" onClick={v.prevPage} disabled={v.atFirst} aria-label="이전 페이지" style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", color: "#8F8A7E", background: "transparent", border: "0", cursor: "pointer" }}>‹</button>
                {(v.pages as any[]).map((p: any) => (
                  <button key={p.n} type="button" onClick={p.pick} aria-current={p.on ? "page" : undefined} style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", background: p.on ? "#EDE6D6" : "transparent", color: p.on ? "#101218" : "#EDE6D6", border: "0", borderRadius: "6px", fontWeight: p.on ? "700" : "400", cursor: "pointer" }}>{p.n}</button>
                ))}
                <button type="button" onClick={v.nextPage} disabled={v.atLast} aria-label="다음 페이지" style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", color: "#8F8A7E", background: "transparent", border: "0", cursor: "pointer" }}>›</button>
              </nav>
            ) : null}
          </>
        ) : null}
        {' '}
        {v.showDetail ? (
          <>
            <article style={{ maxWidth: "860px" }}>
              <button type="button" onClick={v.back} className="ob" style={{ marginBottom: mobile ? "16px" : "24px" }}>← 목록으로</button>
              {' '}
              <div style={{ borderTop: "2px solid #EDE6D6", borderBottom: "1px solid #2A2E3A", padding: mobile ? "16px 0" : "24px 0", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", color: v.cur.color, border: `1px solid ${v.cur.color}`, borderRadius: "4px", padding: "2px 10px" }}>{v.cur.tag}</span>
                  {' '}
                  {v.cur.popOn ? (
                    <>
                      <span style={{ fontSize: "12px", fontWeight: "700", color: "#101218", background: "#F2B84B", borderRadius: "999px", padding: "2px 10px" }}>홈 화면 팝업 중 · ~{v.cur.until}</span>
                    </>
                  ) : null}
                </div>
                {' '}
                <h2 style={{ margin: "0", fontSize: mobile ? "20px" : "30px", lineHeight: "1.35", wordBreak: "keep-all" }}>{v.cur.title}</h2>
                {' '}
                <div style={{ fontSize: "14px", color: "#8F8A7E" }}>{v.cur.author}{" · "}{v.cur.date}{" · 조회 "}{v.cur.views}</div>
              </div>
              {' '}
              <div style={{ padding: mobile ? "20px 0" : "32px 0", color: "#D6D0C2", whiteSpace: "pre-line", minHeight: mobile ? "120px" : "200px", fontSize: mobile ? "15px" : undefined, wordBreak: "break-word" }}>{v.cur.body}</div>
              {(v.cur.images as any[]).length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", paddingBottom: "32px" }}>
                  {(v.cur.images as any[]).map((src: string) => (
                    <img key={src} src={src} alt="" loading="lazy" style={{ display: "block", maxWidth: "100%", height: "auto", borderRadius: "8px" }} />
                  ))}
                </div>
              ) : null}
              {' '}
              {v.isAdmin ? (
                <>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: "8px", borderTop: "1px solid #2A2E3A", paddingTop: "20px" }}>
                    {v.cur.popOn ? (
                      <>
                        <button type="button" onClick={v.cur.off} className="ob">팝업 내리기</button>
                      </>
                    ) : null}
                    {' '}
                    <button type="button" onClick={v.editPost} className="ob">수정</button>
                    {' '}
                    <button type="button" onClick={v.deletePost} className="ob" style={{ borderColor: "#E2604E", color: "#E2604E" }}>삭제</button>
                  </div>
                </>
              ) : null}
            </article>
          </>
        ) : null}
      </main>
      {' '}
      <Footer />
    </div>
  );
}
