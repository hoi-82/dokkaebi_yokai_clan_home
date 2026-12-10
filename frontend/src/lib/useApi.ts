/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useState } from 'react';
import { api, cacheable, cacheGet, cacheSet, errMsg } from './api';

/** GET 한 번 불러오고, reload 로 다시 불러온다. */
export function useApi<T = any>(path: string | null) {
  // 공개 화면은 지난번 내용을 먼저 보여 주고, 새 내용이 오면 바꾼다
  const [data, setData] = useState<T | null>(() => (path && cacheable(path) ? cacheGet<T>(path) : null));
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const reload = useCallback(async () => {
    if (!path) return;
    try {
      const d = await api<T>(path);
      setData(d);
      if (cacheable(path)) cacheSet(path, d);
      setError(null);
      setStatus(200);
    } catch (e: any) {
      setError(errMsg(e));
      setStatus(e?.status ?? 500);
    }
  }, [path]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { data, error, status, reload, setData };
}
