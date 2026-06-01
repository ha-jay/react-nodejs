import { defineConfig } from 'vite'
import react from '@vitejs/vite-plugin-react' // 혹은 프로젝트 생성 환경에 맞춘 react 플러그인

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,   // 프론트엔드가 사용할 포트 지정
    host: true,   // Docker 환경에서 외부 접근이 가능하도록 허용
    proxy: {
      // 프론트엔드 코드에서 '/api'로 시작하는 요청을 보낼 때 적용할 규칙
      '/api': {
        // Docker Compose 내부 가상 네트워크 상의 백엔드 서비스 이름과 포트
        target: 'http://backend:5000', 
        changeOrigin: true,
        // 백엔드 엔드포인트가 '/' 형태이므로 앞에 붙은 '/api' 문자열을 지워줍니다.
        rewrite: (path) => path.replace(/^\/api/, '') 
      }
    }
  }
})