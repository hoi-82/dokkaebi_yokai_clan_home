/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BoardView from '../views/BoardView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { api, errMsg } from '../lib/api';
import { md, NOTICE_COLOR, todayKst, ymd } from '../lib/fmt';
import { CLIP_BLOCKED, CLIP_EMPTY, pastedImages, readClipboardImages, shrinkImage } from '../lib/image';
import { toast } from '../components/ui';

const SIZE = 20;
type Img = { id?: number; name: string; url: string; uploading?: boolean };
type Form = { id?: number; category: string; title: string; body: string; pinned: boolean; popup: boolean; popupFrom: string; popupUntil: string; images: Img[] };

const plusDays = (d: string, n: number) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const emptyForm = (): Form => ({ category: '공지', title: '', body: '', pinned: false, popup: false, popupFrom: todayKst(), popupUntil: plusDays(todayKst(), 7), images: [] });
/** 2026-12-19 → 12.19 */
const mdDate = (d?: string | null) => (d ? `${+d.slice(5, 7)}.${d.slice(8, 10)}` : '');

export default function BoardPage() {
  const { me } = useAuth();
  const role = roleName(me);
  const isAdmin = !!me?.isAdmin;
  const params = useParams();
  const nav = useNavigate();
  const openId = params.id ? Number(params.id) : null;
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [writing, setWriting] = useState(false);
  const [form, setForm] = useState<Form>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [clipMsg, setClipMsg] = useState('');
  const formRef = useRef(form);
  formRef.current = form;

  useEffect(() => {
    const t = setTimeout(() => { setQuery(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);
  const listPath = `/api/posts?page=${page}&size=${SIZE}${query.trim() ? '&q=' + encodeURIComponent(query.trim()) : ''}`;
  const list = useApi(openId ? null : listPath);
  const detail = useApi(openId ? `/api/posts/${openId}` : null);

  // 이미지는 넣는 즉시 올려 두고, 글 등록 때 id만 보낸다
  const addFiles = async (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) return;
    setDragging(false); setClipMsg('');
    for (const f of imgs) {
      const url = URL.createObjectURL(f);
      const name = f.name || '붙여넣은 이미지.png';
      setForm((x) => ({ ...x, images: [...x.images, { name, url, uploading: true }] }));
      try {
        const small = await shrinkImage(f, 1600, 600_000);
        const fd = new FormData();
        fd.append('image', small, name);
        const r = await api('/api/posts/images', { form: fd });
        setForm((x) => ({ ...x, images: x.images.map((m) => (m.url === url ? { ...m, id: r.id, uploading: false } : m)) }));
      } catch (e) {
        setForm((x) => ({ ...x, images: x.images.filter((m) => m.url !== url) }));
        toast(errMsg(e), true);
      }
    }
  };
  const showForm = isAdmin && writing && !openId;
  useEffect(() => {
    if (!showForm) return;
    const onPaste = (e: ClipboardEvent) => { const fs = pastedImages(e); if (!fs.length) return; e.preventDefault(); void addFiles(fs); };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showForm]);

  const popupOff = async (id: number) => {
    try { await api(`/api/posts/${id}/popup-off`, { method: 'POST' }); toast('팝업을 내렸습니다.'); list.reload(); if (openId) detail.reload(); } catch (e) { toast(errMsg(e), true); }
  };

  const L = list.data;
  const all = [...(L?.pinned ?? []).map((r: any) => ({ ...r, no: '고정' })), ...(L?.posts ?? []).map((r: any, i: number) => ({ ...r, no: (L.total - (page - 1) * SIZE - i) }))];
  const rows = all.map((r: any) => ({
    tag: r.category, title: r.title, views: r.views, author: r.author ?? '—', date: md(r.createdAt), no: r.no,
    color: NOTICE_COLOR[r.category] ?? '#B9B3A5', popOn: r.popupOn, until: mdDate(r.popupUntil), hasImg: r.hasImage,
    bg: r.pinned ? '#16181F' : 'transparent', weight: r.pinned ? 700 : 500,
    noColor: r.pinned ? '#F2B84B' : '#8F8A7E', noWeight: r.pinned ? 700 : 400, open: () => nav(`/board/${r.id}`),
  }));
  const popNow = (L?.popups ?? []).map((p: any) => ({ tag: p.category, color: NOTICE_COLOR[p.category] ?? '#B9B3A5', title: p.title, until: mdDate(p.popupUntil), off: () => popupOff(p.id) }));
  const totalPages = Math.max(1, Math.ceil((L?.total ?? 0) / SIZE));
  const from = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => from + i).map((n) => ({ n, on: n === page, pick: () => setPage(n) }));

  const D = detail.data;
  const cur = D ? {
    tag: D.category, color: NOTICE_COLOR[D.category] ?? '#B9B3A5', title: D.title, author: D.author ?? '—', date: ymd(D.createdAt), views: D.views, body: D.body,
    popOn: D.popupOn, until: mdDate(D.popupUntil), off: () => popupOff(D.id), images: (D.images ?? []).map((id: number) => `/api/files/${id}`),
  } : { tag: '', color: '#B9B3A5', title: detail.error ?? '불러오는 중…', author: '', date: '', views: '', body: '', popOn: false, until: '', off: () => {}, images: [] };

  const submitPost = async (e?: any) => {
    e?.preventDefault?.();
    const f = formRef.current;
    if (!f.title.trim() || !f.body.trim()) { toast('제목과 내용을 입력해 주세요.', true); return; }
    if (f.images.some((m) => m.uploading)) { toast('이미지를 올리는 중입니다. 잠시만 기다려 주세요.', true); return; }
    if (f.popup && (!f.popupFrom || !f.popupUntil || f.popupUntil < f.popupFrom)) { toast('팝업 기간을 확인해 주세요.', true); return; }
    setSaving(true);
    try {
      const body = { category: f.category, title: f.title, body: f.body, pinned: f.pinned,
        popupFrom: f.popup ? f.popupFrom : null, popupUntil: f.popup ? f.popupUntil : null, images: f.images.map((m) => m.id).filter(Boolean) };
      const r = f.id ? await api(`/api/posts/${f.id}`, { method: 'PUT', body }) : await api('/api/posts', { body });
      toast(f.id ? '공지를 고쳤습니다.' : '공지를 등록했습니다.');
      setWriting(false); setForm(emptyForm());
      if (f.id) nav(`/board/${r.id}`); else list.reload();
    } catch (err) { toast(errMsg(err), true); } finally { setSaving(false); }
  };

  const imgs = form.images.map((m, i) => ({ name: m.uploading ? '올리는 중…' : m.name, url: m.url, hasUrl: true, noUrl: false,
    remove: () => setForm((x) => ({ ...x, images: x.images.filter((_, j) => j !== i) })) }));

  const v = {
    role, isAdmin, rows, cur, showList: !openId, showDetail: !!openId, back: () => nav('/board'),
    total: L ? L.total + (L.pinned?.length ?? 0) : '—',
    popNow, popCount: popNow.length, popNone: popNow.length === 0,
    writing: showForm, writeLabel: writing ? '닫기' : '공지 쓰기',
    toggleWrite: () => { if (writing) setForm(emptyForm()); setWriting(!writing); setClipMsg(''); },
    formLabel: form.id ? '공지 수정' : '공지 쓰기',
    form, saving, submitPost, submitLabel: form.id ? '수정 완료' : '공지 등록',
    setCategory: (e: any) => setForm({ ...form, category: e.target.value }), setTitle: (e: any) => setForm({ ...form, title: e.target.value }),
    setBody: (e: any) => setForm({ ...form, body: e.target.value }),
    pinned: form.pinned, togglePin: () => setForm({ ...form, pinned: !form.pinned }),
    popup: form.popup, togglePop: () => setForm({ ...form, popup: !form.popup }),
    setPopFrom: (e: any) => setForm({ ...form, popupFrom: e.target.value, popupUntil: form.popupUntil < e.target.value ? e.target.value : form.popupUntil }),
    setPopUntil: (e: any) => setForm({ ...form, popupUntil: e.target.value }),
    imgs, clipMsgOn: !!clipMsg, clipMsg,
    clip: async () => {
      try { const fs = await readClipboardImages(); if (fs.length) void addFiles(fs); else setClipMsg(CLIP_EMPTY); } catch { setClipMsg(CLIP_BLOCKED); }
    },
    pickFiles: (e: any) => { void addFiles(Array.from(e.target.files ?? [])); e.target.value = ''; },
    dragOver: (e: any) => { e.preventDefault(); if (!dragging) setDragging(true); }, dragLeave: () => setDragging(false),
    drop: (e: any) => { e.preventDefault(); void addFiles(Array.from(e.dataTransfer.files ?? [])); },
    dzBorder: dragging ? '#F2B84B' : '#4A5062', dzBg: dragging ? '#2A2620' : '#101218',
    q, setQ: (e: any) => setQ(e.target.value),
    empty: !!L && rows.length === 0, emptyText: query.trim() ? '검색 결과가 없습니다.' : '아직 공지가 없습니다.',
    showPager: totalPages > 1, pages, atFirst: page <= 1, atLast: page >= totalPages,
    prevPage: () => page > 1 && setPage(page - 1), nextPage: () => page < totalPages && setPage(page + 1),
    editPost: () => {
      if (!D) return;
      const on = !!(D.popupFrom && D.popupUntil);
      setForm({ id: D.id, category: D.category, title: D.title, body: D.body, pinned: D.pinned, popup: on,
        popupFrom: D.popupFrom ?? todayKst(), popupUntil: D.popupUntil ?? plusDays(todayKst(), 7),
        images: (D.images ?? []).map((id: number, i: number) => ({ id, name: `이미지 ${i + 1}`, url: `/api/files/${id}` })) });
      setWriting(true); nav('/board');
    },
    deletePost: async () => {
      if (!D || !confirm('이 공지를 삭제할까요?')) return;
      try { await api(`/api/posts/${D.id}`, { method: 'DELETE' }); toast('삭제했습니다.'); nav('/board'); } catch (e) { toast(errMsg(e), true); }
    },
  };
  return <BoardView v={v} />;
}
