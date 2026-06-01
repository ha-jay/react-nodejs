const express = require('express');
const { Pool } = require('pg');
const redis = require('redis');
require('dotenv').config();

const app = express(); // 뼈대가 되는 Express 웹 서버 객체 생성 [cite: 14, 27, 38]
const PORT = process.env.PORT || 5000;

app.use(express.json()); // JSON 요청 본문 파싱 미들웨어 [cite: 17, 33]

// 1. PostgreSQL 클라이언트 설정 (Docker 환경변수 매핑) [cite: 15, 21]
const pool = new Pool({
  host: process.env.PG_HOST || 'localhost',      // Docker Compose의 서비스명 'postgres'가 대입됨 [cite: 7, 21]
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || 'password',
  database: process.env.PG_DATABASE || 'mydb',
  port: process.env.PG_PORT || 5432,
});

// 2. Redis 클라이언트 설정 (v4 비동기 연결 기준) [cite: 16, 21]
const redisClient = redis.createClient({
  url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}` // 서비스명 'redis' 사용 [cite: 7, 16]
});

// Redis 에러 및 연결 이벤트 리스너
redisClient.on('error', (err) => console.error('❌ Redis Client Error', err));
redisClient.connect().then(() => console.log('✅ Connected to Redis!')); // [cite: 17, 21]

// 3. DB & 캐시 연동 테스트 라우트 [cite: 18, 34]
app.get('/', async (req, res) => {
  try {
    // [TEST 1] PostgreSQL 연동 확인 - 현재 시간 쿼리 날리기 [cite: 18, 22]
    // 연결 실패 시 즉시 catch 블록으로 이동하므로 훌륭한 헬스체크 코드가 됩니다. [cite: 22]
    const dbRes = await pool.query('SELECT NOW()'); 
    
    // [TEST 2] Redis 연동 확인 - 방문자 수 카운트 1씩 증가 [cite: 18, 23]
    // 새로고침할 때마다 값이 인메모리에 누적되는 것을 시각적으로 확인 가능합니다. [cite: 24]
    const visits = await redisClient.incr('visits'); 

    // 성공 시 JSON 형태로 상태 반환 
    res.json({
      message: "Backend is running smoothly!",
      db_time: dbRes.rows[0].now, // DB에서 받아온 시간 
      redis_visits: visits        // Redis에서 증가된 카운트 
    });

  } catch (error) {
    console.error("❌ 연동 실패:", error);
    res.status(500).json({ 
      error: "Database or Cache connection failed", 
      details: error.message 
    });
  }
});

// 서버 대기 시작 [cite: 19, 36]
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`); // [cite: 19, 37]
});