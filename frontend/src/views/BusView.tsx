// 디자인 시안(Bus.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import Footer from '../components/Footer';
import Header from '../components/Header';

export default function BusView({ v }: { v: any }) {
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: "'Noto Sans KR', sans-serif", fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="레이드 버스" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 32px 40px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <p style={{ margin: "0", fontSize: "13px", letterSpacing: "0.3em", color: "#F2B84B", fontWeight: "700" }}>RAID BUS</p>
          {' '}
          <h1 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontWeight: "900", fontSize: "44px", lineHeight: "1.2" }}>레이드 버스</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "640px", color: "#B9B3A5" }}>
            남은 레이드 횟수가 보이는 이미지를 올리고 10P로 탑승합니다. 버스는 1타임에 1판이고 기사는 최대 3명입니다. 운행이 끝나면 기사가 보상 화면을 올리고 완료 처리하며, 기사마다 1P를 받습니다.
          </p>
        </div>
      </section>
      {' '}
      <main style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "48px 32px 96px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "flex-start" }}>
          <section style={{ flex: "999 1 640px", minWidth: "0" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>
              <h2 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontSize: "26px" }}>운행표</h2>
              {' '}
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <span style={{ fontSize: "14px", color: "#8F8A7E" }}>탑승 1회 10P · 완료 시 기사 1인당 +1P</span>
                {' '}
                {v.canBus ? (
                  <>
                    <button type="button" onClick={v.openCreate} style={{ minHeight: "44px", padding: "0 20px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", fontSize: "14px", cursor: "pointer" }}>+ 버스 개설</button>
                  </>
                ) : null}
              </div>
            </div>
            {' '}
            {(v.buses as any[]).map((b: any, i_b: number) => (
              <Fragment key={i_b}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 24px", padding: "18px 0", borderBottom: "1px solid #2A2E3A" }}>
                  <div style={{ flex: "none", width: "96px" }}>
                    <div style={{ fontSize: "13px", color: "#8F8A7E" }}>{b.day}</div>
                    <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "22px", fontWeight: "700" }}>{b.time}</div>
                  </div>
                  {' '}
                  <div style={{ flex: "1 1 200px", minWidth: "0" }}>
                    <div style={{ fontWeight: "700" }}>{b.raid}</div>
                    <div style={{ fontSize: "14px", color: "#8F8A7E" }}>{"기사 "}{b.driver}{b.memo ? " · " + b.memo : ""}</div>
                    {b.riderText ? <div style={{ fontSize: "13px", color: "#8F8A7E" }}>{"탑승 "}{b.riderText}</div> : null}
                    {b.canCancel ? <button type="button" onClick={b.cancel} style={{ padding: "0", marginTop: "2px", background: "none", border: "0", color: "#E2604E", fontSize: "13px", cursor: "pointer", font: "inherit" }}>버스 취소</button> : null}
                  </div>
                  {' '}
                  <div style={{ flex: "none", width: "96px", fontSize: "14px", color: "#B9B3A5" }}>
                    {"좌석 "}
                    <strong style={{ color: "#EDE6D6" }}>{b.seatText}</strong>
                  </div>
                  {' '}
                  <span style={{ flex: "none", width: "76px", fontSize: "12px", fontWeight: "700", textAlign: "center", padding: "3px 0", borderRadius: "4px", color: b.statusColor, border: `1px solid ${b.statusColor}` }}>{b.status}</span>
                  {' '}
                  <button type="button" onClick={b.act} disabled={b.disabled} style={{ flex: "none", width: "148px", minHeight: "44px", borderRadius: "6px", fontWeight: "700", fontSize: "14px", cursor: "pointer", border: `1px solid ${b.btnBorder}`, background: b.btnBg, color: b.btnFg }}>{b.btnLabel}</button>
                </div>
              </Fragment>
            ))}
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", marginTop: "20px", fontSize: "13px", color: "#8F8A7E" }}>
              <span>
                <strong style={{ color: "#4FC1A6" }}>모집 중</strong>
                {" 탑승 신청 가능 (인증 이미지 필수)"}
              </span>
              {' '}
              <span>
                <strong style={{ color: "#F2B84B" }}>인증 대기</strong>
                {" 운행 끝, 보상 화면 업로드 대기"}
              </span>
              {' '}
              <span>
                <strong style={{ color: "#B9B3A5" }}>완료</strong>
                {" 기사 포인트 지급됨"}
              </span>
            </div>
          </section>
          {' '}
          <aside style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "24px" }}>
              <div style={{ fontSize: "14px", color: "#8F8A7E" }}>{v.myName} 님의 포인트</div>
              {' '}
              <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "48px", fontWeight: "900", color: "#F2B84B", lineHeight: "1.2" }}>{v.myPoints}P</div>
              {' '}
              <div style={{ fontSize: "14px", color: "#B9B3A5" }}>{"지금 "}{v.myRides}회 탑승할 수 있습니다.</div>
            </div>
            {' '}
            <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "24px" }}>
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
        {v.mCreate ? (
          <>
            <div style={{ position: "fixed", inset: "0", zIndex: "50", background: "rgba(6, 7, 10, 0.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
              <div role="dialog" aria-modal="true" aria-label="버스 개설" style={{ width: "100%", maxWidth: "560px", maxHeight: "calc(100vh - 48px)", overflowY: "auto", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "12px", padding: "28px 32px", boxShadow: "0 24px 64px rgba(0, 0, 0, 0.5)", display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontSize: "24px" }}>버스 개설</h2>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#8F8A7E" }}>기사 · 부문주 · 문주 · 관리자</p>
                  </div>
                  {' '}
                  <button type="button" onClick={v.closeModal} aria-label="닫기" style={{ width: "44px", height: "44px", background: "transparent", border: "0", color: "#B9B3A5", cursor: "pointer" }}>
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4 L16 16 M16 4 L4 16"></path></svg>
                  </button>
                </div>
                {' '}
                <form style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5", gridColumn: "1 / -1" }}>
                    레이드
                    <input list="raid-names" value={v.raid} onChange={v.setRaid} maxLength={100} placeholder="레이드 이름 (최근 이름에서 고르거나 입력)" style={{ width: "100%", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                    <datalist id="raid-names">{(v.raidNames as string[]).map((r) => <option key={r} value={r} />)}</datalist>
                  </label>
                  {' '}
                  <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "6px", minWidth: "0" }}>
                    <span id="bus-date-label" style={{ fontSize: "14px", color: "#B9B3A5" }}>출발 날짜</span>
                    {' '}
                    <button type="button" onClick={v.calToggle} aria-haspopup="dialog" aria-expanded={v.calOpenAttr} aria-labelledby="bus-date-label bus-date-value" style={{ width: "100%", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", textAlign: "left", borderColor: v.calBorder, cursor: "pointer" }}>
                      <span id="bus-date-value">{v.dateText}</span>
                      {' '}
                      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="#B9B3A5" strokeWidth="1.6" strokeLinecap="round">
                        <rect x="2.5" y="3.5" width="13" height="12" rx="2"></rect>
                        <path d="M2.5 7.5 H15.5 M6 2 V5 M12 2 V5"></path>
                      </svg>
                    </button>
                    {' '}
                    {v.calOpen ? (
                      <>
                        <div role="dialog" aria-label="날짜 선택" style={{ position: "absolute", top: "76px", left: "0", zIndex: "5", width: "272px", boxSizing: "border-box", background: "#232734", border: "1px solid #4A5062", borderRadius: "8px", padding: "8px 10px 10px", boxShadow: "0 12px 32px rgba(0, 0, 0, 0.5)" }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <button type="button" onClick={v.calPrev} disabled={v.calPrevOff} aria-label="이전 달" style={{ width: "32px", height: "32px", background: "transparent", border: "0", borderRadius: "6px", color: v.calPrevFg, cursor: "pointer" }}>
                              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 L5 8 L10 13"></path></svg>
                            </button>
                            {' '}
                            <span aria-live="polite" style={{ fontWeight: "700", fontSize: "14px", color: "#EDE6D6" }}>{v.calTitle}</span>
                            {' '}
                            <button type="button" onClick={v.calNext} aria-label="다음 달" style={{ width: "32px", height: "32px", background: "transparent", border: "0", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>
                              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3 L11 8 L6 13"></path></svg>
                            </button>
                          </div>
                          {' '}
                          <div aria-hidden="true" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", textAlign: "center", fontSize: "11px", color: "#8F8A7E", margin: "2px 0" }}>
                            {(v.calWeek as any[]).map((w: any, i_w: number) => (
                              <Fragment key={i_w}>
                                <span style={{ color: w.fg }}>{w.d}</span>
                              </Fragment>
                            ))}
                          </div>
                          {' '}
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
                            {(v.calDays as any[]).map((c: any, i_c: number) => (
                              <Fragment key={i_c}>
                                <button type="button" onClick={c.pick} disabled={c.off} aria-label={c.label} aria-pressed={c.on} style={{ height: "32px", padding: "0", borderRadius: "6px", border: `1px solid ${c.ring}`, background: c.bg, color: c.fg, fontSize: "13px", fontWeight: c.weight, cursor: c.cursor, visibility: c.vis }}>{c.d}</button>
                              </Fragment>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : null}
                  </div>
                  {' '}
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "0" }}>
                    <span style={{ fontSize: "14px", color: "#B9B3A5" }}>출발 시간</span>
                    {' '}
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <select onChange={v.setHour} aria-label="출발 시" style={{ flex: "1 1 0", minWidth: "0", height: "44px", boxSizing: "border-box", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(v.hourOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                        {(v.hourOpts as any[]).map((o: any, i_o: number) => (
                          <Fragment key={i_o}>
                            <option value={o.value}>{o.label}</option>
                          </Fragment>
                        ))}
                      </select>
                      {' '}
                      <span aria-hidden="true" style={{ color: "#8F8A7E" }}>:</span>
                      {' '}
                      <select onChange={v.setMin} aria-label="출발 분" style={{ flex: "1 1 0", minWidth: "0", height: "44px", boxSizing: "border-box", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(v.minOpts as any[]).find((o: any) => o.selected)?.value ?? ""}>
                        {(v.minOpts as any[]).map((o: any, i_o: number) => (
                          <Fragment key={i_o}>
                            <option value={o.value}>{o.label}</option>
                          </Fragment>
                        ))}
                      </select>
                    </div>
                  </div>
                  {' '}
                  <fieldset style={{ gridColumn: "1 / -1", margin: "0", padding: "0", border: "0", minWidth: "0" }}>
                    <legend style={{ padding: "0", marginBottom: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                      {"기사 "}
                      <span style={{ fontSize: "12px", color: "#8F8A7E" }}>최대 3명 · 완료 시 각 +1P</span>
                    </legend>
                    {' '}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
                      {(v.driverSlots as any[]).map((s: any, i_s: number) => (
                        <Fragment key={i_s}>
                          <select onChange={s.set} aria-label={s.label} style={{ width: "100%", minWidth: "0", height: "44px", boxSizing: "border-box", padding: "0 10px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", fontSize: "14px" }} value={(s.opts as any[]).find((o: any) => o.selected)?.value ?? ""}>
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
                    좌석 수
                    <input type="number" min="1" max="30" value={v.seats} onChange={v.setSeats} style={{ width: "100%", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                  </label>
                  {' '}
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", color: "#B9B3A5" }}>
                    메모
                    <input type="text" value={v.memo} onChange={v.setMemo} maxLength={500} placeholder="조건, 집합 장소 등" style={{ width: "100%", height: "44px", boxSizing: "border-box", padding: "0 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6" }} />
                  </label>
                </form>
                {' '}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                  <button type="button" onClick={v.closeModal} style={{ minHeight: "44px", padding: "0 18px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                  {' '}
                  <button type="button" onClick={v.submitCreate} style={{ minHeight: "44px", padding: "0 24px", background: "#F2B84B", color: "#101218", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer" }}>개설하기</button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {' '}
        {v.mApply ? (
          <>
            <div style={{ position: "fixed", inset: "0", zIndex: "50", background: "rgba(6, 7, 10, 0.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
              <div role="dialog" aria-modal="true" aria-label="탑승 신청" style={{ width: "100%", maxWidth: "560px", maxHeight: "calc(100vh - 48px)", overflowY: "auto", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "12px", padding: "28px 32px", boxShadow: "0 24px 64px rgba(0, 0, 0, 0.5)", display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontSize: "24px" }}>탑승 신청</h2>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#8F8A7E" }}>남은 레이드 횟수가 보이는 이미지를 올려 주세요</p>
                  </div>
                  {' '}
                  <button type="button" onClick={v.closeModal} aria-label="닫기" style={{ width: "44px", height: "44px", background: "transparent", border: "0", color: "#B9B3A5", cursor: "pointer" }}>
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4 L16 16 M16 4 L4 16"></path></svg>
                  </button>
                </div>
                {' '}
                <div style={{ display: "flex", gap: "20px", alignItems: "center", padding: "14px 16px", background: "#101218", borderRadius: "8px" }}>
                  <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "20px", fontWeight: "700" }}>{v.cur.time}</div>
                  {' '}
                  <div style={{ fontSize: "14px" }}>
                    <div style={{ fontWeight: "700" }}>{v.cur.day}{" · "}{v.cur.raid}</div>
                    <div style={{ color: "#8F8A7E" }}>{"기사 "}{v.cur.driver}{" · 좌석 "}{v.cur.seatText}</div>
                  </div>
                </div>
                {' '}
                <label onDragOver={v.dragOver} onDragLeave={v.dragLeave} onDrop={v.drop} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "200px", boxSizing: "border-box", padding: "20px", border: `2px dashed ${v.dzBorder}`, borderRadius: "10px", background: v.dzBg, cursor: "pointer", textAlign: "center" }}>
                  <input type="file" accept="image/*" onChange={v.pickFile} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} />
                  {' '}
                  {v.noFile ? (
                    <>
                      <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#F2B84B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 16 V4"></path>
                        <path d="M7 9 L12 4 L17 9"></path>
                        <path d="M4 16 V19 A1 1 0 0 0 5 20 H19 A1 1 0 0 0 20 19 V16"></path>
                      </svg>
                      {' '}
                      <strong style={{ fontSize: "16px" }}>남은 레이드 횟수 인증</strong>
                      {' '}
                      <span style={{ fontSize: "14px", color: "#B9B3A5" }}>이미지를 여기로 끌어다 놓거나, 눌러서 선택하세요</span>
                      {' '}
                      <span style={{ fontSize: "12px", color: "#8F8A7E" }}>레이드 입장 횟수가 보이는 화면 · PNG, JPG · 최대 10MB</span>
                    </>
                  ) : null}
                  {' '}
                  {v.hasFile ? (
                    <>
                      <img src={v.fileUrl} alt="첨부한 이미지 미리보기" style={{ maxWidth: "100%", maxHeight: "200px", borderRadius: "6px" }} />
                      {' '}
                      <span style={{ fontSize: "13px", color: "#B9B3A5" }}>{v.fileName}{" · 바꾸려면 다시 끌어다 놓거나 누르세요"}</span>
                    </>
                  ) : null}
                </label>
                {' '}
                <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>신청하면 10P가 바로 차감됩니다. 인증 이미지는 기사와 운영진만 볼 수 있습니다.</p>
                {' '}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                  <button type="button" onClick={v.closeModal} style={{ minHeight: "44px", padding: "0 18px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                  {' '}
                  <button type="button" onClick={v.submitApply} disabled={v.noFile} style={{ minHeight: "44px", padding: "0 22px", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer", background: v.submitBg, color: v.submitFg }}>10P 쓰고 탑승 신청</button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {' '}
        {v.mComplete ? (
          <>
            <div style={{ position: "fixed", inset: "0", zIndex: "50", background: "rgba(6, 7, 10, 0.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
              <div role="dialog" aria-modal="true" aria-label="운행 완료 처리" style={{ width: "100%", maxWidth: "560px", maxHeight: "calc(100vh - 48px)", overflowY: "auto", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #4A5062", borderRadius: "12px", padding: "28px 32px", boxShadow: "0 24px 64px rgba(0, 0, 0, 0.5)", display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 style={{ margin: "0", fontFamily: "'Noto Serif KR', serif", fontSize: "24px" }}>운행 완료 처리</h2>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#8F8A7E" }}>기사 · 부문주 · 문주 · 관리자</p>
                  </div>
                  {' '}
                  <button type="button" onClick={v.closeModal} aria-label="닫기" style={{ width: "44px", height: "44px", background: "transparent", border: "0", color: "#B9B3A5", cursor: "pointer" }}>
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4 L16 16 M16 4 L4 16"></path></svg>
                  </button>
                </div>
                {' '}
                <div style={{ display: "flex", gap: "20px", alignItems: "center", padding: "14px 16px", background: "#101218", borderRadius: "8px" }}>
                  <div style={{ fontFamily: "'Noto Serif KR', serif", fontSize: "20px", fontWeight: "700" }}>{v.cur.time}</div>
                  {' '}
                  <div style={{ fontSize: "14px" }}>
                    <div style={{ fontWeight: "700" }}>{v.cur.day}{" · "}{v.cur.raid}</div>
                    <div style={{ color: "#8F8A7E" }}>{"기사 "}{v.cur.driver}{" · 좌석 "}{v.cur.seatText}</div>
                  </div>
                </div>
                {' '}
                <div>
                  <div style={{ fontSize: "14px", color: "#B9B3A5", marginBottom: "8px" }}>탑승객 인증 이미지</div>
                  {' '}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "8px" }}>
                    {(v.cur.riders as any[]).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                          {p.proof ? <a href={p.proof} target="_blank" rel="noreferrer"><img src={p.proof} alt={`${p.name} 인증 이미지`} style={{ display: "block", width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "6px", background: "#2A2E3A" }} /></a> : <div style={{ aspectRatio: "4 / 3", borderRadius: "6px", background: "#2A2E3A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", color: "#8F8A7E" }}>인증 이미지</div>}
                          {' '}
                          <span style={{ fontSize: "12px", color: "#B9B3A5", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </div>
                {' '}
                <label onDragOver={v.dragOver} onDragLeave={v.dragLeave} onDrop={v.drop} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "200px", boxSizing: "border-box", padding: "20px", border: `2px dashed ${v.dzBorder}`, borderRadius: "10px", background: v.dzBg, cursor: "pointer", textAlign: "center" }}>
                  <input type="file" accept="image/*" onChange={v.pickFile} style={{ position: "absolute", width: "1px", height: "1px", opacity: "0" }} />
                  {' '}
                  {v.noFile ? (
                    <>
                      <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#F2B84B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 16 V4"></path>
                        <path d="M7 9 L12 4 L17 9"></path>
                        <path d="M4 16 V19 A1 1 0 0 0 5 20 H19 A1 1 0 0 0 20 19 V16"></path>
                      </svg>
                      {' '}
                      <strong style={{ fontSize: "16px" }}>보상 화면 업로드</strong>
                      {' '}
                      <span style={{ fontSize: "14px", color: "#B9B3A5" }}>이미지를 여기로 끌어다 놓거나, 눌러서 선택하세요</span>
                      {' '}
                      <span style={{ fontSize: "12px", color: "#8F8A7E" }}>버스 종료 후 받은 보상이 보이는 화면 · PNG, JPG · 최대 10MB</span>
                    </>
                  ) : null}
                  {' '}
                  {v.hasFile ? (
                    <>
                      <img src={v.fileUrl} alt="첨부한 이미지 미리보기" style={{ maxWidth: "100%", maxHeight: "200px", borderRadius: "6px" }} />
                      {' '}
                      <span style={{ fontSize: "13px", color: "#B9B3A5" }}>{v.fileName}{" · 바꾸려면 다시 끌어다 놓거나 누르세요"}</span>
                    </>
                  ) : null}
                </label>
                {' '}
                <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>{"보상 화면을 올려야 완료 처리할 수 있습니다. 완료하면 기사 "}{v.cur.driver}에게 각각 +1P가 지급됩니다.</p>
                {' '}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                  <button type="button" onClick={v.closeModal} style={{ minHeight: "44px", padding: "0 18px", background: "transparent", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", cursor: "pointer" }}>취소</button>
                  {' '}
                  <button type="button" onClick={v.submitComplete} disabled={v.noFile} style={{ minHeight: "44px", padding: "0 22px", border: "0", borderRadius: "6px", fontWeight: "700", cursor: "pointer", background: v.submitBg, color: v.submitFg }}>운행 완료 처리</button>
                </div>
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
