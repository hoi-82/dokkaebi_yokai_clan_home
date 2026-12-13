// 도깨비불 룰렛 레이스 계산.
// 서버(RaceSim.java)와 한 줄씩 같은 계산을 해서, 같은 레이스 번호(시드)와 참가자면 어디서나 같은 결과가 나온다.
// 그래서 기기마다 달라질 수 있는 Math.sin/cos/hypot 대신 사칙연산과 sqrt만 쓰는 함수를 쓴다.

export type Rule = 'first' | 'nth' | 'last';
export const SKILL_KEYS = ['push', 'clone', 'zhonya', 'fire', 'swap'] as const;
export type SkillKey = (typeof SKILL_KEYS)[number];

const PI = 3.141592653589793;
const HALF_PI = PI / 2;
const TAU = PI * 2;
const S3 = -1 / 6, S5 = 1 / 120, S7 = -1 / 5040, S9 = 1 / 362880, S11 = -1 / 39916800, S13 = 1 / 6227020800, S15 = -1 / 1307674368000;
export function dsin(x: number): number {
  const k = Math.floor(x / TAU + 0.5);
  let r = x - k * TAU;
  if (r > HALF_PI) r = PI - r;
  else if (r < -HALF_PI) r = -PI - r;
  const r2 = r * r;
  return r * (1 + r2 * (S3 + r2 * (S5 + r2 * (S7 + r2 * (S9 + r2 * (S11 + r2 * (S13 + r2 * S15)))))));
}
export const dcos = (x: number) => dsin(x + HALF_PI);
const len = (x: number, y: number) => Math.sqrt(x * x + y * y);

export type Peg = { x: number; y: number; r: number; k: number; bump?: boolean };
export type Wall = { ax: number; ay: number; bx: number; by: number; e?: number; bouncy?: boolean };
export type Spinner = { x: number; y: number; len: number; a: number; w: number; th?: number };
export type Course = { D: number; B: number; CL: number; CR: number; W: number; H: number; FINISH: number;
  pegs: Peg[]; walls: Wall[]; spinners: Spinner[]; bands: [number, number, string][]; blocks: [number, number][][] };

