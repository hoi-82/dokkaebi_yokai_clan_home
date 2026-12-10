/* eslint-disable @typescript-eslint/no-explicit-any */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function xsrf(): string | undefined {
  const c = document.cookie.split('; ').find((x) => x.startsWith('XSRF-TOKEN='));
  return c ? decodeURIComponent(c.slice('XSRF-TOKEN='.length)) : undefined;
}

type Opts = { method?: string; body?: unknown; form?: FormData };

// ── 서버 깨우는 중 표시 ──
// 무료 서버(Render)는 한동안 요청이 없으면 잠들고, 깨는 데 1분 가까이 걸린다.
// 요청이 3초 넘게 걸리면 화면에 안내를 띄운다.
let slow = 0;
const listeners = new Set<(waking: boolean) => void>();
export function onWaking(fn: (waking: boolean) => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
const emit = () => listeners.forEach((fn) => fn(slow > 0));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function send(path: string, init: RequestInit): Promise<Response> {
  let marked = false;
  const timer = setTimeout(() => { marked = true; slow++; emit(); }, 3000);
  try {
    // 조회(GET)는 서버가 깨는 동안 실패하면(502/503/504 · 연결 오류) 잠시 뒤 다시 시도한다
    const tries = init.method === 'GET' ? 4 : 1;
    for (let i = 0; ; i++) {
      try {
        const res = await fetch(path, init);
        if (i + 1 < tries && [502, 503, 504].includes(res.status)) { await sleep(5000); continue; }
        return res;
      } catch (e) {
        if (i + 1 >= tries) throw new ApiError(0, '서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');
        await sleep(5000);
        void e;
      }
    }
  } finally {
    clearTimeout(timer);
    if (marked) { slow--; emit(); }
  }
}

/** 백엔드 호출. 실패하면 서버가 준 메시지로 ApiError 를 던진다. */
export async function api<T = any>(path: string, opts: Opts = {}): Promise<T> {
  const method = opts.method ?? (opts.body !== undefined || opts.form ? 'POST' : 'GET');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (method !== 'GET') {
    if (!xsrf()) await send('/api/auth/me', { method: 'GET', credentials: 'same-origin' });
    const t = xsrf();
    if (t) headers['X-XSRF-TOKEN'] = t;
  }
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }
  const res = await send(path, { method, headers, body, credentials: 'same-origin' });
  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    const msg = (data && (data as any).error) || (res.status === 401 ? '로그인이 필요합니다.' : res.status === 413 ? '파일이 너무 큽니다.' : res.status >= 502 ? '서버가 응답하지 않습니다. 잠시 뒤 다시 시도해 주세요.' : '요청을 처리하지 못했습니다.');
    throw new ApiError(res.status, msg);
  }
  return data as T;
}

function safeJson(t: string) {
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

// ── 마지막으로 본 내용 저장 ──
// 서버가 깨는 동안에도 공개 화면(홈 · 명부 · 게시판 · 일정 · 버스)은 지난번 내용을 먼저 보여 준다.
const CACHE_PREFIX = 'yk:';
const CACHEABLE = /^\/api\/(home|members|posts|events|buses|skills\/catalog)(\?|$|\/upcoming)/;
export const cacheable = (path: string) => CACHEABLE.test(path);

export function cacheGet<T>(path: string): T | null {
  try {
    const t = localStorage.getItem(CACHE_PREFIX + path);
    return t ? (JSON.parse(t) as T) : null;
  } catch {
    return null;
  }
}

export function cacheSet(path: string, data: unknown) {
  try {
    localStorage.setItem(CACHE_PREFIX + path, JSON.stringify(data));
  } catch {
    // 저장 공간이 꽉 차면 오래된 것부터 비운다
    cacheClear();
  }
}

export function cacheClear() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(CACHE_PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch {
    /* 무시 */
  }
}
