/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BoardView from '../views/BoardView';
import { roleName, useAuth } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { api, errMsg } from '../lib/api';
import { md, ymd } from '../lib/fmt';
import { toast } from '../components/ui';

const C: Record<string, string> = { 공지: '#E2604E', 자유: '#B9B3A5', 공략: '#F2B84B', 질문: '#8FA8FF', 스크린샷: '#4FC1A6' };
const SIZE = 20;
type Form = { id?: number; category: string; title: string; body: string; pinned: boolean };
const EMPTY: Form = { category: '공지', title: '', body: '', pinned: false };

export default function BoardPage() {
  const { me } = useAuth();
  const role = roleName(me);
  const isAdmin = !!me?.isAdmin;
  const params = useParams();
  const nav = useNavigate();
  const openId = params.id ? Number(params.id) : null;
  const [tab, setTab] = useState('전체');
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [writing, setWriting] = useState(false);
  const [form, setForm] = useState<Form>(EMPTY);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const t = setTimeout(() => { setQuery(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);
  const listPath = `/api/posts?page=${page}&size=${SIZE}${tab !== '전체' ? '&category=' + encodeURIComponent(tab) : ''}${query.trim() ? '&q=' + encodeURIComponent(query.trim()) : ''}`;
  const list = useApi(openId ? null : listPath);
  const detail = useApi(openId ? `/api/posts/${openId}` : null);

  const L = list.data;
  const all = [...(L?.pinned ?? []).map((r: any) => ({ ...r, no: '공지' })), ...(L?.posts ?? []).map((r: any, i: number) => ({ ...r, no: (L.total - (page - 1) * SIZE - i) }))];
  const rows = all.map((r: any) => ({
    cat: r.category, title: r.title, views: r.views, cmt: r.comments ? `[${r.comments}]` : '', author: r.author ?? '—', date: md(r.createdAt), no: r.no,
    color: C[r.category] ?? '#B9B3A5', bg: r.pinned ? '#16181F' : 'transparent', weight: r.pinned ? 700 : 500,
    noColor: r.pinned ? '#E2604E' : '#8F8A7E', noWeight: r.pinned ? 700 : 400, open: () => nav(`/board/${r.id}`),
  }));
  const tabs = ['전체', '공지', '자유', '공략', '질문', '스크린샷'].map((label) => {
    const on = label === tab;
    return { label, pick: () => { setTab(label); setPage(1); }, bg: on ? '#EDE6D6' : 'transparent', fg: on ? '#101218' : '#EDE6D6', border: on ? '#EDE6D6' : '#4A5062' };
  });
  const totalPages = Math.max(1, Math.ceil((L?.total ?? 0) / SIZE));
  const from = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => from + i).map((n) => ({ n, on: n === page, pick: () => setPage(n) }));

  const D = detail.data;
  const cur = D ? {
    cat: D.category, color: C[D.category] ?? '#B9B3A5', title: D.title, author: D.author ?? '—', date: ymd(D.createdAt), views: D.views, body: D.body,
    comments: (D.commentList ?? []).map((c: any) => ({ ...c, date: md(c.createdAt), remove: async () => {
      if (!confirm('댓글을 삭제할까요?')) return;
      try { await api(`/api/posts/${D.id}/comments/${c.id}`, { method: 'DELETE' }); detail.reload(); } catch (e) { toast(errMsg(e), true); }
    } })),
  } : { cat: '', color: '#B9B3A5', title: detail.error ?? '불러오는 중…', author: '', date: '', views: '', body: '', comments: [] };

  const submitPost = async () => {
    if (!form.title.trim() || !form.body.trim()) { toast('제목과 내용을 입력해 주세요.', true); return; }
    try {
      const body = { category: form.category, title: form.title, body: form.body, pinned: form.pinned };
      const r = form.id ? await api(`/api/posts/${form.id}`, { method: 'PUT', body }) : await api('/api/posts', { body });
      toast(form.id ? '글을 고쳤습니다.' : '글을 등록했습니다.');
      setWriting(false); setForm(EMPTY);
      if (form.id) { nav(`/board/${r.id}`); detail.reload(); } else list.reload();
    } catch (e) { toast(errMsg(e), true); }
  };

  const v = {
    role, isAdmin, rows, tabs, cur, showList: !openId, showDetail: !!openId, back: () => nav('/board'),
    writing: isAdmin && writing, writeLabel: writing ? '닫기' : '글쓰기',
    toggleWrite: () => { setWriting(!writing); if (writing) setForm(EMPTY); },
    form, setCategory: (e: any) => setForm({ ...form, category: e.target.value }), setTitle: (e: any) => setForm({ ...form, title: e.target.value }),
    setPinned: (e: any) => setForm({ ...form, pinned: e.target.checked }), setBody: (e: any) => setForm({ ...form, body: e.target.value }),
    submitPost, submitLabel: form.id ? '수정' : '등록',
    q, setQ: (e: any) => setQ(e.target.value), empty: !!L && rows.length === 0,
    pages, atFirst: page <= 1, atLast: page >= totalPages, prevPage: () => page > 1 && setPage(page - 1), nextPage: () => page < totalPages && setPage(page + 1),
    editPost: () => { if (!D) return; setForm({ id: D.id, category: D.category, title: D.title, body: D.body, pinned: D.pinned }); setWriting(true); nav('/board'); },
    deletePost: async () => {
      if (!D || !confirm('이 글을 삭제할까요?')) return;
      try { await api(`/api/posts/${D.id}`, { method: 'DELETE' }); toast('삭제했습니다.'); nav('/board'); } catch (e) { toast(errMsg(e), true); }
    },
    comment, setComment: (e: any) => setComment(e.target.value),
    addComment: async () => {
      if (!D || !comment.trim()) return;
      try { await api(`/api/posts/${D.id}/comments`, { body: { body: comment } }); setComment(''); detail.reload(); } catch (e) { toast(errMsg(e), true); }
    },
  };
  return <BoardView v={v} />;
}