export function makeCourse(): Course {
  const D = 2550;
  const B = 150;
  const pegs: Peg[] = [], walls: Wall[] = [], spinners: Spinner[] = [];
  for (let row = 0; row < 8; row++) { const y = 250 + row * 46, off = row % 2 ? 28 : 0; for (let x = 40 + off; x <= 700; x += 56) pegs.push({ x, y, r: 6, k: 0.4 }); }
  pegs.push({ x: 255, y: 750, r: 18, k: 1.2, bump: true }, { x: 465, y: 750, r: 18, k: 1.2, bump: true });
  for (const [x, y] of [[180, 1720], [540, 1720], [360, 1810], [110, 1900], [610, 1900], [360, 1990]]) pegs.push({ x, y, r: 22, k: 1.15, bump: true });
  walls.push({ ax: 0, ay: 800, bx: 180, by: 850 }, { ax: 720, ay: 800, bx: 540, by: 850 });
  spinners.push({ x: 150, y: 690, len: 130, a: 0, w: 2.2 }, { x: 360, y: 690, len: 130, a: 0.8, w: -2.2 }, { x: 570, y: 690, len: 130, a: 1.6, w: 2.2 });
  spinners.push({ x: 210, y: 2220, len: 240, a: 0.3, w: 1.3 }, { x: 510, y: 2400, len: 240, a: 1.2, w: -1.3 }, { x: 210, y: 2580, len: 240, a: 2.0, w: 1.3 });
  for (let row = 0; row < 6; row++) {
    const y = 2160 + row * 90;
    for (let x = row % 2 ? 420 : 470; x <= 690; x += 100) pegs.push({ x, y, r: 7, k: 0.5 });
    for (let x = row % 2 ? 30 : 60; x <= 120; x += 100) pegs.push({ x, y: y + 45, r: 7, k: 0.5 });
  }
  walls.push({ ax: 360, ay: 2790, bx: 360, by: 3440 });
  walls.push({ ax: 0, ay: 2900, bx: 290, by: 2960 }, { ax: 360, ay: 3040, bx: 70, by: 3100 }, { ax: 0, ay: 3180, bx: 290, by: 3240 }, { ax: 360, ay: 3320, bx: 70, by: 3380 });
  for (const [x, y] of [[450, 2900], [630, 2900], [540, 2990], [450, 3080], [630, 3080], [540, 3170], [450, 3260], [630, 3260], [540, 3350]]) pegs.push({ x, y, r: 17, k: 1.1, bump: true });
  for (let row = 0; row < 11; row++) { const y = 3520 + row * 44, off = row % 2 ? 24 : 0; for (let x = 30 + off; x <= 690; x += 48) pegs.push({ x, y, r: 8, k: 0.45 }); }
  // 핀 구간 양옆: 맨 끝 핀을 꿰는 지그재그 벽
  const guard = (y0: number, n: number, dy: number, wallX: number, xa: number, xb: number) => {
    const pts: [number, number][] = [[wallX, y0 - 50]];
    for (let k = 0; k < n; k++) pts.push([k % 2 ? xb : xa, y0 + k * dy]);
    pts.push([wallX, y0 + (n - 1) * dy + 50]);
    for (let i = 0; i + 1 < pts.length; i++) walls.push({ ax: pts[i][0], ay: pts[i][1], bx: pts[i + 1][0], by: pts[i + 1][1] });
  };
  guard(250, 8, 46, 0, 40, 68); guard(250, 8, 46, 720, 656, 684);
  guard(3520, 11, 44, 0, 30, 54); guard(3520, 11, 44, 720, 654, 678);
  walls.push({ ax: 0, ay: 4050, bx: 120, by: 4110 }, { ax: 720, ay: 4050, bx: 600, by: 4110 });
  for (const [y, xs] of [[4180, [150, 290, 430, 570]], [4330, [80, 220, 360, 500, 640]], [4480, [150, 290, 430, 570]]] as [number, number[]][]) for (const x of xs) pegs.push({ x, y, r: 30, k: 1.15, bump: true });
  const CL = 316, CR = 404;
  const o: Wall[] = [
    { ax: 0, ay: 2070, bx: CL, by: 2240 }, { ax: 720, ay: 2070, bx: CR, by: 2240 },
    { ax: CL, ay: 2240, bx: CL, by: 2700 + B }, { ax: CR, ay: 2240, bx: CR, by: 2700 + B }];
  for (const w of o) walls.push({ ax: w.ax, ay: w.ay + D, bx: w.bx, by: w.by + D });
  spinners.push({ x: 270, y: 2440 + D, len: 400, a: 0, w: -0.5, th: 8 });
  const bands: [number, number, string][] = [[0, 220, '출발'], [220, 420, '1 방망이 숲'], [640, 220, '2 풍차 고개'], [1600, 480, '4 요괴 눈 범퍼'],
    [2080, 680, '5 도깨비 물레방아'], [2760, 720, '6 갈림길'], [3480, 560, '7 가시덤불'], [4040, 560, '8 회전문'], [4600, 250 + B, '9 외나무 다리'], [4850 + B, 460, '골인 통로']];
  const P = 780, S = P * 2, MOVE = S - 740, up = (y: number) => (y >= 1600 ? y + MOVE : y);
  for (const p of pegs) p.y = up(p.y);
  for (const w of walls) { w.ay = up(w.ay); w.by = up(w.by); }
  for (const sp of spinners) sp.y = up(sp.y);
  for (const bd of bands) bd[0] = up(bd[0]);
  bands.splice(3, 0, [860, S, '3 튕김 협곡']);
  const blocks: [number, number][][] = [];
  const pat = (oy: number, mir: boolean) => {
    const X = (x: number) => (mir ? 720 - x : x);
    const line = (pts: number[][], e: number) => { for (let i = 0; i + 1 < pts.length; i++) walls.push({ ax: X(pts[i][0]), ay: oy + pts[i][1], bx: X(pts[i + 1][0]), by: oy + pts[i + 1][1], e, bouncy: true }); };
    const blk = [[0, 25], [314, 275], [336, 539], [303, 583], [237, 616], [105, 667], [40, 726], [0, 775]];
    line(blk, 0.85);
    blocks.push(blk.map(([x, y]) => [X(x), oy + y]));
    line([[435, 0], [652, 150]], 0.85);
    line([[408, 314], [505, 326]], 0.9);
    line([[610, 320], [709, 308]], 0.9);
    line([[483, 424], [628, 438]], 0.9);
    line([[720, 424], [563, 545], [377, 676]], 0.85);
  };
  pat(860, false); pat(860 + P, true);
  return { D: D + MOVE, B, CL, CR, W: 720, H: 2760 + D + MOVE + B, FINISH: 2680 + D + MOVE + B, pegs, walls, spinners, bands, blocks };
}

