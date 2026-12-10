/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from './api';

export type Me = {
  loggedIn: boolean;
  devLogin?: boolean;
  id?: number;
  discordName?: string;
  discordId?: string;
  avatarUrl?: string | null;
  status?: 'GUEST' | 'PENDING' | 'ACTIVE';
  role?: string;
  roleLabel?: string;
  nickname?: string | null;
  points?: number;
  isAdmin?: boolean;
  canBus?: boolean;
};

type Ctx = { me: Me | null; refresh: () => Promise<void>; logout: () => Promise<void> };
const AuthCtx = createContext<Ctx>({ me: null, refresh: async () => {}, logout: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const refresh = useCallback(async () => {
    try {
      setMe(await api<Me>('/api/auth/me'));
    } catch {
      setMe({ loggedIn: false });
    }
  }, []);
  const logout = useCallback(async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    await refresh();
  }, [refresh]);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return <AuthCtx.Provider value={{ me, refresh, logout }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);

/** 디자인 시안의 role 이름 (비로그인 / 승인 대기 / 문파원 / 기사 / 부문주 / 문주 / 관리자) */
export function roleName(me: Me | null): string {
  if (!me || !me.loggedIn) return '비로그인';
  if (me.status !== 'ACTIVE') return '승인 대기';
  return me.roleLabel ?? '문파원';
}
