/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import RouletteRaceView from '../views/RouletteRaceView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { clock, ownerColor } from '../lib/play';
import {
  makeCourse, makeRun, planShots, playAt, speedAt, SKILL_COLORS, SKILL_KEYS, SKILL_NAMES,
  type Course, type RaceResult, type Rule, type Shot, type SkillKey,
} from '../lib/race';
import { PageMessage, Shell } from '../components/ui';

type Owner = { name: string; n: number; c: string; d: string; me: boolean; bg: string };
type Setup = { seed: number; owners: Owner[]; me: number; skills: SkillKey[]; every: number; rule: Rule; n: number; ruleText: string };
type Frame = { n: number; pos: ArrayLike<number>; flag: ArrayLike<number> };

const COURSE = makeCourse();
const MK = 0.1;
const r1 = (n: number) => Math.round(n * 10) / 10;
const FX: Record<SkillKey, [string, string]> = {
  push: [SKILL_COLORS.push, 'transparent'], clone: [SKILL_COLORS.clone, 'rgba(197, 139, 232, 0.25)'], zhonya: [SKILL_COLORS.zhonya, 'rgba(143, 168, 255, 0.14)'],
  fire: [SKILL_COLORS.fire, 'rgba(245, 154, 74, 0.3)'], swap: [SKILL_COLORS.swap, 'transparent'],
};
const WHY: Record<Shot['kind'], string> = { lead: '선두', tail: '꼴찌 추격', pack: '중간 무리', me: '내 구슬', skill: '스킬 순간' };

/** 코스 그림(변하지 않는 부분)은 한 번만 만든다 */
const STATIC = (() => {
  const C = COURSE;
  const seg = (w: Course['walls'][number], k: number) => {
    const dx = w.bx - w.ax, dy = w.by - w.ay, T = k === 1 ? 7.8 : 2;
    return { l: r1(w.ax * k - T / 2), t: r1(w.ay * k - T / 2), w: r1(Math.hypot(dx, dy) * k + T), h: T, o: T / 2, deg: r1((Math.atan2(dy, dx) * 180) / Math.PI), c: w.bouncy ? '#C98B4B' : '#4A5062' };
  };
  const poly = (pts: [number, number][], k: number) => pts.map(([x, y]) => `${r1(x * k)}px ${r1(y * k)}px`).join(', ');
  return {
    walls: C.walls.map((w) => seg(w, 1)),
    miniWalls: C.walls.map((w) => seg(w, MK)),
    pegs: C.pegs.map((p) => ({ l: p.x - p.r, t: p.y - p.r, s: p.r * 2, bump: !!p.bump, bg: p.bump ? '#3A1A1A' : '#4A5062', border: p.bump ? '3px solid #E2604E' : '0' })),
    blocks: C.blocks.map((b) => ({ h: C.H, clip: `polygon(${poly(b, 1)})` })),
    miniBlocks: C.blocks.map((b) => ({ h: Math.round(C.H * MK), clip: `polygon(${poly(b, MK)})` })),
    bands: C.bands.map(([t, h, label]) => ({ t, h, label, bg: '#0B0C10' })),
    miniBands: C.bands.map(([t, h]) => ({ t: r1(t * MK), h: r1(h * MK), bg: '#0B0C10' })),
  };
})();

const ruleOf = (rule: string, n: number): { rule: Rule; n: number; text: string } =>
  rule === 'last' ? { rule: 'last', n: 0, text: '마지막 골인' } : rule === 'nth' ? { rule: 'nth', n, text: `${n}번째 골인` } : { rule: 'first', n: 1, text: '첫 번째 골인' };

/**
 * 레이스 계산 · 재생 · 화면 이동을 맡는다.
 * live 면 서버 시각(출발 = 추첨 시각)에 맞춰 재생 위치를 정하고, 아니면 처음부터 다시 보기로 재생한다.
 */
