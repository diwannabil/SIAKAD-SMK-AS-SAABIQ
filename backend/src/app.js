require('dotenv').config();

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

const { pool, testConnection } = require('./config/db');
const asyncHandler = require('./utils/asyncHandler');
const authRoutes = require('./routes/authRoutes');
const operatorRoutes = require('./routes/operatorRoutes');
const guruRoutes = require('./routes/guruRoutes');
const siswaRoutes = require('./routes/siswaRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const roleMiddleware = require('./middleware/roleMiddleware');
const notFoundHandler = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT || 5000);

// ---------------------------------------------------------------------------
// Middleware global
// ---------------------------------------------------------------------------
const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get(
  '/api/health',
  asyncHandler(async (req, res) => {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      database: process.env.DB_NAME || 'db_siakad_assaabiq',
      timestamp: new Date().toISOString(),
    });
  })
);

// ---------------------------------------------------------------------------
// Routes API
// ---------------------------------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/operator', authMiddleware, roleMiddleware('Operator'), operatorRoutes);
app.use('/api/guru', authMiddleware, roleMiddleware('Guru'), guruRoutes);
app.use('/api/siswa', authMiddleware, roleMiddleware('Siswa'), siswaRoutes);

// ---------------------------------------------------------------------------
// Sajikan hasil build frontend (opsional, setelah `npm run build`)
// ---------------------------------------------------------------------------
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

// ---------------------------------------------------------------------------
// Jalankan server
// ---------------------------------------------------------------------------
app.listen(PORT, async () => {
  console.log('');
  console.log('==========================================================');
  console.log('  SIAKAD SMK AS-SAABIQ SINGAPARNA - BACKEND API');
  console.log('==========================================================');
  console.log(`  Server     : http://localhost:${PORT}`);
  console.log(`  Health     : http://localhost:${PORT}/api/health`);
  console.log('  Login seed : admin_siakad / password (Operator)');
  console.log('               guru_ahmad / password (Guru)');
  console.log('               24251001 / password (Siswa)');
  console.log('==========================================================');
  await testConnection();
  console.log('');
});

module.exports = app;
