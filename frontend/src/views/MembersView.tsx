// 디자인 시안(Members.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';

export default function MembersView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: "'Noto Sans KR', sans-serif", fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="문파원" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>MEMBERS</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>문파원 명부</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>요괴 문파원의 전투력과 레이드 버스 포인트입니다.</p>
        </div>
      </section>
      {' '}
      <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "40px" }}>
          <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px" }}>
            <div style={{ fontSize: "13px", color: "#8F8A7E" }}>문파원</div>
            <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "30px", fontWeight: "700" }}>
              {v.count}
              <span style={{ fontSize: "15px", color: "#8F8A7E" }}>{" 명"}</span>
            </div>
          </div>
          {' '}
          <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px" }}>
            <div style={{ fontSize: "13px", color: "#8F8A7E" }}>총 전투력</div>
            <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "30px", fontWeight: "700" }}>{v.total}</div>
          </div>
          {' '}
          <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px" }}>
            <div style={{ fontSize: "13px", color: "#8F8A7E" }}>평균 전투력</div>
            <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "30px", fontWeight: "700" }}>{v.avg}</div>
          </div>
          {' '}
          <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "20px 24px" }}>
            <div style={{ fontSize: "13px", color: "#8F8A7E" }}>보유 포인트 합계</div>
            <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "30px", fontWeight: "700", color: "#F2B84B" }}>{v.points}P</div>
          </div>
        </div>
        {' '}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {(v.filters as any[]).map((f: any, i_f: number) => (
              <Fragment key={i_f}>
                <button type="button" onClick={f.pick} style={{ minHeight: "40px", padding: "0 16px", borderRadius: "20px", fontSize: "14px", cursor: "pointer", border: `1px solid ${f.border}`, background: f.bg, color: f.fg }}>{f.label}</button>
              </Fragment>
            ))}
          </div>
          {' '}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            <label htmlFor="mq" style={{ fontSize: "14px", color: "#8F8A7E" }}>닉네임</label>
            {' '}
            <input id="mq" type="search" placeholder="검색" value={v.q} onChange={v.setQ} style={{ width: "180px", height: "40px", boxSizing: "border-box", padding: "0 12px", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
            {' '}
            <span style={{ fontSize: "14px", color: "#8F8A7E", marginLeft: "8px" }}>정렬</span>
            {' '}
            {(v.sorts as any[]).map((s: any, i_s: number) => (
              <Fragment key={i_s}>
                <button type="button" onClick={s.pick} style={{ minHeight: "40px", padding: "0 12px", borderRadius: "6px", fontSize: "14px", cursor: "pointer", border: "0", background: s.bg, color: s.fg, fontWeight: s.weight }}>{s.label}</button>
              </Fragment>
            ))}
          </div>
        </div>
        {' '}
        <div style={{ overflowX: "auto" }}>
          <table className="mt">
            <thead>
              <tr>
                <th scope="col" style={{ width: "7%" }}>순위</th>
                <th scope="col" style={{ width: "25%" }}>닉네임</th>
                <th scope="col" style={{ width: "12%" }}>직위</th>
                <th scope="col" style={{ width: "18%", textAlign: "right" }}>전투력</th>
                <th scope="col" style={{ width: "12%", textAlign: "right" }}>포인트</th>
                <th scope="col" style={{ width: "14%", textAlign: "right" }}>가입일</th>
              </tr>
            </thead>
            <tbody>
              {(v.rows as any[]).map((m: any, i_m: number) => (
                <Fragment key={i_m}>
                  <tr>
                    <td style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: "700", color: "#8F8A7E" }}>{m.no}</td>
                    <th scope="row" style={{ fontWeight: "700" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <span style={{ position: "relative", overflow: "hidden", flex: "none", width: "36px", height: "36px", borderRadius: "50%", background: "#3A1A1A", color: "#F2B84B", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Noto Serif KR', serif", fontSize: "14px" }}>{m.img ? <img src={m.img.src} alt="" style={{ position: "absolute", left: `${m.img.left}px`, top: `${m.img.top}px`, width: `${m.img.w}px`, height: `${m.img.h}px`, maxWidth: "none", imageRendering: "pixelated" }} /> : "妖"}</span>
                        {v.loggedIn ? (
                          <>
                            <Link to={m.href}>{m.name}</Link>
                          </>
                        ) : null}
                        {v.guest ? (
                          <>
                            <span>{m.name}</span>
                          </>
                        ) : null}
                      </div>
                    </th>
                    <td>
                      <span style={{ fontSize: "13px", fontWeight: "700", color: m.rankColor }}>{m.rank}</span>
                    </td>
                    <td style={{ textAlign: "right", fontFamily: "'Noto Serif KR', serif", fontWeight: "700", fontSize: "17px" }}>{m.power}</td>
                    <td style={{ textAlign: "right", color: "#F2B84B", fontWeight: "700" }}>{m.points}P</td>
                    <td style={{ textAlign: "right", color: "#8F8A7E", fontSize: "14px" }}>{m.joined}</td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {' '}
        {v.isAdmin ? (
          <>
            <Link to="/admin" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", marginTop: "16px", padding: "0 18px", border: "1px solid #F2B84B", borderRadius: "6px", color: "#F2B84B", fontWeight: "700", fontSize: "14px" }}>권한 · 포인트 관리 →</Link>
          </>
        ) : null}
        {' '}
        <p style={{ margin: "16px 0 0", fontSize: "13px", color: "#8F8A7E" }}>
          버스 1회 탑승에 10P를 씁니다. 버스 운행이 완료되면 기사마다 1P를 받습니다. 문파원 상세는 로그인해야 볼 수 있어, 비로그인 상태에서는 닉네임에 링크가 없습니다.
        </p>
      </main>
      {' '}
      <Footer />
    </div>
  );
}
