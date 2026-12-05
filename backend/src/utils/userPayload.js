const { pool } = require('../config/db');

/**
 * Membangun payload user lengkap beserta profil Guru / Siswa.
 * Dipakai oleh endpoint login dan /auth/me.
 */
async function buildUserPayload(idUser) {
  const [users] = await pool.query(
    'SELECT id_user, username, nama_lengkap, role, status FROM users WHERE id_user = ? LIMIT 1',
    [idUser]
  );

  if (!users.length) return null;

  const user = users[0];
  let profile = null;

  if (user.role === 'Guru') {
    const [rows] = await pool.query(
      `SELECT g.id_guru, g.id_user, g.NUPTK, g.nama_guru, g.jenis_kelamin,
              g.no_telepon, g.email, g.alamat,
              u.username, u.status AS status_akun,
              k.id_kelas AS id_kelas_wali, k.nama_jurusan AS jurusan_wali, k.tingkat AS tingkat_wali
         FROM guru g
         JOIN users u ON u.id_user = g.id_user
         LEFT JOIN kelas k ON k.id_wali_kelas = g.id_guru
        WHERE g.id_user = ?
        LIMIT 1`,
      [idUser]
    );
    profile = rows[0] || null;
  } else if (user.role === 'Siswa') {
    const [rows] = await pool.query(
      `SELECT s.NIS, s.id_user, s.NISN, s.nama_siswa, s.jenis_kelamin,
              s.tempat_lahir, s.tanggal_lahir, s.alamat, s.nama_orang_tua, s.id_kelas,
              k.nama_jurusan, k.tingkat,
              w.nama_guru AS nama_wali_kelas, w.NUPTK AS nuptk_wali_kelas
         FROM siswa s
         JOIN kelas k ON k.id_kelas = s.id_kelas
         LEFT JOIN guru w ON w.id_guru = k.id_wali_kelas
        WHERE s.id_user = ?
        LIMIT 1`,
      [idUser]
    );
    profile = rows[0] || null;
  }

  return { ...user, profile };
}

module.exports = { buildUserPayload };
