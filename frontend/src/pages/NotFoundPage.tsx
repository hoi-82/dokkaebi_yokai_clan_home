import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { PageMessage } from '../components/ui';

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#101218', color: '#EDE6D6' }}>
      <Header />
      <PageMessage>
        <p style={{ fontFamily: "'Noto Serif KR', serif", fontSize: '28px', color: '#EDE6D6', margin: '0 0 12px' }}>없는 페이지입니다</p>
        <Link to="/" style={{ color: '#F2B84B' }}>홈으로</Link>
      </PageMessage>
      <Footer />
    </div>
  );
}