class Engine {
  S: Setup;
  job: ReturnType<typeof makeRun>;
  res: RaceResult | null = null;
  shots: Shot[] | null = null;
  shot: Shot | null = null;
  phase: 'calc' | 'ready' | 'play' = 'calc';
  pt = 0; cd = 0;
  cam = { fx: 360, fy: 380, z: 1 };
  fr: Frame | null = null;
  follow: 'hl' | 'lead' | 'me' = 'hl';
  paused = false;
  live: boolean;
  startAt: number | null; // 출발 시각(서버 시각 ms). null 이면 계산이 끝나고 3초 뒤 출발
  resync = 0;
  constructor(S: Setup, live: boolean, startAt: number | null) {
    this.S = S; this.live = live; this.startAt = startAt;
    this.job = makeRun(COURSE, S.seed, S.owners.map((o) => o.n), { skills: S.skills, every: S.every, rule: S.rule, n: S.n });
  }
  tick(dt: number, now: number) {
    if (this.phase === 'calc') {
      const t0 = performance.now();
      while (!this.job.done && performance.now() - t0 < 22) this.job.advance(30);
      if (this.job.done) {
        this.res = this.job.result();
        this.shots = planShots(this.res, this.S.me);
        this.phase = 'ready';
        this.cd = 2.99;
        // 이미 끝난 레이스면 다시 보기로 바로 재생
        if (this.live && this.startAt != null && now - this.startAt >= this.res.endT * 1000 + 3000) { this.live = false; this.startAt = null; }
      }
    } else if (this.phase === 'ready') {
      if (this.live && this.startAt != null) {
        this.cd = (this.startAt - now) / 1000;
        if (this.cd <= 0) { this.phase = 'play'; this.pt = playAt(this.res!, (now - this.startAt) / 1000); }
      } else {
        this.cd -= dt;
        if (this.cd <= 0) this.phase = 'play';
      }
    } else if (this.res) {
      const res = this.res;
      if (this.live && this.startAt != null) {
        // 실시간: 서버 시각에 맞춰 재생. 가끔 정확한 위치로 다시 맞춘다.
        this.resync -= dt;
        if (this.resync <= 0) { this.resync = 2; this.pt = playAt(res, (now - this.startAt) / 1000); }
        else this.pt = Math.min(res.endT, this.pt + dt * speedAt(res, this.pt));
        if (this.pt >= res.endT) this.live = false; // 끝나면 다시 보기로
      } else if (!this.paused) this.pt = Math.min(res.endT, this.pt + dt * speedAt(res, this.pt));
    }
    this.moveCam(dt);
  }
  frameAt(pt: number): Frame {
    const res = this.res!, F = res.frames, f = Math.min(F.length - 1, pt * res.fps), i = Math.floor(f), a = f - i;
    const A = F[i], B = F[Math.min(F.length - 1, i + 1)];
    const n = A.flag.length, pos = new Array(n * 2);
    for (let k = 0; k < n; k++) {
      const done = A.flag[k] & 1, bOk = k < B.flag.length && !(B.flag[k] & 1);
      pos[k * 2] = done || !bOk ? A.pos[k * 2] : A.pos[k * 2] + (B.pos[k * 2] - A.pos[k * 2]) * a;
      pos[k * 2 + 1] = done || !bOk ? A.pos[k * 2 + 1] : A.pos[k * 2 + 1] + (B.pos[k * 2 + 1] - A.pos[k * 2 + 1]) * a;
    }
    return { n, pos, flag: A.flag };
  }
  slowAmt() { return this.res && this.phase === 'play' ? (1 - speedAt(this.res, this.pt)) / 0.78 : 0; }
  moveCam(dt: number) {
    const C = COURSE;
    let fr: Frame;
    if (this.res) fr = this.frameAt(this.pt);
    else { const ms = this.job.marbles; fr = { n: ms.length, pos: ms.flatMap((m) => [m.x, m.y]), flag: ms.map((m) => (m.done ? 1 : 0)) }; }
    this.fr = fr;
    let yLead = 0, yMe = 0;
    for (let k = 0; k < fr.n; k++) {
      if (fr.flag[k] & 1) continue;
      const y = fr.pos[k * 2 + 1];
      if (y > yLead) yLead = y;
      if (this.res && this.res.own[k] === this.S.me && y > yMe) yMe = y;
    }
    let y = this.follow === 'me' && yMe ? yMe : yLead;
    let nx = 360, z0 = 1, focus = false;
    this.shot = null;
    if (this.follow === 'hl' && this.phase === 'play' && this.shots) {
      const sh = this.shots.find((q) => this.pt >= q.t && this.pt < q.t + q.d);
      if (sh && sh.k < fr.n && !(fr.flag[sh.k] & 1)) { this.shot = sh; focus = sh.z > 1; y = fr.pos[sh.k * 2 + 1] + (focus ? 0 : 60); nx = fr.pos[sh.k * 2]; z0 = sh.z; }
    }
    if (this.phase !== 'play') y = 0;
    else if (this.res && this.res.winner >= 0 && this.pt >= this.res.winT + 1.1) { y = C.H; z0 = 1; }
    const base = Math.max(0, Math.min(C.H - 760, y - (focus ? 380 : 320)));
    const s = this.slowAmt();
    const n0x = z0 > 1 ? nx : 360, n0y = focus ? y : base + 380;
    let wx = n0x, wy = n0y;
    if (s > 0 && this.res) {
      const k = this.res.winMarble;
      if (k >= 0 && k < fr.n) { wx = fr.pos[k * 2]; wy = fr.pos[k * 2 + 1]; }
    }
    const tgt = { fx: n0x + (wx - n0x) * s, fy: n0y + (wy - n0y) * s, z: z0 + (1.75 - z0) * s };
    const k = Math.min(1, dt * (this.follow === 'hl' && s === 0 ? 2.4 : 5));
    this.cam.fx += (tgt.fx - this.cam.fx) * k;
    this.cam.fy += (tgt.fy - this.cam.fy) * k;
    this.cam.z += (tgt.z - this.cam.z) * k;
  }
  camXform() {
    const z = this.cam.z;
    const tx = Math.max(720 - 720 * z, Math.min(0, 360 - this.cam.fx * z));
    const ty = Math.max(760 - COURSE.H * z, Math.min(0, 380 - this.cam.fy * z));
    return { tx, ty, z };
  }
}

