// 디자인 시안(Board.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import Footer from '../components/Footer';
import Header from '../components/Header';

export default function BoardView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: "'Noto Sans KR', sans-serif", fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="게시판" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>BOARD · 공지 포함</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>게시판</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>공지와 문파원 글을 한곳에서 봅니다. 공지는 항상 맨 위에 고정됩니다. 글쓰기는 문주 · 부문주 · 관리자만 할 수 있습니다.</p>
        </div>
      </section>
      {' '}
      <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        {v.showList ? (
          <>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {(v.tabs as any[]).map((t: any, i_t: number) => (
                  <Fragment key={i_t}>
                    <button type="button" onClick={t.pick} style={{ minHeight: "40px", padding: "0 16px", borderRadius: "20px", fontSize: "14px", cursor: "pointer", border: `1px solid ${t.border}`, background: t.bg, color: t.fg }}>{t.label}</button>
                  </Fragment>
                ))}
              </div>
              {' '}
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <label htmlFor="bq" style={{ fontSize: "14px", color: "#8F8A7E" }}>검색</label>
                {' '}
                <input id="bq" type="search" value={v.q} onChange={v.setQ} placeholder="제목, 작성자" style={{ width: "200px", height: "40px", boxSizing: "border-box", padding: "0 12px", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                {' '}
                {v.isAdmin ? (
                  <>
                    <button type="button" onClick={v.toggleWrite} style={{ height: "40px", padding: "0 18px", background: "#F2B84B", color: "#101218", fontWeight: "700", border: "0", borderRadius: "6px", fontSize: "14px", cursor: "pointer" }}>{v.writeLabel}</button>
                  </>
                ) : null}
              </div>
            </div>
            {' '}
            {v.writing ? (
              <>
                <form style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "24px", marginBottom: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                    <label style={{ flex: "0 1 160px", display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                      분류
                      <select value={v.form.category} onChange={v.setCategory} style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", height: "44px" }}>
                        <option>공지</option>
                        <option>자유</option>
                        <option>공략</option>
                        <option>질문</option>
                        <option>스크린샷</option>
                      </select>
                    </label>
                    {' '}
                    <label style={{ flex: "1 1 360px", display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                      제목
                      <input type="text" value={v.form.title} onChange={v.setTitle} maxLength={200} placeholder="제목을 입력하세요" style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", height: "44px" }} />
                    </label>
                  </div>
                  {' '}
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#B9B3A5", minHeight: "32px" }}>
                    <input type="checkbox" checked={v.form.pinned} onChange={v.setPinned} style={{ width: "18px", height: "18px", accentColor: "#F2B84B" }} />
                    맨 위에 고정 (공지)
                  </label>
                  {' '}
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    내용
                    <textarea rows={8} value={v.form.body} onChange={v.setBody} placeholder="내용을 입력하세요" style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", resize: "vertical" }} />
                  </label>
                  {' '}
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button type="button" onClick={v.toggleWrite} style={{ minHeight: "40px", padding: "0 16px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>취소</button>
                    {' '}
                    <button type="button" onClick={v.submitPost} style={{ minHeight: "40px", padding: "0 24px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>{v.submitLabel}</button>
                  </div>
                </form>
              </>
            ) : null}
            {' '}
            <div style={{ overflowX: "auto" }}>
              <table className="bt">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: "8%" }}>번호</th>
                    <th scope="col" style={{ width: "10%" }}>분류</th>
                    <th scope="col" style={{ width: "46%" }}>제목</th>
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
                        <td>
                          <span style={{ fontSize: "13px", fontWeight: "700", color: r.color }}>{r.cat}</span>
                        </td>
                        <th scope="row" style={{ fontWeight: r.weight }}>
                          <button type="button" onClick={r.open} style={{ padding: "0", border: "0", background: "transparent", color: "#EDE6D6", fontSize: "16px", fontWeight: "inherit", textAlign: "left", cursor: "pointer" }}>{r.title}</button>
                          {' '}
                          <span style={{ fontSize: "13px", color: "#F2B84B", fontWeight: "700" }}>{r.cmt}</span>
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
            {v.empty ? <p style={{ margin: "0", padding: "48px 0", textAlign: "center", color: "#8F8A7E" }}>글이 없습니다.</p> : null}
            <nav aria-label="페이지" style={{ display: "flex", justifyContent: "center", gap: "4px", marginTop: "32px" }}>
              <button type="button" onClick={v.prevPage} disabled={v.atFirst} aria-label="이전 페이지" style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", color: "#8F8A7E", background: "transparent", border: "0", cursor: "pointer", fontSize: "18px" }}>‹</button>
              {(v.pages as any[]).map((pg: any) => (
                <button key={pg.n} type="button" onClick={pg.pick} aria-current={pg.on ? "page" : undefined} style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", background: pg.on ? "#EDE6D6" : "transparent", color: pg.on ? "#101218" : "#EDE6D6", borderRadius: "6px", fontWeight: pg.on ? "700" : "400", border: "0", cursor: "pointer", font: "inherit" }}>{pg.n}</button>
              ))}
              <button type="button" onClick={v.nextPage} disabled={v.atLast} aria-label="다음 페이지" style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", color: "#8F8A7E", background: "transparent", border: "0", cursor: "pointer", fontSize: "18px" }}>›</button>
            </nav>
          </>
        ) : null}
        {' '}
        {v.showDetail ? (
          <>
            <article style={{ maxWidth: "860px" }}>
              <button type="button" onClick={v.back} style={{ minHeight: "40px", padding: "0 16px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer", marginBottom: "24px" }}>← 목록으로</button>
              {' '}
              <div style={{ borderTop: "2px solid #EDE6D6", borderBottom: "1px solid #2A2E3A", padding: "24px 0", display: "flex", flexDirection: "column", gap: "10px" }}>
                <span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", color: v.cur.color, border: `1px solid ${v.cur.color}`, borderRadius: "4px", padding: "2px 10px" }}>{v.cur.cat}</span>
                {' '}
                <h2 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontSize: "30px", lineHeight: "1.35" }}>{v.cur.title}</h2>
                {' '}
                <div style={{ fontSize: "14px", color: "#8F8A7E" }}>{v.cur.author}{" · "}{v.cur.date}{" · 조회 "}{v.cur.views}</div>
              </div>
              {' '}
              <div style={{ padding: "32px 0", color: "#D6D0C2", whiteSpace: "pre-line", minHeight: "200px", overflowWrap: "anywhere" }}>{v.cur.body}</div>
              {' '}
              {v.isAdmin ? (
                <>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", borderTop: "1px solid #2A2E3A", paddingTop: "20px" }}>
                    <button type="button" onClick={v.editPost} style={{ minHeight: "40px", padding: "0 16px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>수정</button>
                    {' '}
                    <button type="button" onClick={v.deletePost} style={{ minHeight: "40px", padding: "0 16px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", fontSize: "14px", cursor: "pointer", borderColor: "#E2604E", color: "#E2604E" }}>삭제</button>
                  </div>
                </>
              ) : null}
              <section style={{ marginTop: "32px" }}>
                <h3 style={{ margin: "0 0 8px", fontSize: "16px" }}>{"댓글 "}<span style={{ color: "#F2B84B" }}>{v.cur.comments.length}</span></h3>
                {(v.cur.comments as any[]).map((c: any) => (
                  <div key={c.id} style={{ display: "flex", gap: "12px", padding: "12px 0", borderTop: "1px solid #2A2E3A", fontSize: "15px" }}>
                    <strong style={{ flex: "none", minWidth: "80px" }}>{c.author}</strong>
                    <span style={{ flex: "1", whiteSpace: "pre-line", color: "#D6D0C2", overflowWrap: "anywhere" }}>{c.body}</span>
                    <span style={{ flex: "none", fontSize: "13px", color: "#8F8A7E" }}>{c.date}</span>
                    {v.isAdmin ? <button type="button" onClick={c.remove} style={{ flex: "none", padding: "0", background: "none", border: "0", color: "#E2604E", fontSize: "13px", cursor: "pointer" }}>삭제</button> : null}
                  </div>
                ))}
                {v.isAdmin ? (
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <input value={v.comment} onChange={v.setComment} maxLength={2000} placeholder="댓글을 입력하세요" style={{ flex: "1", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                    <button type="button" onClick={v.addComment} style={{ minHeight: "44px", padding: "0 20px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>등록</button>
                  </div>
                ) : v.cur.comments.length === 0 ? <p style={{ margin: "0", padding: "12px 0", borderTop: "1px solid #2A2E3A", fontSize: "14px", color: "#8F8A7E" }}>댓글이 없습니다.</p> : null}
              </section>
            </article>
          </>
        ) : null}
      </main>
      {' '}
      <Footer />
    </div>
  );
}
