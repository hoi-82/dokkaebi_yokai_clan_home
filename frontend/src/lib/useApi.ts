/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useState } from 'react';
import { api, errMsg } from './api';

/** GET 한 번 불러오고, reload 로 다시 불러온다. */
export function useApi<T = any>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const reload = useCallback(async () => {
    if (!path) return;
    try {
      setData(await api<T>(path));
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
