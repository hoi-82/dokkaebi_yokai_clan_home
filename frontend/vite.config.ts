import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 개발 중에는 /api, 로그인 주소를 백엔드(8080)로 넘긴다
const backend = process.env.BACKEND_URL ?? 'http://localhost:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': backend,
      '/oauth2': backend,
      '/login/oauth2': backend,
    },
  },
});
