const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { required } = require('../utils/validate');
const { buildUserPayload } = require('../utils/userPayload');

/**
 * bcryptjs mendukung hash $2a$/$2b$. Hash seed dari PHP/Laravel memakai $2y$.
 * Prefix $2y$ dinormalisasi ke $2a$ karena algoritmanya identik.
 */
function normalizeHash(hash) {
  if (typeof hash === 'string' && hash.startsWith('$2y$')) {
    return `$2a$${hash.slice(4)}`;
  }
  return hash;
}

exports.login = asyncHandler(async (req, res) => {
  const username = required(req.body.username, 'Username');
  const password = required(req.body.password, 'Password');

  const [rows] = await pool.query(
    'SELECT id_user, username, password, nama_lengkap, role, status FROM users WHERE username = ? LIMIT 1',
    [username]
  );

  if (!rows.length) {
    throw new AppError(401, 'Username atau password salah. Silakan periksa kembali.');
  }

  const user = rows[0];

  if (user.status !== 'Aktif') {
    throw new AppError(
      403,
      'Akun Anda sedang nonaktif. Silakan hubungi Operator sekolah untuk mengaktifkan akun.'
    );
  }

  const cocok = await bcrypt.compare(password, normalizeHash(user.password));
  if (!cocok) {
    throw new AppError(401, 'Username atau password salah. Silakan periksa kembali.');
  }

  const payload = await buildUserPayload(user.id_user);
  if (!payload) {
    throw new AppError(401, 'Akun pengguna tidak ditemukan.');
  }

  const token = jwt.sign(
    {
      id_user: payload.id_user,
      username: payload.username,
      nama_lengkap: payload.nama_lengkap,
      role: payload.role,
    },
    process.env.JWT_SECRET || 'siakad_assaabiq_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  res.json({
    message: `Selamat datang, ${payload.nama_lengkap}.`,
    token,
    user: payload,
  });
});

exports.me = asyncHandler(async (req, res) => {
  const user = await buildUserPayload(req.user.id_user);
  if (!user) {
    throw new AppError(404, 'Data akun tidak ditemukan.');
  }
  res.json({ user });
});

exports.ubahPassword = asyncHandler(async (req, res) => {
  const passwordLama = required(req.body.password_lama, 'Password lama');
  const passwordBaru = required(req.body.password_baru, 'Password baru');

  if (passwordBaru.length < 6) {
    throw new AppError(400, 'Password baru minimal 6 karakter.');
  }

  const [rows] = await pool.query('SELECT password FROM users WHERE id_user = ? LIMIT 1', [
    req.user.id_user,
  ]);
  if (!rows.length) {
    throw new AppError(404, 'Akun tidak ditemukan.');
  }

  const cocok = await bcrypt.compare(passwordLama, normalizeHash(rows[0].password));
  if (!cocok) {
    throw new AppError(400, 'Password lama tidak sesuai.');
  }

  const hash = await bcrypt.hash(passwordBaru, 10);
  await pool.query('UPDATE users SET password = ? WHERE id_user = ?', [hash, req.user.id_user]);

  res.json({ message: 'Password berhasil diubah. Silakan gunakan password baru pada login berikutnya.' });
});