export type RunOpts = { skills: SkillKey[]; every: number; rule: Rule; n: number };
export type Frame = { pos: Float32Array; flag: Uint8Array };
export type Fx = { k: SkillKey; x: number; y: number; t: number; r: number };
export type RaceResult = {
  seed: number; frames: Frame[]; fps: number; own: number[]; finished: { o: number; t: number }[]; fx: Fx[];
  log: { t: number; o: number; k: SkillKey }[]; winner: number; winIdx: number; winMarble: number; winT: number; endT: number; fingerprint: string;
};
type Marble = { o: number; x: number; y: number; vx: number; vy: number; slow: number; done: boolean; flash: number };

/** 시드 · 참가자별 구슬 수(순서 그대로) · 규칙으로 레이스를 계산한다. record=false 면 재생 기록을 남기지 않는다(검증용). */
export function makeRun(C: Course, seed: number, counts: number[], opts: RunOpts, record = true) {
  const D = C.D, CL = C.CL, CR = C.CR, W = C.W, H = C.H, R = 10.5, G = 620, FINISH = C.FINISH;
  let s = seed | 0;
  const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pegs = C.pegs, walls = C.walls, spinners = C.spinners.map((x) => ({ ...x }));
  const BK = 32, nb = Math.ceil(H / BK) + 1, pegB: Peg[][] = [], wallB: Wall[][] = [];
  for (let i = 0; i < nb; i++) { pegB.push([]); wallB.push([]); }
  for (const p of pegs) { const a = Math.max(0, Math.floor((p.y - p.r - R) / BK)), b = Math.min(nb - 1, Math.floor((p.y + p.r + R) / BK)); for (let i = a; i <= b; i++) pegB[i].push(p); }
  for (const w of walls) { const a = Math.max(0, Math.floor((Math.min(w.ay, w.by) - 12) / BK)), b = Math.min(nb - 1, Math.floor((Math.max(w.ay, w.by) + 12) / BK)); for (let i = a; i <= b; i++) wallB[i].push(w); }
  const marbles: Marble[] = [];
  const add = (o: number, x: number, y: number, vx: number, vy: number) => marbles.push({ o, x, y, vx, vy, slow: 0, done: false, flash: 0 });
  const bag: number[] = [];
  counts.forEach((n, oi) => { for (let i = 0; i < n; i++) bag.push(oi); });
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp; }
  for (let i = 0; i < bag.length; i++) {
    const x = 20 + (i % 30) * 23.4 + rnd() * 2;
    const y = 16 + Math.floor(i / 30) * 23 + rnd() * 2;
    const vx = (rnd() - 0.5) * 60;
    add(bag[i], x, y, vx, 0);
  }
  const skills = SKILL_KEYS.filter((k) => opts.skills.includes(k)), rule = opts.rule, N = opts.n; // 서버와 같은 순서
  const SLOW_K = 0.45, SLOW_T = 1.1, SLOW_R = 70;
  let t = 0, nextSkill = 2.2, winner = -1, winIdx = -1, winMarble = -1, winT = 0, step = 0;
  const finished: { o: number; t: number }[] = [], fx: Fx[] = [], frames: Frame[] = [], log: { t: number; o: number; k: SkillKey }[] = [];
  function segHit(m: Marble, ax: number, ay: number, bx: number, by: number, thick: number, sp: Spinner | null, e: number | undefined) {
    const ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey;
    let u = ((m.x - ax) * ex + (m.y - ay) * ey) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u;
    const px = ax + ex * u, py = ay + ey * u;
    let dx = m.x - px, dy = m.y - py; const d = len(dx, dy), min = R + thick;
    if (d >= min || d === 0) return;
    dx /= d; dy /= d; m.x = px + dx * min; m.y = py + dy * min;
    const sx = sp ? -sp.w * (py - sp.y) : 0, sy = sp ? sp.w * (px - sp.x) : 0;
    const rvx = m.vx - sx, rvy = m.vy - sy, vn = rvx * dx + rvy * dy;
    const k = 1 + (e || 0.5);
    if (vn < 0) { m.vx -= k * vn * dx; m.vy -= k * vn * dy; m.vx = sx + (m.vx - sx) * 0.98; m.vy = sy + (m.vy - sy) * 0.98; if (e) m.vx += (rnd() - 0.5) * 40; }
  }
  // 두 점 사이에 벽이 있거나, 끝점이 벽에 너무 붙어 있으면 true
  function wallBetween(x1: number, y1: number, x2: number, y2: number) {
    const cr = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    for (const yy of [y1, y2]) {
      const bi = Math.max(0, Math.min(nb - 1, Math.floor(yy / BK)));
      for (const w of wallB[bi]) {
        const d1 = cr(w.ax, w.ay, w.bx, w.by, x1, y1), d2 = cr(w.ax, w.ay, w.bx, w.by, x2, y2), d3 = cr(x1, y1, x2, y2, w.ax, w.ay), d4 = cr(x1, y1, x2, y2, w.bx, w.by);
        if (d1 * d2 < 0 && d3 * d4 < 0) return true;
        const ex = w.bx - w.ax, ey = w.by - w.ay; let u = ((x2 - w.ax) * ex + (y2 - w.ay) * ey) / (ex * ex + ey * ey); u = u < 0 ? 0 : u > 1 ? 1 : u;
        if (len(x2 - w.ax - ex * u, y2 - w.ay - ey * u) < R + 4) return true;
      }
    }
    return false;
  }
  function skill() {
    const live = marbles.filter((m) => !m.done && m.y > 60 && m.y < FINISH - 420);
    if (!live.length) return;
    const m = live[Math.floor(rnd() * live.length)];
    const k = skills[Math.floor(rnd() * skills.length)];
    m.flash = 0.6;
    log.push({ t, o: m.o, k });
    if (k === 'push') {
      for (const o of marbles) {
        if (o === m || o.done) continue;
        const dx = o.x - m.x, dy = o.y - m.y, d = len(dx, dy);
        if (d < 80 && d > 0) { const f = 520 * (1 - d / 80) + 160; o.vx += dx / d * f; o.vy += dy / d * f; }
      }
      fx.push({ k, x: m.x, y: m.y, t, r: 80 });
    } else if (k === 'clone') {
      if (marbles.length < 260) for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + rnd();
        const ca = dcos(a), sa = dsin(a);
        let cx = m.x + ca * 22, cy = m.y + sa * 22;
        if (wallBetween(m.x, m.y, cx, cy)) { cx = m.x + ca * 2; cy = m.y + sa * 2; } // 벽 너머로는 생기지 않게
        add(m.o, cx, cy, m.vx + ca * 90, m.vy + sa * 90);
      }
      fx.push({ k, x: m.x, y: m.y, t, r: 40 });
    } else if (k === 'zhonya') {
      for (const o of marbles) { if (o === m || o.done) continue; if (len(o.x - m.x, o.y - m.y) < SLOW_R) o.slow = SLOW_T; }
      fx.push({ k, x: m.x, y: m.y, t, r: SLOW_R });
    } else if (k === 'fire') { m.vy += 650; fx.push({ k, x: m.x, y: m.y, t, r: 36 }); }
    else if (k === 'swap') {
      const others = marbles.filter((o) => !o.done && o.o !== m.o);
      if (others.length) {
        const o = others[Math.floor(rnd() * others.length)];
        const tx = m.x, ty = m.y; m.x = o.x; m.y = o.y; o.x = tx; o.y = ty;
        o.flash = 0.6; fx.push({ k, x: m.x, y: m.y, t, r: 36 }); fx.push({ k, x: o.x, y: o.y, t, r: 36 });
      }
    }
  }
  const allDone = () => { for (const o of marbles) if (!o.done) return false; return true; };
  function sub(dt: number) {
    t += dt;
    for (const sp of spinners) sp.a += sp.w * dt;
    for (const m of marbles) {
      if (m.done) continue;
      if (m.flash > 0) m.flash -= dt;
      let k = 1; if (m.slow > 0) { m.slow -= dt; k = SLOW_K; }
      m.vy += G * dt * k;
      const sp = len(m.vx, m.vy); if (sp > 1000) { m.vx *= 1000 / sp; m.vy *= 1000 / sp; }
      m.x += m.vx * dt * k; m.y += m.vy * dt * k;
    }
    const act = marbles.filter((m) => !m.done).sort((a, b) => (a.y < b.y ? -1 : a.y > b.y ? 1 : 0));
    for (let it = 0; it < 2; it++) {
      const n = act.length;
      for (let i = 0; i < n; i++) {
        const a = act[i];
        for (let j = i + 1; j < n; j++) {
          const b = act[j]; const dy = b.y - a.y; if (dy > 2 * R) break;
          const dx = b.x - a.x; if (dx > 2 * R || dx < -2 * R) continue;
          const d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R) continue;
          const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d, over = (2 * R - d) / 2;
          a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
          const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vn < 0) { const imp = -0.7 * vn; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; }
        }
      }
      for (const m of act) {
        if (m.done) continue;
        const bi = Math.max(0, Math.min(nb - 1, Math.floor(m.y / BK)));
        for (const p of pegB[bi]) {
          const dy = m.y - p.y, min = R + p.r; if (dy > min || dy < -min) continue;
          const dx = m.x - p.x; if (dx > min || dx < -min) continue;
          const d = len(dx, dy); if (d >= min || d === 0) continue;
          const nx = dx / d, ny = dy / d; m.x = p.x + nx * min; m.y = p.y + ny * min;
          const vn = m.vx * nx + m.vy * ny;
          if (vn < 0) { m.vx -= (1 + p.k) * vn * nx; m.vy -= (1 + p.k) * vn * ny; if (p.bump) { m.vx += nx * 120; m.vy += ny * 120; } }
          m.vx += (rnd() - 0.5) * 6;
        }
        for (const w of wallB[bi]) segHit(m, w.ax, w.ay, w.bx, w.by, 3.9, null, w.e);
        for (const sp of spinners) {
          if (Math.abs(m.y - sp.y) > sp.len / 2 + 12) continue;
          const c = dcos(sp.a) * sp.len / 2, s2 = dsin(sp.a) * sp.len / 2;
          segHit(m, sp.x - c, sp.y - s2, sp.x + c, sp.y + s2, sp.th || 4, sp, undefined);
        }
        if (m.x < R) { m.x = R; if (m.vx < 0) m.vx *= -0.5; }
        if (m.x > W - R) { m.x = W - R; if (m.vx > 0) m.vx *= -0.5; }
        if (m.y < R) { m.y = R; if (m.vy < 0) m.vy = 0; }
        if (m.y > H - R) { m.y = H - R; if (m.vy > 0) m.vy *= -0.3; }
        // 벽 너머로 튕겨 나간 구슬은 가까운 길 안으로 되돌린다
        if (m.y > 2070 + D) {
          let lo = CL + R, hi = CR - R;
          if (m.y < 2240 + D) { const k = (m.y - 2070 - D) / 170; lo = CL * k + R; hi = 720 - (720 - CR) * k - R; }
          if (m.x < lo) { m.x = lo; if (m.vx < 0) m.vx = 0; }
          if (m.x > hi) { m.x = hi; if (m.vx > 0) m.vx = 0; }
        }
        if (m.y > FINISH && m.x > CL - 4 && m.x < CR + 4) {
          m.done = true; finished.push({ o: m.o, t });
          const k = finished.length;
          if (winner < 0) {
            // N번째가 전체 구슬 수보다 크면 마지막 구슬이 당첨
            const win = (rule === 'first' && k === 1) || (rule === 'nth' && (k === N || (k < N && allDone()))) || (rule === 'last' && allDone());
            if (win) { winner = m.o; winIdx = k - 1; winMarble = marbles.indexOf(m); winT = t; }
          }
        }
      }
    }
  }
  const snap = () => {
    if (!record) return;
    const n = marbles.length, pos = new Float32Array(n * 2), flag = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const m = marbles[i]; pos[i * 2] = m.x; pos[i * 2 + 1] = m.y; flag[i] = (m.done ? 1 : 0) | (m.slow > 0 ? 2 : 0) | (m.flash > 0 ? 4 : 0); }
    frames.push({ pos, flag });
  };
  snap();
  const TAIL = 1.7, MAXT = 300;
  const job = {
    done: false, marbles,
    get t() { return t; },
    // 60Hz(서브스텝 4번)로 n스텝 계산, 30fps로 기록
    advance(n: number) {
      for (let q = 0; q < n && !job.done; q++) {
        for (let i = 0; i < 4; i++) sub(1 / 240);
        step++;
        if (t >= nextSkill && skills.length && winner < 0) { skill(); nextSkill = t + opts.every; }
        if (step % 2 === 0) snap();
        if ((winner >= 0 && t > winT + TAIL) || t >= MAXT) job.done = true;
      }
      return job.done;
    },
    result(): RaceResult {
      // 끝까지 당첨이 안 나오면(막힌 구슬 등) 가장 멀리 간 구슬이 당첨
      if (winner < 0) {
        let best = -1, by = -1;
        for (let i = 0; i < marbles.length; i++) { const m = marbles[i]; if (!m.done && m.y > by) { by = m.y; best = i; } }
        if (best < 0 && finished.length) { winner = finished[finished.length - 1].o; winIdx = finished.length - 1; }
        else if (best >= 0) { winner = marbles[best].o; winMarble = best; }
        winT = t;
      }
      let h = 0x811c9dc5;
      const mix = (v: number) => { h ^= v & 0xff; h = Math.imul(h, 0x01000193) >>> 0; };
      mix(seed); mix(seed >> 8); finished.forEach((f) => mix(f.o)); mix(winner + 1); mix(winIdx); mix(winIdx >> 8);
      const hex = ('00000000' + h.toString(16).toUpperCase()).slice(-8);
      return { seed, frames, fps: 30, own: marbles.map((m) => m.o), finished: finished.slice(), fx: fx.slice(), log: log.slice(), winner, winIdx, winMarble, winT,
        endT: record ? Math.min(t, (frames.length - 1) / 30) : t, fingerprint: hex.slice(0, 4) + '-' + hex.slice(4) };
    },
  };
  return job;
}

