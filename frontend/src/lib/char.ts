/** 캐릭터 이미지 자르기 정보: 320×320 무대 기준 위치(x, y)와 배율(s) */
export type CharImage = { src: string; nw: number; nh: number; s: number; x: number; y: number };

export const SAMPLE_CHAR: CharImage = { src: '/img/char-sample.png', nw: 124, nh: 140, s: 2.5, x: 14, y: -5 };

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** 원형 프로필(지름 d) 안의 이미지 위치 — 메인 MVP · 카드용 */
export function circ(c: CharImage, d: number) {
  const k = d / 320;
  return { src: c.src, left: r1(c.x * k), top: r1(c.y * k - d * 0.04), w: r1(c.nw * c.s * k), h: r1(c.nh * c.s * k) };
}

/** 정사각 틀(size) 안 위치 — 상세 · 자르기 화면용 */
export function place(c: CharImage, size: number, off = 0) {
  const k = size / 320;
  return { left: r2(c.x * k + off), top: r2(c.y * k + off), w: r2(c.nw * c.s * k), h: r2(c.nh * c.s * k) };
}

/** 새로 올린 이미지의 첫 위치: 발끝을 아래에 맞춰 가운데 */
export function charInit(src: string, nw: number, nh: number): CharImage {
  const s = Math.max(1, Math.round((300 / nh) * 10) / 10);
  return { src, nw, nh, s, x: Math.round(160 - (nw * s) / 2), y: Math.round(320 - nh * s) };
}
