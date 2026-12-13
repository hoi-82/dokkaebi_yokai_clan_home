export const fmt = (n: number | null | undefined) => (n == null ? '—' : Number(n).toLocaleString('ko-KR'));

const TZ = 'Asia/Seoul';
const DOW = ['일', '월', '화', '수', '목', '금', '토'];

/** KST 기준 날짜 조각 */
export function kst(iso: string | Date) {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short',
  }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
  return { y: +g('year'), m: +g('month'), d: +g('day'), hh: g('hour'), mm: g('minute'), dow: DOW[wd], wd };
}

const p2 = (n: number) => String(n).padStart(2, '0');
/** 12.08 */
export const md = (iso?: string | null) => (iso ? (() => { const k = kst(iso); return `${k.m}.${p2(k.d)}`; })() : '');
/** 2026.12.08 */
export const ymd = (iso?: string | null) => (iso ? (() => { const k = kst(iso); return `${k.y}.${p2(k.m)}.${p2(k.d)}`; })() : '');
/** 12.10 (수) */
export const mdDow = (iso: string) => { const k = kst(iso); return `${k.m}.${p2(k.d)} (${k.dow})`; };
/** 21:00 */
export const hm = (iso: string) => { const k = kst(iso); return `${k.hh}:${k.mm}`; };
/** 12.03 (수) 05:00 */
export const mdDowHm = (iso: string) => `${mdDow(iso)} ${hm(iso)}`;

export const DOWS = DOW;

export const RANK_COLOR: Record<string, string> = {
  문주: '#E2604E', 부문주: '#F2B84B', 기사: '#4FC1A6', 문파원: '#B9B3A5', 관리자: '#8FA8FF', '승인 대기': '#8F8A7E',
};

/** 포인트: 소수점 둘째 자리까지 (12.50) */
export const pt = (n: number | string | null | undefined) => (n == null || n === '' ? '0.00' : Number(n).toFixed(2));

/** 오늘 날짜 (KST) yyyy-mm-dd */
export const todayKst = () => { const k = kst(new Date()); return `${k.y}-${p2(k.m)}-${p2(k.d)}`; };

export const NOTICE_COLOR: Record<string, string> = { 필독: '#E2604E', 공지: '#F2B84B', 이벤트: '#4FC1A6' };
