const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

/**
 * Verifikasi JWT Bearer Token dan pastikan akun masih aktif.
 */
module.exports = async function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Sesi login tidak ditemukan. Silakan login terlebih dahulu.',
      });
    }

    const token = header.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        message: 'Token login tidak valid. Silakan login kembali.',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'siakad_assaabiq_secret');
    } catch (error) {
      const message =
        error.name === 'TokenExpiredError'
          ? 'Sesi login Anda telah berakhir. Silakan login kembali.'
          : 'Token login tidak valid. Silakan login kembali.';
      return res.status(401).json({ message });
    }

    const [rows] = await pool.query(
      'SELECT id_user, username, nama_lengkap, role, status FROM users WHERE id_user = ? LIMIT 1',
      [decoded.id_user]
    );

    if (!rows.length) {
      return res.status(401).json({
        message: 'Akun pengguna tidak ditemukan. Silakan login kembali.',
      });
    }

    if (rows[0].status !== 'Aktif') {
      return res.status(403).json({
        message: 'Akun Anda sedang nonaktif. Hubungi Operator sekolah untuk mengaktifkan kembali.',
      });
    }

    req.user = rows[0];
    return next();
  } catch (error) {
    return next(error);
  }
};
