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

/** 백엔드 호출. 실패하면 서버가 준 메시지로 ApiError 를 던진다. */
export async function api<T = any>(path: string, opts: Opts = {}): Promise<T> {
  const method = opts.method ?? (opts.body !== undefined || opts.form ? 'POST' : 'GET');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (method !== 'GET') {
    if (!xsrf()) await fetch('/api/auth/me', { credentials: 'same-origin' });
    const t = xsrf();
    if (t) headers['X-XSRF-TOKEN'] = t;
  }
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }
  const res = await fetch(path, { method, headers, body, credentials: 'same-origin' });
  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    const msg = (data && (data as any).error) || (res.status === 401 ? '로그인이 필요합니다.' : '요청을 처리하지 못했습니다.');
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