export default function RouletteRacePage() {
  const { me } = useAuth();
  const role = roleName(me);
  const [sp] = useSearchParams();
  const id = sp.get('id');
  const test = sp.get('test') === '1';
  const { data, error, reload } = useApi<any>(!test && id ? `/api/roulette/${id}` : null);
  const offset = useRef(0);
  if (data?.serverNow) offset.current = new Date(data.serverNow).getTime() - Date.now();
  const now = () => Date.now() + offset.current;
  const [testSeed, setTestSeed] = useState(() => 1 + Math.floor(Math.random() * 9999));

  // 시험 레이스: 관리 화면에서 넘긴 설정 + 임의 참가자 8명
  const setup: Setup | null = useMemo(() => {
    if (test) {
      const r = ruleOf(sp.get('rule') ?? 'first', Math.max(2, Number(sp.get('n')) || 10));
      const skills = (sp.get('skills') ?? SKILL_KEYS.join(',')).split(',').filter((k): k is SkillKey => (SKILL_KEYS as readonly string[]).includes(k));
      const every = Math.min(5, Math.max(1.5, Number(sp.get('every')) || 2.5));
      let s = testSeed;
      const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
      const owners = Array.from({ length: 8 }, (_, i) => {
        const [c, d] = ownerColor(i, false);
        return { name: `시험 ${i + 1}`, n: 5 + Math.floor(rnd() * 26), c, d, me: false, bg: c };
      });
      return { seed: testSeed, owners, me: -1, skills, every, rule: r.rule, n: r.n, ruleText: r.text };
    }
    if (!data || data.seed == null) return null;
    const r = ruleOf(data.rule, data.n);
    const es = (data.entrants ?? []) as any[];
    const owners = es.map((e) => { const [c, d] = ownerColor(e.idx, !!e.me); return { name: e.name, n: e.orbs, c, d, me: !!e.me, bg: c }; });
    const skills = ((data.skills ?? []) as string[]).filter((k): k is SkillKey => (SKILL_KEYS as readonly string[]).includes(k));
    return { seed: data.seed, owners, me: es.findIndex((e) => e.me), skills, every: Number(data.every), rule: r.rule, n: r.n, ruleText: r.text };
  }, [test, testSeed, sp, data?.id, data?.seed]); // eslint-disable-line react-hooks/exhaustive-deps

  const engRef = useRef<Engine | null>(null);
  const setupRef = useRef<Setup | null>(null);
  if (setup !== setupRef.current) {
    setupRef.current = setup;
    engRef.current = setup ? new Engine(setup, !test, test ? null : new Date(data.drawAt).getTime()) : null;
  }

  const [, force] = useState(0);
  useEffect(() => {
    let raf = 0, last = 0;
    const loop = (ts: number) => {
      const dt = last ? Math.min((ts - last) / 1000, 1 / 20) : 1 / 60;
      last = ts;
      engRef.current?.tick(dt, now());
      force((n) => (n + 1) % 1e9);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 레이스 번호 공개 시각, 결과 공개 시각에 다시 불러온다
  const revealAt = data?.revealAt ? new Date(data.revealAt).getTime() : 0;
  const drawAt = data?.drawAt ? new Date(data.drawAt).getTime() : 0;
  const hasResult = !!data?.result;
  const winTime = engRef.current?.res?.winT;
  useEffect(() => {
    if (test || !data) return;
    const targets: number[] = [];
    if (data.seed == null) {
      if (data.status === 'OPEN' || data.status === 'CLOSED') targets.push(Math.max(revealAt, new Date(data.closeAt).getTime()) + 1500);
    } else if (!hasResult && winTime != null) targets.push(drawAt + winTime * 1000 + 2500);
    const waits = targets.map((x) => x - now()).filter((x) => x > -60000).map((x) => Math.max(1000, x));
    if (!waits.length) return;
    const t = setTimeout(() => { reload(); }, Math.min(...waits));
    return () => clearTimeout(t);
  }, [test, data, revealAt, drawAt, hasResult, winTime, reload]); // eslint-disable-line react-hooks/exhaustive-deps

  // 처음 들어올 때 서버 처리(마감)를 한 번 깨운다
  useEffect(() => { if (!test && id) api('/api/play').catch(() => {}); }, [test, id]);

  if (!test && !id) return <Shell active="놀이터"><PageMessage>회차를 골라 주세요.</PageMessage></Shell>;
  if (test && !me?.isAdmin) return <Shell active="놀이터"><PageMessage>{me ? '시험 레이스는 관리자만 볼 수 있어요.' : '불러오는 중…'}</PageMessage></Shell>;
  if (error) return <Shell active="놀이터"><PageMessage>{error}</PageMessage></Shell>;
  if (!test && !data) return <Shell active="놀이터"><PageMessage>불러오는 중…</PageMessage></Shell>;

  const E = engRef.current;
  const backTo = test ? '/play/admin' : `/play/roulette?id=${id}`;
  const backLabel = test ? '놀이터 관리' : '도깨비불 룰렛';
  const title = test ? '시험 레이스' : data.name;
  const prizeName = test ? '시험 상품' : data.prizeName;

  // 레이스 번호가 아직 없으면(추첨 전 · 취소) 기다림 화면
  if (!E) {
    const t = now();
    const cancelled = data.status === 'CANCELLED';
    const head = cancelled ? '회차 취소' : '추첨 전';
    const msg = cancelled
      ? `이 회차는 취소됐어요${data.cancelReason ? ` (${data.cancelReason})` : ''}.`
      : data.status === 'DRAFT' ? '아직 열리지 않은 회차예요.' : '레이스 번호는 추첨 30초 전에 공개돼요';
    const v = waitVals(role, title, backTo, backLabel, prizeName, ruleOf(data.rule, data.n).text, head, msg,
      cancelled || data.status === 'DRAFT' ? '' : `추첨까지 ${clock((drawAt - t) / 1000)}`);
    return <RouletteRaceView v={v} />;
  }

  return <RouletteRaceView v={raceVals(E, { role, title, backTo, backLabel, prizeName, test, server: test ? null : data, restart: () => setTestSeed((s) => s + 1) })} />;
}

function emptyBoard() {
  return {
    courseH: COURSE.H, finishY: COURSE.FINISH, finishLineY: COURSE.FINISH - 1, finishLabelY: COURSE.FINISH - 16,
    walls: STATIC.walls, miniWalls: STATIC.miniWalls, blocks: STATIC.blocks, miniBlocks: STATIC.miniBlocks, pegs: STATIC.pegs, bands: STATIC.bands, miniBands: STATIC.miniBands,
    miniH: Math.round(COURSE.H * MK),
  };
}

function waitVals(role: string, title: string, backTo: string, backLabel: string, prizeName: string, ruleText: string, head: string, msg: string, sub: string) {
  return {
    ...emptyBoard(), role, title, backTo, backLabel, prizeName, live: false, replay: false, canRestart: false, ruleText, goalHint: '',
    camOn: false, camX: 0, camY: 0, camZ: 1, frameBorder: '#2A2E3A', vignette: 0, slowOn: false,
    marbles: [], mini: [], fx: [], skillLog: [], spinners: COURSE.spinners.map((s) => ({ l: s.x, t: s.y, w: s.len, h: (s.th || 4) * 2, deg: r1((s.a * 180) / Math.PI) })),
    viewL: 0, viewT: 0, viewW: 72, viewH: 76,
    elapsed: '0.0', endText: '0.0', doneCount: 0, allCount: 0, myAlive: '—', leaders: [], finished: [], noFinish: true, follows: [],
    hasWinner: false, calcOn: true, calcHead: head, calcTitle: msg, calcPct: 0, calcText: sub, readyOn: false,
    serverChip: head, serverColor: '#8F8A7E', serverBorder: '#4A5062', syncTitle: '아직 레이스 전이에요',
    syncText: '추첨 30초 전에 서버가 레이스 번호를 공개해요. 모든 화면이 같은 번호로 같은 레이스를 계산해 서버 시각에 맞춰 함께 봅니다.',
    raceNo: '----', fingerprint: '—', fpColor: '#8F8A7E', syncAt: '대기 중',
  };
}

function raceVals(E: Engine, o: { role: string; title: string; backTo: string; backLabel: string; prizeName: string; test: boolean; server: any; restart: () => void }) {
  const C = COURSE, S = E.S, ow = S.owners, ME = S.me, res = E.res, phase = E.phase;
  if (!E.fr) E.moveCam(0);
  const fr = E.fr!, pt = E.pt;
  const own = res ? res.own : E.job.marbles.map((m) => m.o);
  const marbles: any[] = [], mini: any[] = [];
  let hlAt: { x: number; y: number; o: number } | null = null;
  const count = ow.map(() => 0), best = ow.map(() => 0);
  for (let k = 0; k < fr.n; k++) {
    const oi = own[k], w = ow[oi], fl = fr.flag[k];
    if (fl & 1) { best[oi] = C.FINISH; continue; }
    const x = fr.pos[k * 2], y = fr.pos[k * 2 + 1];
    count[oi]++; if (y > best[oi]) best[oi] = y;
    let glow = 'none';
    if (fl & 4) glow = `0 0 18px 6px ${w.c}`;
    if (w.me) glow = '0 0 0 2px #FFFFFF' + (glow === 'none' ? '' : `, ${glow}`);
    if (fl & 2) glow = '0 0 0 2px #8FA8FF, 0 0 10px #8FA8FF';
    if (E.shot && E.shot.kind !== 'lead' && k === E.shot.k) { glow = `0 0 0 3px #101218, 0 0 0 5px ${w.c}, 0 0 18px 6px ${w.c}`; hlAt = { x, y, o: oi }; }
    marbles.push({ l: r1(x - 10.5), t: r1(y - 10.5), bg: w.bg, glow });
    mini.push({ l: r1(x * MK - 1.5), t: r1(y * MK - 1.5), c: w.c });
  }
  const spinners = C.spinners.map((s) => ({ l: s.x, t: s.y, w: s.len, h: (s.th || 4) * 2, deg: r1((((s.a + s.w * pt) * 180) / Math.PI) % 360) }));
  const playing = phase === 'play' && !!res;
  const skillLog = (playing ? res!.log : []).filter((g) => pt >= g.t && pt < g.t + 1.5).slice(-4).map((g) => {
    const age = pt - g.t, w = ow[g.o];
    return {
      name: w.name, skill: SKILL_NAMES[g.k], c: FX[g.k][0], ball: w.bg, oc: w.c, bg: w.me ? 'rgba(42, 36, 24, 0.92)' : 'rgba(16, 18, 24, 0.88)',
      o: Math.round((age < 1 ? Math.min(1, age / 0.12) : Math.max(0, 1 - (age - 1) / 0.5)) * 100) / 100, y: age < 0.12 ? r1((1 - age / 0.12) * 8) : 0,
    };
  });
  const fx = (playing ? res!.fx : []).filter((f) => pt >= f.t && pt < f.t + 0.7).map((f) => {
    const age = pt - f.t, p = f.k === 'zhonya' ? 1 : 0.3 + 0.7 * (age / 0.7);
    return { l: r1(f.x - f.r * p), t: r1(f.y - f.r * p), s: r1(f.r * 2 * p), c: FX[f.k][0], fill: FX[f.k][1], o: r1(1 - age / 0.7) };
  });
  const order = ow.map((_, i) => i).sort((a, b) => best[b] - best[a]);
  const leaders = order.map((i) => ({ name: ow[i].name, c: ow[i].c, count: count[i], pct: Math.round(Math.min(100, (best[i] / C.FINISH) * 100)), rowBg: ow[i].me ? '#2A2418' : 'transparent' }));
  const fin = playing ? res!.finished.filter((f) => f.t <= pt) : [];
  const won = playing && res!.winner >= 0 && pt >= res!.winT;
  const start = Math.max(0, fin.length - 12);
  const finished = fin.slice(start).map((f, j) => {
    const idx = start + j, win = won && idx === res!.winIdx;
    return { no: idx + 1, name: ow[f.o].name, c: ow[f.o].c, bg: win ? '#2A2418' : '#1A1D26', border: win ? '#F2B84B' : '#2A2E3A' };
  });
  const goalHint = S.rule === 'first' ? '첫 번째로 들어온 구슬이 당첨' : S.rule === 'nth' ? `${S.n}번째로 들어온 구슬이 당첨` : `맨 마지막 구슬이 당첨 · ${marbles.length}개 남음`;
  const showWin = playing && res!.winner >= 0 && pt >= res!.winT + 1.2;
  const w = showWin ? ow[res!.winner] : null;
  const follows = ([['hl', '하이라이트'], ['lead', '선두'], ['me', '내 구슬']] as const)
    .filter(([k]) => k !== 'me' || ME >= 0)
    .map(([k, label]) => {
      const on = E.follow === k;
      return { label, on: on ? 'true' : 'false', pick: () => { E.follow = k; }, bg: on ? '#EDE6D6' : 'transparent', fg: on ? '#101218' : '#EDE6D6' };
    });
  const cam = E.camXform();
  // 하이라이트 구슬 위 닉네임 표: 판 좌표를 화면(720×760) 좌표로 바꿔 넘긴다. 글자는 확대·축소하지 않는다.
  const hlTag = hlAt ? (() => {
    const hw = ow[hlAt.o], x = hlAt.x * cam.z + cam.tx, top = (hlAt.y - 10.5 - 5) * cam.z + cam.ty;
    return x > -40 && x < 760 && top > 0 && top < 760 ? { x: r1(x), y: r1(top), name: hw.name, c: hw.c, me: !!hw.me } : null;
  })() : null;
  const sh = playing && E.slowAmt() <= 0 ? E.shot : null, sho = sh ? ow[own[sh.k]] : null;
  const sAmt = Math.max(0, Math.min(1, E.slowAmt()));
  const speed = playing ? speedAt(res, pt) : 1;
  const endT = res ? res.endT : 1;

  // 서버 결과와 내 화면 계산이 같은지
  const srv = o.server?.result;
  const match = res && srv ? srv.fingerprint === res.fingerprint : null;
  const fp = res ? res.fingerprint : '계산 중…';
  const live = E.live && !o.test;
  let serverChip: string, serverColor: string, serverBorder: string, syncTitle: string;
  if (!res) { serverChip = '레이스 계산 중'; serverColor = '#8FA8FF'; serverBorder = '#2C3E86'; syncTitle = '레이스를 계산하고 있어요'; }
  else if (o.test) { serverChip = '시험 레이스 · 기록 안 남음'; serverColor = '#B9B3A5'; serverBorder = '#4A5062'; syncTitle = '시험 레이스'; }
  else if (match === false) { serverChip = '서버 결과와 다름'; serverColor = '#E2604E'; serverBorder = '#6E2016'; syncTitle = '서버 결과와 달라요'; }
  else if (match) { serverChip = '서버 결과와 같음'; serverColor = '#4FC1A6'; serverBorder = '#1B5A4B'; syncTitle = '같은 레이스, 같은 결과'; }
  else { serverChip = '계산 완료 · 서버 시각에 맞춰 재생'; serverColor = '#4FC1A6'; serverBorder = '#1B5A4B'; syncTitle = '같은 레이스, 같은 결과'; }
  const syncText = o.test
    ? '관리 화면에서 고른 설정으로 임의 참가자 8명을 굴려 보는 시험 레이스예요. 기록과 포인트에는 아무 영향이 없어요.'
    : match === false
      ? '이 기기에서 계산한 결과가 서버와 달라요. 당첨자는 서버 결과가 기준입니다. 화면을 새로 고쳐 보세요.'
      : '추첨 30초 전에 서버가 레이스 번호를 공개하면, 모든 화면이 같은 번호로 같은 레이스를 계산해 서버 시각에 맞춰 재생해요. 언제 들어와도 같은 장면과 같은 당첨자를 봐요.';
  const winnerName = w ? (srv && match === false ? srv.winnerName : w.name) : '';

  return {
    ...emptyBoard(),
    role: o.role, title: o.title, backTo: o.backTo, backLabel: o.backLabel, prizeName: o.prizeName,
    live, replay: !live && playing, canRestart: o.test, ruleText: S.ruleText, goalHint,
    camOn: !!sho, camBall: sho ? sho.bg : '#000000', camColor: sho ? sho.c : '#EDE6D6', camName: sho ? sho.name : '', camWhy: sh ? WHY[sh.kind] : '',
    camX: r1(cam.tx), camY: r1(cam.ty), camZ: Math.round(cam.z * 1000) / 1000,
    frameBorder: sAmt > 0.05 ? '#F2B84B' : '#2A2E3A',
    vignette: Math.round(sAmt * 85) / 100, slowOn: sAmt > 0.04, slowO: Math.round(Math.min(1, sAmt * 1.6) * 100) / 100,
    slowWhat: S.rule === 'first' ? '첫 골인 직전' : S.rule === 'nth' ? `${S.n}번째 골인 직전` : '마지막 골인 직전', speedText: (Math.round(speed * 100) / 100).toFixed(2),
    marbles, mini, fx, skillLog, spinners, hlTag,
    viewL: r1((-cam.tx / cam.z) * MK), viewT: r1((-cam.ty / cam.z) * MK), viewW: r1((720 / cam.z) * MK), viewH: r1((760 / cam.z) * MK),
    elapsed: r1(pt).toFixed(1), endText: r1(endT).toFixed(1), doneCount: fin.length, allCount: fr.n, myAlive: ME >= 0 ? count[ME] : '—',
    leaders, finished, noFinish: fin.length === 0, follows,
    hasWinner: !!w, winnerName, winnerColor: w ? w.c : '#F2B84B', winnerDark: w ? w.d : '#8A5A12',
    meWon: !!w && ME >= 0 && res!.winner === ME, winTime: res ? r1(res.winT).toFixed(1) : '0.0',
    winFoot: o.test ? '시험 결과 · 결과 지문 ' : match ? '서버 확정 결과 · 결과 지문 ' : '결과 지문 ',
    calcOn: phase === 'calc', calcHead: '레이스 계산 중', calcTitle: '레이스를 끝까지 미리 계산하고 있어요',
    calcPct: Math.min(96, Math.round((E.job.t / (S.rule === 'last' ? 95 : 20)) * 100)), calcText: `레이스 ${r1(E.job.t).toFixed(1)}초 분량 계산함`,
    readyOn: phase === 'ready', readyHead: E.live ? '출발까지' : '계산 완료',
    countText: E.live && E.cd >= 60 ? clock(E.cd) : String(Math.max(1, Math.ceil(E.cd))),
    readyText: E.live ? '모든 문파원이 서버 시각에 맞춰 같은 장면을 봐요' : '곧 처음부터 다시 보여 드려요',
    serverChip, serverColor, serverBorder, syncTitle, syncText,
    raceNo: String(S.seed).padStart(4, '0'), fingerprint: fp, fpColor: match === false ? '#E2604E' : res ? '#EDE6D6' : '#8F8A7E',
    syncAt: phase === 'play' ? (live ? `출발 +${r1(pt).toFixed(1)}초 (서버 시각 맞춤)` : `${r1(pt).toFixed(1)}초 지점 다시 보기`) : phase === 'ready' ? '출발 대기' : '계산 중',
    playPct: r1((pt / endT) * 100), slowL: res ? r1((Math.max(0, res.winT - 2) / endT) * 100) : 0,
    slowW: res ? r1((Math.min(endT, res.winT + 1.1) / endT) * 100 - (Math.max(0, res.winT - 2) / endT) * 100) : 0,
    seek: (e: any) => {
      if (!E.res || !e?.currentTarget?.getBoundingClientRect || E.live) return;
      const b = e.currentTarget.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width));
      E.phase = 'play'; E.pt = x * E.res.endT;
    },
    pauseLabel: E.paused ? '계속' : '일시정지',
    togglePause: () => { E.paused = !E.paused; },
    rewind: () => { if (E.res && !E.live) { E.pt = 0; E.phase = 'play'; } E.paused = false; },
    restart: o.restart,
  };
}
