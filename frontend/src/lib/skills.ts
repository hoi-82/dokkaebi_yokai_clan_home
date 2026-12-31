import { useEffect, useState } from 'react';
import { api, cacheGet, cacheSet } from './api';

export type Skill = { key: string; style: string; name: string; icon: string; ultimate: boolean };
export type Style = { name: string; group: string; tagline: string; desc: string; glyph: string; glyphDark: string; skills: Skill[]; ultimate: Skill };
export type Catalog = { styles: Style[]; ultimateUnlock: number; unifyAt?: string };

export const GROUPS = ['근거리', '원거리', '유틸리티', '제어'];
export const asset = (p: string) => '/skills/' + p;

let cache: Promise<Catalog> | null = null;

/** 도술 목록(백엔드 resources/skills/skills.json) */
export function useCatalog(): Catalog | null {
  const [c, setC] = useState<Catalog | null>(() => cacheGet<Catalog>('/api/skills/catalog'));
  useEffect(() => {
    cache ??= api<Catalog>('/api/skills/catalog').then((d) => { cacheSet('/api/skills/catalog', d); return d; }).catch((e) => { cache = null; throw e; });
    cache.then(setC).catch(() => {});
  }, []);
  // 열어 둔 화면도 전환 시각(2027.01.06 10:00)이 되면 새 화면으로 바뀌게 한 번 다시 그린다
  const wait = c ? Date.parse(c.unifyAt ?? UNIFY_AT) - Date.now() : -1;
  useEffect(() => {
    if (!c || wait <= 0 || wait > 86400000) return;
    const t = setTimeout(() => setC({ ...c }), wait + 500);
    return () => clearTimeout(t);
  }, [c, wait > 0]);
  return c;
}

/** 계열 레벨 최대 */
export const LV_MAX = 100;

/** 2027.01.06 10:00(한국 시간)부터 12계열 도술 강화가 하나로 합쳐진다. 서버가 알려 준 시각이 있으면 그것을 쓴다 */
export const UNIFY_AT = '2027-01-06T10:00:00+09:00';
export const isUnified = (c?: Catalog | null) => Date.now() >= Date.parse(c?.unifyAt ?? UNIFY_AT);

/** 계열 레벨 색 (0 / 1~30 / 31~60 / 61~90 / 91~100) */
export const levelTone = (lv: number | null): [string, string] =>
  lv === null ? ['transparent', '#5A5E6B'] : lv === 0 ? ['#22252F', '#8F8A7E'] : lv <= 30 ? ['#66522A', '#EDE6D6'] : lv <= 60 ? ['#7E6129', '#FFFFFF'] : lv <= 90 ? ['#C9973A', '#101218'] : ['#F2B84B', '#101218'];

/** 돌파 색 (0 / 1~3 / 4~6 / 7~9 / 10) */
export const btTone = (v: number): [string, string] =>
  v === 0 ? ['#22252F', '#B9B3A5'] : v <= 3 ? ['#66522A', '#EDE6D6'] : v <= 6 ? ['#7E6129', '#FFFFFF'] : v <= 9 ? ['#C9973A', '#101218'] : ['#F2B84B', '#101218'];

export const BT_LEGEND = [['0', '#22252F'], ['1~3', '#66522A'], ['4~6', '#7E6129'], ['7~9', '#C9973A'], ['10', '#F2B84B']].map(([label, bg]) => ({ label, bg }));
export const LV_LEGEND = [['0', '#22252F'], ['1~30', '#66522A'], ['31~60', '#7E6129'], ['61~90', '#C9973A'], ['91~100', '#F2B84B']].map(([label, bg]) => ({ label, bg }));
