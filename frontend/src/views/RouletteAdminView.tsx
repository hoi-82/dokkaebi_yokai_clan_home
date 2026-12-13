// 디자인 시안(RouletteAdmin.dc.html)에서 변환한 화면. 데이터와 동작은 v 로 받는다.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useMobile } from '../lib/useMobile';

export default function RouletteAdminView({ v }: { v: any }) {
  const mobile = useMobile();
  return (
    <div style={{ minHeight: "100vh", background: "#101218", color: "#EDE6D6", fontFamily: 'var(--font)', fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column" }}>
      <Header active="관리" role={v.role} />
      {' '}
      <section style={{ borderBottom: "1px solid #2A2E3A" }}>
        <div className="m-head" style={{ maxWidth: "1240px", margin: "0 auto", padding: "40px 32px 32px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <nav aria-label="위치" style={{ fontSize: "14px", color: "#8F8A7E" }}>
            <Link to="/admin" style={{ color: "#B9B3A5" }}>관리</Link>
            {" › 놀이터"}
          </nav>
          {' '}
          <h1 style={{ margin: "0", fontFamily: 'var(--font)', fontWeight: "900", fontSize: "40px", lineHeight: "1.2" }}>놀이터 관리</h1>
          {' '}
          <p style={{ margin: "0", maxWidth: "680px", color: "#B9B3A5" }}>도깨비불 룰렛 회차를 열고, 끝난 회차의 상품 지급을 챙깁니다. 문주 · 부문주 · 관리자만 볼 수 있어요.</p>
        </div>
      </section>
      {' '}
      <main className="m-main" style={{ flex: "1", width: "100%", maxWidth: "1240px", boxSizing: "border-box", margin: "0 auto", padding: "40px 32px 96px", display: "flex", flexDirection: "column", gap: mobile ? "24px" : "64px" }}>
        {mobile ? (
          <p role="note" style={{ margin: "0", padding: "12px 14px", borderRadius: "8px", background: "#1A1D26", border: "1px solid #4A5062", fontSize: "13px", color: "#B9B3A5" }}>
            회차 만들기 · 고치기는 PC에서 쓰기 좋아요. 여기서는 지급 완료 표시, 회차 취소, 레이스 보기를 할 수 있어요.
          </p>
        ) : null}
        <div style={{ display: mobile ? "none" : "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start" }}>
          <form aria-labelledby="new-title" style={{ flex: "999 1 560px", minWidth: "0", boxSizing: "border-box", background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "10px", padding: "32px", display: "flex", flexDirection: "column", gap: "22px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
              <h2 id="new-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "24px" }}>{v.formTitle}</h2>
              {v.editing ? <button type="button" onClick={v.cancelEdit} style={{ minHeight: "36px", padding: "0 14px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", fontSize: "13px", cursor: "pointer" }}>새 회차 만들기로 돌아가기</button> : null}
            </div>
            {v.editNote ? <p role="note" style={{ margin: "-8px 0 0", fontSize: "14px", color: "#F2B84B" }}>{v.editNote}</p> : null}
            {' '}
            <div className="ft">
              <label htmlFor="r-name">회차 이름</label>
              <input id="r-name" className="in" type="text" maxLength={60} value={v.name} onChange={v.onName} disabled={v.lockRules} />
            </div>
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
              <div style={{ flex: "0 0 160px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <button type="button" onClick={v.pickImage} aria-label="상품 이미지 올리기" style={{ width: "160px", height: "160px", padding: "0", borderRadius: "8px", border: "1px dashed #4A5062", background: "#23262F", color: "#8F8A7E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", cursor: "pointer", overflow: "hidden" }}>
                  {v.prizeImg ? <img src={v.prizeImg} alt="상품 이미지" style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : v.imgBusy ? "올리는 중…" : "상품 이미지 올리기"}
                </button>
                {v.prizeImg ? <button type="button" onClick={v.clearImage} style={{ border: "0", background: "transparent", color: "#8F8A7E", fontSize: "13px", cursor: "pointer", textDecoration: "underline" }}>이미지 빼기</button> : null}
                <input ref={v.fileRef} type="file" accept="image/*" onChange={v.onFile} style={{ display: "none" }} />
              </div>
              {' '}
              <div style={{ flex: "1 1 280px", minWidth: "0", display: "flex", flexDirection: "column", gap: "14px" }}>
                <div className="ft">
                  <label htmlFor="r-prize">상품 이름</label>
                  <input id="r-prize" className="in" type="text" maxLength={100} placeholder="예: 아이템 이름 1개" value={v.prize} onChange={v.onPrize} />
                </div>
                {' '}
                <div className="ft">
                  <label htmlFor="r-desc">상품 설명</label>
                  <textarea id="r-desc" rows={3} maxLength={500} placeholder="수량, 지급 방법 등" value={v.desc} onChange={v.onDesc} style={{ boxSizing: "border-box", padding: "10px 12px", background: "#101218", border: "1px solid #4A5062", borderRadius: "6px", color: "#EDE6D6", width: "100%", resize: "vertical" }} />
                </div>
              </div>
            </div>
            {' '}
            <p role="note" style={{ margin: "-8px 0 0", padding: "10px 14px", borderRadius: "6px", background: "#2A1A18", border: "1px solid #5A2A26", fontSize: "14px", color: "#EDE6D6" }}>상품은 게임 속 아이템만 걸 수 있어요. 현금 · 상품권 · 계좌 이체 같은 현금성 상품은 걸 수 없습니다.</p>
            {' '}
            <fieldset style={{ margin: "0", padding: "0", border: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
              <legend style={{ padding: "0", marginBottom: "8px", fontSize: "14px", color: "#B9B3A5", fontWeight: "500" }}>추첨 시각</legend>
              {' '}
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                <button type="button" onClick={v.whenSame} style={{ minHeight: "36px", padding: "0 14px", borderRadius: "18px", border: `1px solid ${v.sameBorder}`, background: v.sameBg, color: v.sameFg, fontSize: "13px", fontWeight: "700", cursor: "pointer" }}>{"지난 회차와 같게 · "}{v.sameText}</button>
                {' '}
                <span style={{ fontSize: "13px", color: "#8F8A7E" }}>아니면 아래에서 날짜와 시각을 눌러 고르세요.</span>
              </div>
              {' '}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 24px", alignItems: "flex-start" }}>
                <div style={{ flex: "1 1 340px", minWidth: "0", background: "#101218", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", margin: "0 4px 8px" }}>
                    <strong style={{ fontSize: "15px" }}>{v.calTitle}</strong>
                    <span style={{ fontSize: "12px", color: "#8F8A7E" }}>오늘부터 2주 안에서 고를 수 있어요</span>
                  </div>
                  {' '}
                  <div role="presentation" style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px", marginBottom: "4px" }}>
                    {(v.weekHeads as any[]).map((w: any, i_w: number) => (
                      <Fragment key={i_w}>
                        <span style={{ textAlign: "center", fontSize: "12px", fontWeight: "700", color: w.c }}>{w.d}</span>
                      </Fragment>
                    ))}
                  </div>
                  {' '}
                  <div role="radiogroup" aria-label="추첨 날짜" style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px" }}>
                    {(v.calDays as any[]).map((d: any, i_d: number) => (
                      <Fragment key={i_d}>
                        <button type="button" role="radio" aria-checked={d.on} aria-label={d.aria} disabled={d.off} onClick={d.pick} style={{ height: "48px", padding: "0", borderRadius: "6px", border: `1px solid ${d.border}`, background: d.bg, color: d.fg, cursor: d.cursor, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: "1.15" }}>
                          <span style={{ fontSize: "16px", fontWeight: "700" }}>{d.n}</span>
                          <span style={{ fontSize: "10px", fontWeight: "700", color: d.tagC }}>{d.tag}</span>
                        </button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                {' '}
                <div style={{ flex: "1 1 260px", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <span style={{ fontSize: "13px", color: "#8F8A7E" }}>자주 쓰는 시각</span>
                  {' '}
                  <div role="radiogroup" aria-label="추첨 시각" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }}>
                    {(v.timeChips as any[]).map((t: any, i_t: number) => (
                      <Fragment key={i_t}>
                        <button type="button" role="radio" aria-checked={t.on} disabled={t.off} onClick={t.pick} style={{ height: "44px", borderRadius: "6px", border: `1px solid ${t.border}`, background: t.bg, color: t.fg, fontSize: "15px", fontWeight: "700", cursor: t.cursor, fontVariantNumeric: "tabular-nums" }}>{t.label}</button>
                      </Fragment>
                    ))}
                  </div>
                  {' '}
                  {v.customOn ? (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "2px" }}>
                        <select aria-label="시" onChange={v.setHour} className="in" style={{ width: "96px" }} value={v.hh}>
                          {(v.hourOpts as any[]).map((o: any, i_o: number) => (
                            <Fragment key={i_o}>
                              <option value={o.v}>{o.label}</option>
                            </Fragment>
                          ))}
                        </select>
                        <span style={{ color: "#B9B3A5" }}>시</span>
                        {' '}
                        <select aria-label="분" onChange={v.setMin} className="in" style={{ width: "84px" }} value={v.mm}>
                          {(v.minOpts as any[]).map((o: any, i_o: number) => (
                            <Fragment key={i_o}>
                              <option value={o.v}>{o.label}</option>
                            </Fragment>
                          ))}
                        </select>
                        <span style={{ color: "#B9B3A5" }}>분</span>
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
              {' '}
              <div role="status" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 16px", padding: "14px 16px", borderRadius: "8px", background: v.whenBg, border: `1px solid ${v.whenBorder}` }}>
                <span style={{ fontSize: "20px", fontWeight: "800", color: v.whenColor }}>{v.whenText}</span>
                {' '}
                <span style={{ fontSize: "14px", color: "#B9B3A5" }}>{v.whenSub}</span>
              </div>
            </fieldset>
            {' '}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
              <div className="ft">
                <label htmlFor="r-close">접수 마감</label>
                <select id="r-close" className="in" onChange={v.setClose} value={v.close}>
                  {(v.closeOpts as any[]).map((o: any, i_o: number) => (
                    <Fragment key={i_o}>
                      <option value={o.v}>{o.label}</option>
                    </Fragment>
                  ))}
                </select>
              </div>
              {' '}
              <div className="ft">
                <label htmlFor="r-min">최소 참가 인원</label>
                <input id="r-min" className="in" type="number" min="2" max="100" value={v.minPeople} onChange={v.onMin} disabled={v.lockRules} />
              </div>
            </div>
            {' '}
            <p style={{ margin: "-10px 0 0", fontSize: "13px", color: "#8F8A7E" }}>마감 때 최소 인원보다 적으면 회차가 자동으로 취소되고 넣은 포인트는 전부 돌려줍니다.</p>
            {' '}
            <fieldset style={{ margin: "0", padding: "0", border: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
              <legend className="lb" style={{ padding: "0", marginBottom: "8px", fontSize: "14px", color: "#B9B3A5", fontWeight: "500" }}>당첨 방식</legend>
              {' '}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {(v.modes as any[]).map((m: any, i_m: number) => (
                  <Fragment key={i_m}>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px", padding: "0 16px", borderRadius: "6px", border: `1px solid ${m.border}`, cursor: "pointer" }}>
                      <input type="radio" name="win" checked={m.on} onChange={m.pick} disabled={v.lockRules} />
                      {m.label}
                    </label>
                  </Fragment>
                ))}
                {' '}
                {v.isNth ? (
                  <>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                      <label htmlFor="r-n" style={{ fontSize: "14px", color: "#B9B3A5" }}>몇 번째</label>
                      <input id="r-n" className="in" type="number" min="2" value={v.nth} onChange={v.onNth} disabled={v.lockRules} style={{ width: "90px" }} />
                      <span style={{ color: "#B9B3A5" }}>번째 골인</span>
                    </span>
                  </>
                ) : null}
              </div>
              {' '}
              <p style={{ margin: "0", fontSize: "13px", color: "#8F8A7E" }}>
                '마지막 골인'은 모든 구슬이 들어올 때까지 이어져 1분 넘게 걸릴 수 있어요. N번째가 전체 구슬 수보다 크면 마지막 구슬이 당첨입니다.
              </p>
            </fieldset>
            {' '}
            <fieldset style={{ margin: "0", padding: "0", border: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
              <legend style={{ padding: "0", marginBottom: "8px", fontSize: "14px", color: "#B9B3A5", fontWeight: "500" }}>구슬 스킬</legend>
              {' '}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px" }}>
                {(v.skills as any[]).map((k: any, i_k: number) => (
                  <Fragment key={i_k}>
                    <label style={{ display: "flex", alignItems: "center", gap: "10px", minHeight: "44px", padding: "0 14px", borderRadius: "6px", border: `1px solid ${k.border}`, cursor: "pointer" }}>
                      <input type="checkbox" checked={k.on} onChange={k.toggle} disabled={v.lockRules} />
                      <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: k.c }}></span>
                      <span style={{ fontWeight: "700" }}>{k.name}</span>
                    </label>
                  </Fragment>
                ))}
              </div>
              {' '}
              <div className="ft" style={{ marginTop: "8px" }}>
                <label htmlFor="r-every">
                  {"스킬 발동 간격 "}
                  <strong style={{ color: "#EDE6D6" }}>{v.every}초</strong>
                </label>
                {' '}
                <input id="r-every" type="range" min="1.5" max="5" step="0.5" value={v.every} onChange={v.onEvery} disabled={v.lockRules} style={{ width: "100%" }} />
              </div>
            </fieldset>
            {' '}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "14px 16px", borderRadius: "6px", background: "#101218", border: "1px solid #2A2E3A" }}>
              <span style={{ color: "#B9B3A5" }}>한 사람이 넣을 수 있는 포인트</span>
              {' '}
              <strong>제한 없음 · 1P = 구슬 1개</strong>
            </div>
            {' '}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
              <button type="button" onClick={v.saveOpen} disabled={v.busy} style={{ minHeight: "48px", padding: "0 28px", borderRadius: "6px", border: "0", background: "#F2B84B", color: "#101218", fontWeight: "700", cursor: v.busy ? "wait" : "pointer", opacity: v.busy ? 0.6 : 1 }}>{v.openLabel}</button>
              {' '}
              {v.canDraft ? <button type="button" onClick={v.saveDraft} disabled={v.busy} style={{ minHeight: "48px", padding: "0 22px", borderRadius: "6px", border: "1px solid #4A5062", background: "transparent", color: "#EDE6D6", cursor: v.busy ? "wait" : "pointer" }}>임시 저장</button> : null}
              {' '}
              <span style={{ fontSize: "13px", color: "#8F8A7E" }}>열면 놀이터에 바로 보입니다. 마감 전까지 상품과 추첨 시각만 고칠 수 있어요.</span>
            </div>
          </form>
          {' '}
          <aside aria-labelledby="pv-title" style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
            <h2 id="pv-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: "20px", borderBottom: "2px solid #EDE6D6", paddingBottom: "8px" }}>문파원에게 보이는 내용</h2>
            {' '}
            <dl style={{ margin: "0", display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: "10px 16px", fontSize: "15px" }}>
              <dt style={{ color: "#8F8A7E" }}>추첨</dt>
              <dd style={{ margin: "0", fontWeight: "700" }}>{v.whenShort}</dd>
              {' '}
              <dt style={{ color: "#8F8A7E" }}>당첨</dt>
              <dd style={{ margin: "0", fontWeight: "700" }}>{v.modeText}</dd>
              {' '}
              <dt style={{ color: "#8F8A7E" }}>스킬</dt>
              <dd style={{ margin: "0", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {(v.onSkills as any[]).map((k: any, i_k: number) => (
                  <Fragment key={i_k}>
                    <span style={{ fontSize: "13px", fontWeight: "700", padding: "0 10px", borderRadius: "10px", border: `1px solid ${k.c}`, color: k.c }}>{k.name}</span>
                  </Fragment>
                ))}
                {v.noSkills ? (
                  <>
                    <span style={{ color: "#8F8A7E" }}>없음</span>
                  </>
                ) : null}
              </dd>
              {' '}
              <dt style={{ color: "#8F8A7E" }}>발동</dt>
              <dd style={{ margin: "0" }}>{v.everyText}</dd>
            </dl>
            {' '}
            <div style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "8px", padding: "16px 18px", fontSize: "14px", color: "#B9B3A5", display: "flex", flexDirection: "column", gap: "8px" }}>
              <strong style={{ color: "#EDE6D6" }}>추첨은 이렇게 정해져요</strong>
              {' '}
              <span>
                접수가 마감되면 서버가 레이스 번호(시드)를 하나 뽑고, 레이스를 끝까지 먼저 계산해 당첨자와 결과 지문을 저장합니다.
              </span>
              {' '}
              <span>
                레이스 번호는 추첨 30초 전에 공개돼요. 모든 화면이 같은 번호로 같은 계산을 해서 서버 시각에 맞춰 재생하니, 늦게 들어와도 같은 장면과 같은 당첨자를 봅니다.
              </span>
              {' '}
              <span>당첨이 걸린 골인 직전 몇 초는 모든 화면에서 똑같이 슬로 모션으로 보여요.</span>
            </div>
            {' '}
            <Link to={v.testTo} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 18px", border: "1px solid #F2B84B", borderRadius: "6px", color: "#F2B84B", fontWeight: "700", fontSize: "14px" }}>이 설정으로 시험 레이스 보기</Link>
          </aside>
        </div>
        {' '}
        <section aria-labelledby="list-title" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <h2 id="list-title" style={{ margin: "0", fontFamily: 'var(--font)', fontSize: mobile ? "20px" : "28px", borderBottom: "2px solid #EDE6D6", paddingBottom: "12px" }}>회차 목록</h2>
          {' '}
          {mobile ? (
            <ul style={{ listStyle: "none", margin: "4px 0 0", padding: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
              {(v.rounds as any[]).map((r: any, i_r: number) => {
                const acts = (r.actions as any[]).filter((a) => a.label !== '고치기');
                return (
                  <li key={i_r} style={{ background: "#1A1D26", border: "1px solid #2A2E3A", borderRadius: "10px", padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "16px" }}>{r.no}</strong>
                      <span style={{ fontSize: "12px", fontWeight: "700", padding: "1px 10px", borderRadius: "10px", color: r.sfg, background: r.sbg }}>{r.status}</span>
                      <span style={{ marginLeft: "auto", fontSize: "13px", color: r.payColor }}>{r.pay}</span>
                    </div>
                    <div style={{ fontSize: "14px" }}>{r.prize}</div>
                    <div style={{ fontSize: "13px", color: "#8F8A7E" }}>{"추첨 "}{r.when}{" · "}{r.people}{"명 · 구슬 "}{r.orbs}개{r.winner !== "—" ? <>{" · 당첨 "}<strong style={{ color: "#F2B84B" }}>{r.winner}</strong></> : null}</div>
                    {acts.length ? (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "2px" }}>
                        {acts.map((a: any, i_a: number) => (
                          <button key={i_a} type="button" onClick={a.act} style={{ flex: "1 1 auto", minHeight: "44px", padding: "0 12px", borderRadius: "6px", border: `1px solid ${a.border}`, background: "transparent", color: a.color, fontSize: "14px", cursor: "pointer", whiteSpace: "nowrap" }}>{a.label}</button>
                        ))}
                      </div>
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
                  <th scope="col">회차</th>
                  <th scope="col">상품</th>
                  <th scope="col">추첨</th>
                  <th scope="col" style={{ textAlign: "right" }}>참가 · 구슬</th>
                  <th scope="col">상태</th>
                  <th scope="col">당첨자</th>
                  <th scope="col">상품 지급</th>
                  <th scope="col" style={{ textAlign: "right" }}>관리</th>
                </tr>
              </thead>
              <tbody>
                {(v.rounds as any[]).map((r: any, i_r: number) => (
                  <Fragment key={i_r}>
                    <tr>
                      <th scope="row" style={{ fontWeight: "700", whiteSpace: "nowrap" }}>{r.no}</th>
                      <td>{r.prize}</td>
                      <td style={{ color: "#B9B3A5", whiteSpace: "nowrap" }}>{r.when}</td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{r.people}{"명 · "}{r.orbs}개</td>
                      <td>
                        <span style={{ fontSize: "13px", fontWeight: "700", padding: "1px 10px", borderRadius: "10px", whiteSpace: "nowrap", color: r.sfg, background: r.sbg }}>{r.status}</span>
                      </td>
                      <td style={{ fontWeight: "700" }}>{r.winner}</td>
                      <td style={{ whiteSpace: "nowrap", color: r.payColor }}>{r.pay}</td>
                      <td style={{ textAlign: "right" }}>
                        <span style={{ display: "inline-flex", gap: "6px", justifyContent: "flex-end", flexWrap: "wrap" }}>
                          {(r.actions as any[]).map((a: any, i_a: number) => (
                            <button key={i_a} type="button" onClick={a.act} style={{ minHeight: "40px", padding: "0 14px", borderRadius: "6px", border: `1px solid ${a.border}`, background: "transparent", color: a.color, fontSize: "14px", cursor: "pointer", whiteSpace: "nowrap" }}>{a.label}</button>
                          ))}
                        </span>
                      </td>
                    </tr>
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {v.noRounds ? <p style={{ margin: "0", padding: "24px 0", color: "#8F8A7E" }}>아직 만든 회차가 없어요.</p> : null}
          {' '}
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#8F8A7E" }}>회차 취소는 접수 중일 때만 됩니다. 취소하면 넣은 포인트가 전부 돌아가고, 기록은 관리 로그에 남아요.</p>
        </section>
      </main>
      {' '}
      <Footer />
    </div>
  );
}
