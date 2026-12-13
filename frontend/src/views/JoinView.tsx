// 디자인 시안(Join.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';

export default function JoinView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="" />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div className="m-head" style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p className="eb" style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>JOIN · 요괴</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>함께 하실 도사를 모집합니다.</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>디스코드로 로그인한 뒤 신청서를 남기시면 운영진이 확인합니다. * 표시는 필수 항목입니다.</p>
        </div>
      </section>
      {' '}
      <main className="m-main" style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "flex-start" }}>
          <div style={{ flex: "999 1 600px", minWidth: "0" }}>
            {v.isLogin ? (
              <>
                <section aria-labelledby="start-title" className="m-card" style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "12px", padding: "48px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", textAlign: "center" }}>
                  <img src="/img/logo.png" alt="" width="64" height="64" style={{ width: "64px", height: "64px", borderRadius: "10px" }} />
                  {' '}
                  <h2 id="start-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "26px" }}>가입 신청은 디스코드 계정으로 시작합니다</h2>
                  {' '}
                  <p style={{ margin: "0", maxWidth: "460px", color: "#B9B3A5" }}>디스코드로 로그인한 뒤 신청서를 쓰면 운영진이 확인합니다. 홈페이지 아이디와 비밀번호는 따로 만들지 않아요.</p>
                  {' '}
                  <button type="button" onClick={v.startLogin} style={{ minHeight: "52px", padding: "0 28px", display: "inline-flex", alignItems: "center", gap: "12px", background: "#5865F2", color: "#FFFFFF", border: "0", borderRadius: "8px", fontSize: "16px", fontWeight: "700", cursor: "pointer" }}>
                    <svg width="24" height="18" viewBox="0 0 127.14 96.36" aria-hidden="true" fill="currentColor" style={{ flex: "none" }}>
                      <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"></path>
                    </svg>
                    디스코드로 계속하기
                  </button>
                  {' '}
                  <p style={{ margin: "0", maxWidth: "460px", fontSize: "13px", color: "#8F8A7E" }}>디스코드에서 이름 · 프로필 사진 · 고유 ID만 받아옵니다. 이메일, 친구 목록, 메시지는 받지 않습니다.</p>
                </section>
              </>
            ) : null}
            {' '}
            {v.isForm ? (
              <>
                <form className="m-card" style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "12px", padding: "32px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "18px 20px" }}>
                  <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 16px", padding: "14px 16px", background: "#101218", border: "1px solid #2A2E3A", borderRadius: "8px" }}>
                    <span aria-hidden="true" style={{ flex: "none", width: "44px", height: "44px", borderRadius: "50%", background: "#5865F2", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="24" height="18" viewBox="0 0 127.14 96.36" aria-hidden="true" fill="currentColor" style={{ flex: "none" }}>
                        <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"></path>
                      </svg>
                    </span>
                    {' '}
                    <div style={{ flex: "1 1 200px", minWidth: "0" }}>
                      <div style={{ fontWeight: "700" }}>
                        {v.discordName + " "}
                        <span style={{ fontWeight: "400", fontSize: "14px", color: "#8F8A7E" }}>{v.discordHandle}</span>
                      </div>
                      {' '}
                      <div style={{ fontSize: "13px", color: "#8F8A7E" }}>이 디스코드 계정으로 신청합니다. 승인되면 이 계정으로 로그인합니다.</div>
                    </div>
                    {' '}
                    <button type="button" onClick={v.switchAccount} style={{ flex: "none", minHeight: "40px", padding: "0 14px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px", cursor: "pointer" }}>다른 계정으로</button>
                  </div>
                  {' '}
                  <h3 style={{ margin: "8px 0 4px", fontFamily: 'var(--font)', fontSize: "20px", gridColumn: "1 / -1" }}>캐릭터 정보</h3>
                  {' '}
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    캐릭터 닉네임 *
                    <input type="text" value={v.f.nickname} onChange={(e) => v.set("nickname", e.target.value)} maxLength={40} placeholder="게임 내 닉네임과 똑같이" style={{ width: "100%", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                  </label>
                  {' '}
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    전투력 *
                    <input type="text" inputMode="numeric" value={v.f.power} onChange={(e) => v.set("power", e.target.value)} placeholder="예: 742,513" style={{ width: "100%", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                  </label>
                  {' '}
                  <p style={{ gridColumn: "1 / -1", margin: "-8px 0 0", fontSize: "13px", color: "#8F8A7E" }}>닉네임이 동기화된 게임 기록과 같으면 기존 전투력 기록과 자동으로 연결됩니다. 다르면 운영진이 확인 후 연결해 드립니다.</p>
                  {' '}
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    추천인
                    <input type="text" value={v.f.referrer} onChange={(e) => v.set("referrer", e.target.value)} maxLength={40} placeholder="문파원 닉네임 (선택)" style={{ width: "100%", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                  </label>
                  {' '}
                  <fieldset style={{ gridColumn: "1 / -1", margin: "0", padding: "0", border: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <legend style={{ fontSize: "14px", color: "#B9B3A5", marginBottom: "8px" }}>주 접속 시간 (여러 개 선택)</legend>
                    {' '}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      {(v.times as any[]).map((t: any, i_t: number) => (
                        <Fragment key={i_t}>
                          <button type="button" onClick={t.pick} aria-pressed={t.on} style={{ minHeight: "40px", padding: "0 16px", borderRadius: "20px", fontSize: "14px", cursor: "pointer", border: `1px solid ${t.border}`, background: t.bg, color: t.fg }}>{t.label}</button>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                  {' '}
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5", gridColumn: "1 / -1" }}>
                    가입 동기 / 하고 싶은 말
                    <textarea rows={5} value={v.f.message} onChange={(e) => v.set("message", e.target.value)} maxLength={2000} placeholder="자유롭게 적어주세요" style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", resize: "vertical" }} />
                  </label>
                  {' '}
                  <label style={{ gridColumn: "1 / -1", display: "inline-flex", alignItems: "center", gap: "10px", fontSize: "14px", minHeight: "40px" }}>
                    <input type="checkbox" checked={v.f.agree} onChange={(e) => v.set("agree", e.target.checked)} style={{ width: "18px", height: "18px", accentColor: "#F2B84B" }} />
                    <span>
                      <Link to="/board" style={{ color: "#F2B84B", textDecoration: "underline" }}>문파 규칙(공지사항)</Link>
                      을 읽었고 지키겠습니다. *
                    </span>
                  </label>
                  {' '}
                  <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: "8px", borderTop: "1px solid #2A2E3A", paddingTop: "20px" }}>
                    <Link to="/" style={{ minHeight: "48px", display: "inline-flex", alignItems: "center", padding: "0 20px", border: "1px solid #4A5062", borderRadius: "6px" }}>취소</Link>
                    {' '}
                    <button type="button" onClick={v.submit} disabled={v.busy} style={{ minHeight: "48px", padding: "0 32px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", fontSize: "16px", cursor: "pointer" }}>신청서 제출</button>
                  </div>
                </form>
              </>
            ) : null}
            {' '}
            {v.isPending ? (
              <>
                <section aria-labelledby="pending-title" className="m-card" style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "12px", padding: "36px 32px", display: "flex", flexDirection: "column", gap: "20px" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", padding: "3px 12px", borderRadius: "999px", background: "#3A3220", color: "#F2B84B" }}>검토 중</span>
                    {' '}
                    <span style={{ fontSize: "14px", color: "#8F8A7E" }}>{v.app.createdText}</span>
                  </div>
                  {' '}
                  <h2 id="pending-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "26px" }}>신청서를 검토하고 있어요</h2>
                  {' '}
                  <p style={{ margin: "0", color: "#B9B3A5" }}>
                    운영진이 확인하고 승인하면 게임에서 문파 초대를 보내 드립니다. 승인되기 전에는 공개 페이지만 볼 수 있고, 승인되면 같은 디스코드 계정으로 문파원 기능을 바로 쓸 수 있어요.
                  </p>
                  {' '}
                  <dl className="m-dl" style={{ margin: "0", display: "grid", gridTemplateColumns: "140px 1fr", gap: "10px 16px", padding: "20px", background: "#101218", border: "1px solid #2A2E3A", borderRadius: "8px", fontSize: "15px" }}>
                    <dt style={{ color: "#8F8A7E" }}>디스코드</dt>
                    <dd style={{ margin: "0" }}>
                      {v.discordName + " "}
                      <span style={{ color: "#8F8A7E" }}>{v.discordHandle}</span>
                    </dd>
                    {' '}
                    <dt style={{ color: "#8F8A7E" }}>캐릭터 닉네임</dt>
                    <dd style={{ margin: "0" }}>{v.app.nickname}</dd>
                    {' '}
                    <dt style={{ color: "#8F8A7E" }}>전투력</dt>
                    <dd style={{ margin: "0" }}>{v.app.power}</dd>
                    {' '}
                    <dt style={{ color: "#8F8A7E" }}>주 접속 시간</dt>
                    <dd style={{ margin: "0" }}>{v.timesText}</dd>
                  </dl>
                  {' '}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "flex-end" }}>
                    <button type="button" onClick={v.cancel} style={{ minHeight: "44px", padding: "0 16px", background: "transparent", border: "0", color: "#B9B3A5", textDecoration: "underline", cursor: "pointer" }}>신청 취소</button>
                    {' '}
                    <button type="button" onClick={v.edit} style={{ minHeight: "44px", padding: "0 20px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>신청서 수정</button>
                    {' '}
                    <Link to="/" style={{ minHeight: "44px", display: "inline-flex", alignItems: "center", padding: "0 20px", background: "#F2B84B", color: "#101218", borderRadius: "6px", fontWeight: "700" }}>홈으로</Link>
                  </div>
                </section>
              </>
            ) : null}
          </div>
          {' '}
          <aside style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "32px" }}>
            <section>
              <h2 style={{ margin: "0 0 12px", fontFamily: 'var(--font)', fontSize: "22px", borderBottom: "2px solid #EDE6D6", paddingBottom: "10px" }}>가입 조건</h2>
              {' '}
              <ul style={{ margin: "0", paddingLeft: "20px", color: "#B9B3A5", display: "flex", flexDirection: "column", gap: "8px" }}>
                {(v.conditions as string[]).map((c) => <li key={c}>{c}</li>)}
              </ul>
            </section>
            {' '}
            <section>
              <h2 style={{ margin: "0 0 12px", fontFamily: 'var(--font)', fontSize: "22px", borderBottom: "2px solid #EDE6D6", paddingBottom: "10px" }}>가입 절차</h2>
              {' '}
              <ol style={{ margin: "0", padding: "0", listStyle: "none" }}>
                {(v.steps as any[]).map((s: any, i_s: number) => (
                  <Fragment key={i_s}>
                    <li style={{ display: "flex", gap: "16px", padding: "12px 0", borderBottom: "1px solid #2A2E3A" }}>
                      <span style={{ flex: "none", width: "32px", height: "32px", borderRadius: "50%", border: `1px solid ${s.ring}`, background: s.fill, color: s.numColor, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "14px" }}>{s.no}</span>
                      {' '}
                      <div>
                        <div style={{ fontWeight: "700", color: s.titleColor }}>{s.title}</div>
                        <div style={{ fontSize: "14px", color: "#8F8A7E" }}>{s.text}</div>
                      </div>
                    </li>
                  </Fragment>
                ))}
              </ol>
            </section>
          </aside>
        </div>
      </main>
      {' '}
      <Footer />
    </div>
  );
}
