import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Toaster, WakeBanner } from './components/ui';
import MainPage from './pages/MainPage';
import MembersPage from './pages/MembersPage';
import MemberDetailPage from './pages/MemberDetailPage';
import BusPage from './pages/BusPage';
import BoardPage from './pages/BoardPage';
import LoginPage from './pages/LoginPage';
import JoinPage from './pages/JoinPage';
import AdminPage from './pages/AdminPage';
import PlaygroundPage from './pages/PlaygroundPage';
import RoulettePage from './pages/RoulettePage';
import RouletteRacePage from './pages/RouletteRacePage';
import RouletteAdminPage from './pages/RouletteAdminPage';
import NotFoundPage from './pages/NotFoundPage';

const TITLES: Record<string, string> = {
  '/members': '문파원', '/bus': '레이드 버스', '/board': '공지사항', '/login': '로그인', '/join': '가입 신청', '/admin': '관리', '/play/admin': '놀이터 관리', '/play/roulette/race': '룰렛 레이스', '/play/roulette': '도깨비불 룰렛', '/play': '놀이터', '/me': '내 정보',
};

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    const key = Object.keys(TITLES).find((k) => pathname.startsWith(k));
    document.title = key ? `${TITLES[key]} · 요괴 문파` : '요괴 문파 · 도깨비의 세계 소운1';
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/members" element={<MembersPage />} />
        <Route path="/members/:id" element={<MemberDetailPage />} />
        <Route path="/me" element={<MemberDetailPage />} />
        <Route path="/bus" element={<BusPage />} />
        <Route path="/board" element={<BoardPage />} />
        <Route path="/board/:id" element={<BoardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/play" element={<PlaygroundPage />} />
        <Route path="/play/roulette" element={<RoulettePage />} />
        <Route path="/play/roulette/race" element={<RouletteRacePage />} />
        <Route path="/play/admin" element={<RouletteAdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster />
      <WakeBanner />
    </>
  );
}