/** 당첨이 걸린 골인 직전부터 재생 속도를 낮춘다 (기록은 그대로, 보여 주는 속도만 바뀜) */
export function speedAt(res: RaceResult | null, pt: number) {
  if (!res || res.winner < 0) return 1;
  const d = res.winT - pt, LOW = 0.22;
  const ease = (x: number) => x * x * (3 - 2 * x);
  if (d > 2.0) return 1;
  if (d > 0.8) return 1 - (1 - LOW) * ease((2.0 - d) / 1.2);
  if (d >= -0.35) return LOW;
  if (d > -1.1) return LOW + (1 - LOW) * ease((-0.35 - d) / 0.75);
  return 1;
}

/** 출발 뒤 흐른 실제 시간(초)을 레이스 재생 위치로 바꾼다 (슬로 모션 구간 반영) */
export function playAt(res: RaceResult, wall: number) {
  let pt = 0, w = 0;
  const dt = 1 / 120;
  while (w < wall && pt < res.endT) { pt = Math.min(res.endT, pt + dt * speedAt(res, pt)); w += dt; }
  return pt;
}

export type Shot = { t: number; d: number; k: number; kind: 'lead' | 'tail' | 'pack' | 'me' | 'skill'; z: number };
/** 하이라이트 화면 이동: 기록만으로 정하므로 모두 같은 순서로 같은 구슬을 비춘다 */
export function planShots(res: RaceResult, meOwner: number): Shot[] {
  const F = res.frames, fps = res.fps, last = F.length - 1;
  let sd = (res.seed * 2654435761) >>> 0;
  const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const at = (t: number) => F[Math.max(0, Math.min(last, Math.round(t * fps)))];
  const alive = (fr: Frame, i: number) => i < fr.flag.length && !(fr.flag[i] & 1);
  const end = res.winner >= 0 ? res.winT - 2.2 : res.endT;
  const order: Shot['kind'][] = ['skill', 'tail', 'pack', 'me', 'skill', 'pack', 'tail', 'lead'];
  const shots: Shot[] = []; let t = 0, oi = 0, prev = -1;
  while (t < end) {
    let kind: Shot['kind'] = t < 4 ? 'lead' : order[oi++ % order.length];
    const d = 3.6 + rnd() * 1.4; let k = -1, z = 1.2;
    const A = at(t), E = at(t + d);
    const ids: number[] = []; for (let i = 0; i < A.flag.length; i++) if (alive(A, i) && alive(E, i) && i !== prev) ids.push(i);
    if (!ids.length) { t += d; continue; }
    const y = (i: number) => A.pos[i * 2 + 1];
    if (kind === 'skill') {
      const g = res.fx.find((f) => f.t > t + 1 && f.t < t + d - 1);
      if (g) {
        const Bf = at(g.t); let best = 1e9;
        for (const i of ids) { if (!alive(Bf, i)) continue; const dd = Math.hypot(Bf.pos[i * 2] - g.x, Bf.pos[i * 2 + 1] - g.y); if (dd < best) { best = dd; k = i; } }
        z = 1.35;
      }
      if (k < 0) kind = 'pack';
    }
    if (kind === 'me') { let b = -1; for (const i of ids) if (res.own[i] === meOwner && y(i) > b) { b = y(i); k = i; } if (k < 0) kind = 'pack'; }
    if (kind === 'lead') { k = ids.reduce((a, b) => (y(b) > y(a) ? b : a)); z = 1; }
    if (kind === 'tail') k = ids.reduce((a, b) => (y(b) < y(a) ? b : a));
    if (kind === 'pack') { const srt = ids.slice().sort((a, b) => y(a) - y(b)); k = srt[Math.floor(srt.length * (0.3 + rnd() * 0.4))]; }
    shots.push({ t, d, k, kind, z }); prev = k; t += d;
  }
  return shots;
}

export const PALETTE: [string, string][] = [
  ['#E2604E', '#6E2016'], ['#4FC1A6', '#1B5A4B'], ['#8FA8FF', '#2C3E86'], ['#C58BE8', '#55256F'], ['#F08FB2', '#7A2E4C'], ['#9BD36A', '#3E6420'],
  ['#F59A4A', '#7A3E10'], ['#EDE6D6', '#6B655A'], ['#F2B84B', '#8A5A12'], ['#6FD3E8', '#1E5B66'], ['#D9A86C', '#6A4A22'], ['#B48CFF', '#45307A'],
];
export const SKILL_NAMES: Record<SkillKey, string> = { push: '밀치기', clone: '분신술', zhonya: '존야', fire: '도깨비불', swap: '둔갑술' };
export const SKILL_COLORS: Record<SkillKey, string> = { push: '#E2604E', clone: '#C58BE8', zhonya: '#8FA8FF', fire: '#F59A4A', swap: '#4FC1A6' };
