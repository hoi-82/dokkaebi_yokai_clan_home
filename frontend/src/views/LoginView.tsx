// 디자인 시안(Login.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';

export default function LoginView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="" />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div className="m-head" style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p className="eb" style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>LOGIN</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>로그인</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>디스코드 계정으로 로그인합니다. 문파원 전용 기능(레이드 버스 신청, 문파원 상세 등)은 로그인 후 쓸 수 있습니다.</p>
        </div>
      </section>
      {' '}
      <main className="m-main" style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <section aria-labelledby="login-title" style={{ width: "100%", maxWidth: "440px", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "12px", padding: "40px 36px", display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
              <img src="/img/logo.png" alt="요괴 문파 문장" width="72" height="72" style={{ width: "72px", height: "72px", borderRadius: "10px" }} />
              {' '}
              <h2 id="login-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "24px", fontWeight: "900" }}>요괴 문파원 로그인</h2>
            </div>
            {' '}
            {v.error ? <p role="alert" style={{ margin: "0", padding: "12px 16px", borderRadius: "8px", background: "#3A1A1A", border: "1px solid #E2604E", color: "#EDE6D6", fontSize: "14px" }}>{v.error}</p> : null}
            <a href={v.loginUrl} style={{ minHeight: "52px", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", background: "#5865F2", color: "#FFFFFF", borderRadius: "8px", fontSize: "16px", fontWeight: "700" }}>
              <svg width="24" height="18" viewBox="0 0 127.14 96.36" aria-hidden="true" fill="currentColor" style={{ flex: "none" }}>
                <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"></path>
              </svg>
              디스코드로 로그인
            </a>
            {v.devPanel}
            {' '}
            <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E", textAlign: "center" }}>
              디스코드에서 이름 · 프로필 사진 · 고유 ID만 받아옵니다.
              <br />
              홈페이지 비밀번호는 따로 만들지 않습니다.
            </p>
            {' '}
            <div style={{ borderTop: "1px solid #2A2E3A", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px", color: "#B9B3A5" }}>
              <strong style={{ color: "#EDE6D6" }}>처음 오셨나요?</strong>
              {' '}
              <span>디스코드로 로그인한 뒤 가입 신청서를 쓰면 운영진이 확인합니다. 승인 전에는 공개 페이지만 볼 수 있어요.</span>
              {' '}
              <Link to="/join" style={{ alignSelf: "flex-start", color: "#F2B84B", fontWeight: "700" }}>가입 신청 안내 →</Link>
            </div>
          </section>
        </div>
      </main>
      {' '}
      <Footer />
    </div>
  );
}
