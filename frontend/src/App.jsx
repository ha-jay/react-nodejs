import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  // 백엔드 API와 통신하여 데이터를 가져오는 함수
  const fetchBackendData = async () => {
    try {
      setLoading(true)
      // vite.config.js의 프록시 설정 덕분에 /api가 http://backend:5000으로 전달됩니다.
      const response = await fetch('/api') 
      if (!response.ok) {
        throw new Error('네트워크 응답에 문제가 있습니다.')
      }
      const result = await response.json()
      setData(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // 컴포넌트가 처음 마운트될 때 백엔드 데이터 요청
  useEffect(() => {
    fetchBackendData()
  }, [])

  return (
    <div className="container">
      <h1>🌐 React + Node.js 풀스택 연동 테스트</h1>
      <p className="subtitle">Docker Compose 환경 내에서 각 컨테이너가 유기적으로 통신하는지 확인합니다.</p>
      
      <hr />

      {loading && <p className="status-text">🔄 백엔드 데이터 불러오는 중...</p>}
      
      {error && (
        <div className="card error-card">
          <h3>❌ 백엔드 연결 실패</h3>
          <p>{error}</p>
        </div>
      )}

      {data && (
        <div className="results">
          <div className="card success-card">
            <h3>🟢 백엔드 상태</h3>
            <p><strong>Message:</strong> {data.message}</p>
          </div>

          <div className="card db-card">
            <h3>🐘 PostgreSQL (DB) 연결 상태</h3>
            <p><strong>현재 DB 서버 시간:</strong></p>
            <code className="highlight">{data.db_time}</code>
          </div>

          <div className="card redis-card">
            <h3>❤️ Redis (Cache) 연결 상태</h3>
            <p><strong>인메모리 방문자 수 카운트:</strong></p>
            <span className="counter">{data.redis_visits} 번 번치 방문</span>
          </div>
          
          <button className="refresh-btn" onClick={fetchBackendData}>
            🔄 새로고침 (데이터 다시 불러오기)
          </button>
        </div>
      )}
    </div>
  )
}

export default App