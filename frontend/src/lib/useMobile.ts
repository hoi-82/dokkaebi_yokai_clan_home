import { useSyncExternalStore } from 'react';

/** 640px 이하를 모바일로 본다. 표 → 카드처럼 모양이 크게 바뀌는 곳에서만 쓴다. */
const Q = '(max-width: 640px)';
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(Q);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
export function useMobile(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(Q).matches, () => false);
}

const subW = (cb: () => void) => { window.addEventListener('resize', cb); return () => window.removeEventListener('resize', cb); };
/** 화면 너비(px). 모바일에서 고정 크기 판을 줄여 넣을 때 쓴다. */
export function useViewportWidth(): number { return useSyncExternalStore(subW, () => window.innerWidth, () => 1280); }
