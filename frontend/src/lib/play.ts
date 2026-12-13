// 놀이터 화면들이 함께 쓰는 작은 도움 함수
import { useEffect, useRef, useState } from 'react';
import { PALETTE, type SkillKey } from './race';
import { hm, kst } from './fmt';

/** 회차 상태 칩 색 */
export function statusColors(label: string): { bg: string; fg: string } {
  switch (label) {
    case '참가 접수 중': return { bg: '#4FC1A6', fg: '#101218' };
    case '접수 마감': return { bg: '#F2B84B', fg: '#101218' };
    case '추첨 중': return { bg: '#E2604E', fg: '#FFFFFF' };
    case '임시 저장': return { bg: '#8FA8FF', fg: '#101218' };
    default: return { bg: '#4A5062', fg: '#EDE6D6' };
  }
}

/** 12월 14일 (월) 21:00 */
export const longWhen = (iso: string) => { const k = kst(iso); return `${k.m}월 ${k.d}일 (${k.dow}) ${hm(iso)}`; };

/** 남은 초 → 02:14:36 (하루 넘으면 1일 02:14:36) */
export function clock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const p = (n: number) => String(n).padStart(2, '0');
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24;
  return (d ? `${d}일 ` : '') + `${p(h)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
}

/** 회차 이름 끝의 "제 N회"를 따로 떼어 낸다 */
export function splitTitle(name: string): [string, string] {
  const m = name.match(/^(.*?)(제\s*\d+\s*회)\s*$/);
  return m ? [m[1], m[2]] : [name, ''];
}

/**
 * 서버 시각에 맞춘 지금(ms). 서버가 준 serverNow 와 내 시계의 차이를 기억해 둔다.
 * every 밀리초마다 다시 그린다.
 */
export function useServerClock(serverNow: string | undefined | null, every = 1000) {
  const offset = useRef(0);
  const seen = useRef<string | null>(null);
  if (serverNow && serverNow !== seen.current) {
    seen.current = serverNow;
    offset.current = new Date(serverNow).getTime() - Date.now();
  }
  const [, setTick] = useState(0);
  useEffect(() => {
    if (every <= 0) return;
    const id = setInterval(() => setTick((n) => n + 1), every);
    return () => clearInterval(id);
  }, [every]);
  return () => Date.now() + offset.current;
}

const OTHER = PALETTE.filter(([c]) => c !== '#F2B84B');
/** 참가자 구슬 색: 나는 금색, 다른 사람은 참가 순서대로 */
export const ownerColor = (idx: number, me: boolean): [string, string] => (me ? ['#F2B84B', '#8A5A12'] : OTHER[idx % OTHER.length]);

export const SKILL_DESC: Record<SkillKey, string> = {
  push: '주변 구슬을 사방으로 튕겨 냅니다. 몰려 막힌 길을 뚫을 때 좋아요.',
  clone: '구슬 하나가 5개로 늘어납니다. 늘어난 구슬도 모두 내 구슬이에요.',
  zhonya: '주변 구슬이 1초쯤 절반 속도로 느려집니다. 멈추지는 않아요. 자신은 그대로 굴러가요.',
  fire: '불이 붙어 아래로 확 빨라집니다.',
  swap: '다른 사람의 구슬 하나와 자리를 맞바꿉니다.',
};
