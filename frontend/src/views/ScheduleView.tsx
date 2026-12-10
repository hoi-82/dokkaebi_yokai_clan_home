// 디자인 시안(Schedule.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import Footer from '../components/Footer';
import Header from '../components/Header';

export default function ScheduleView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: "'Noto Sans KR', sans-serif", fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="일정" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>SCHEDULE</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>문파 일정</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>레이드, 문파전, 레이드 버스, 친목 모임 일정을 한눈에 봅니다. 날짜를 누르면 오른쪽에 그날 일정이 나옵니다.</p>
        </div>
      </section>
      {' '}
      <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "flex-start" }}>
          <section style={{ flex: "999 1 640px", minWidth: "0" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button type="button" onClick={v.prevMonth} aria-label="이전 달" style={{ width: "44px", height: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer", fontSize: "18px" }}>‹</button>
                {' '}
                <h2 style={{ margin: "0 12px", fontFamily: "'Noto Serif KR', serif", fontSize: "28px" }}>{v.monthTitle}</h2>
                {' '}
                <button type="button" onClick={v.nextMonth} aria-label="다음 달" style={{ width: "44px", height: "44px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer", fontSize: "18px" }}>›</button>
              </div>
              {' '}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", fontSize: "13px", color: "#B9B3A5" }}>
                {(v.legend as any[]).map((l: any, i_l: number) => (
                  <Fragment key={i_l}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ width: "10px", height: "10px", borderRadius: "2px", background: l.color }}></span>
                      {l.label}
                    </span>
                  </Fragment>
                ))}
              </div>
            </div>
            {' '}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", borderTop: "2px solid #EDE6D6" }}>
              {(v.dows as any[]).map((d: any, i_d: number) => (
                <Fragment key={i_d}>
                  <div style={{ padding: "10px 8px", fontSize: "13px", color: d.color, borderBottom: "1px solid #2A2E3A" }}>{d.label}</div>
                </Fragment>
              ))}
              {' '}
              {(v.cells as any[]).map((c: any, i_c: number) => (
                <Fragment key={i_c}>
                  <button type="button" onClick={c.pick} disabled={c.blank} style={{ minHeight: "104px", padding: "8px", display: "flex", flexDirection: "column", gap: "4px", alignItems: "stretch", textAlign: "left", border: "0", borderBottom: "1px solid #2A2E3A", borderRight: "1px solid #1E212B", background: c.bg, color: c.fg, cursor: "pointer", boxShadow: c.ring }}>
                    <span style={{ fontSize: "14px", fontWeight: c.weight }}>{c.day}</span>
                    {' '}
                    {(c.events as any[]).map((e: any, i_e: number) => (
                      <Fragment key={i_e}>
                        <span style={{ fontSize: "12px", lineHeight: "1.3", padding: "3px 6px", borderRadius: "3px", background: "#1E212B", borderLeft: `3px solid ${e.color}`, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.time}{" "}{e.title}</span>
                      </Fragment>
                    ))}
                  </button>
                </Fragment>
              ))}
            </div>
          </section>
          {' '}
          <aside style={{ flex: "1 1 320px", minWidth: "0", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "24px" }}>
            <h2 style={{ margin: "0 0 4px", fontFamily: "'Noto Serif KR', serif", fontSize: "22px" }}>{v.selMonth}월 {v.selDay}일 ({v.selDow})</h2>
            {' '}
            <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#8F8A7E" }}>{"일정 "}{v.selCount}건</p>
            {' '}
            {(v.selEvents as any[]).map((e: any, i_e: number) => (
              <Fragment key={i_e}>
                <div style={{ padding: "14px 0", borderTop: "1px solid #2A2E3A", display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", color: e.color }}>{e.kind}</span>
                  {' '}
                  <span style={{ fontWeight: "700" }}>{e.title}</span>
                  {' '}
                  <span style={{ fontSize: "14px", color: "#B9B3A5" }}>{e.time}{e.note ? " · " + e.note : ""}{e.weekly ? " · 매주 반복" : ""}</span>
                  {e.editable ? (
                    <span style={{ display: "flex", gap: "12px", marginTop: "4px", fontSize: "13px" }}>
                      <button type="button" onClick={e.edit} style={{ padding: "0", background: "none", border: "0", color: "#B9B3A5", cursor: "pointer", font: "inherit" }}>수정</button>
                      <button type="button" onClick={e.remove} style={{ padding: "0", background: "none", border: "0", color: "#E2604E", cursor: "pointer", font: "inherit" }}>삭제</button>
                    </span>
                  ) : null}
                </div>
              </Fragment>
            ))}
            {' '}
            {v.empty ? (
              <>
                <p style={{ margin: "0", padding: "24px 0", borderTop: "1px solid #2A2E3A", color: "#8F8A7E", fontSize: "14px" }}>이 날은 일정이 없습니다.</p>
              </>
            ) : null}
            {' '}
            {v.isAdmin ? (
              <>
                {v.form}
                {v.showAdd ? <button type="button" onClick={v.openAdd} style={{ width: "100%", marginTop: "16px", display: "flex", justifyContent: "center", alignItems: "center", minHeight: "44px", background: "transparent", border: "1px solid #F2B84B", borderRadius: "6px", color: "#F2B84B", fontWeight: "700", fontSize: "14px", cursor: "pointer", font: "inherit" }}>+ 일정 추가</button> : null}
              </>
            ) : null}
          </aside>
        </div>
      </main>
      {' '}
      <Footer />
    </div>
  );
}
