const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const {
  requiredMax,
  optional,
  oneOf,
  integer,
  time,
  date,
  email,
  password: passwordField,
} = require('../utils/validate');
const { ROLE, STATUS_AKUN, HARI, hariSekarang } = require('../utils/constants');

const JK = ['L', 'P'];

function jamTampil(jam) {
  return String(jam || '').slice(0, 5).replace(':', '.');
}

async function pastikanGuru(idGuru) {
  const [rows] = await pool.query('SELECT id_guru, nama_guru FROM guru WHERE id_guru = ? LIMIT 1', [
    idGuru,
  ]);
  if (!rows.length) throw new AppError(404, 'Data guru tidak ditemukan.');
  return rows[0];
}

async function cekBentrokJadwal({ idKelas, idGuru, hari, jamMulai, jamSelesai, excludeId = 0 }) {
  const [rows] = await pool.query(
    `SELECT j.id_jadwal, j.id_kelas, j.id_guru, j.hari, j.jam_mulai, j.jam_selesai,
            k.nama_jurusan, k.tingkat, m.nama_mapel, g.nama_guru
       FROM jadwal_pelajaran j
       JOIN kelas k ON k.id_kelas = j.id_kelas
       JOIN mata_pelajaran m ON m.id_mapel = j.id_mapel
       JOIN guru g ON g.id_guru = j.id_guru
      WHERE j.hari = ?
        AND j.id_jadwal <> ?
        AND (j.id_kelas = ? OR j.id_guru = ?)
        AND j.jam_mulai < ?
        AND j.jam_selesai > ?
      LIMIT 1`,
    [hari, excludeId, idKelas, idGuru, jamSelesai, jamMulai]
  );

  const row = rows[0];
  if (!row) return null;

  const pihak = [];
  if (Number(row.id_kelas) === Number(idKelas)) {
    pihak.push(`kelas ${row.tingkat} ${row.nama_jurusan}`);
  }
  if (Number(row.id_guru) === Number(idGuru)) {
    pihak.push(`guru ${row.nama_guru}`);
  }

  return (
    `Jadwal bentrok: ${pihak.join(' dan ')} sudah memiliki jadwal ${row.nama_mapel} ` +
    `pada hari ${row.hari} pukul ${jamTampil(row.jam_mulai)}–${jamTampil(row.jam_selesai)}. ` +
    'Silakan pilih hari atau jam lain.'
  );
}

/* =====================================================================
 * DASHBOARD
 * =================================================================== */
exports.getStats = asyncHandler(async (req, res) => {
  const [countRows] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM siswa) AS siswa,
       (SELECT COUNT(*) FROM guru) AS guru,
       (SELECT COUNT(*) FROM kelas) AS kelas,
       (SELECT COUNT(*) FROM mata_pelajaran) AS mapel,
       (SELECT COUNT(*) FROM jadwal_pelajaran) AS jadwal,
       (SELECT COUNT(*) FROM users) AS users`
  );

  const [perKelas] = await pool.query(
    `SELECT k.id_kelas, k.nama_jurusan, k.tingkat, COUNT(s.NIS) AS jumlah_siswa
       FROM kelas k
       LEFT JOIN siswa s ON s.id_kelas = k.id_kelas
      GROUP BY k.id_kelas, k.nama_jurusan, k.tingkat
      ORDER BY k.tingkat, k.nama_jurusan`
  );

  const hari = hariSekarang();
  const [jadwalHariIni] = await pool.query(
    `SELECT j.id_jadwal, j.hari, j.jam_mulai, j.jam_selesai, j.ruangan,
            k.nama_jurusan, k.tingkat, m.kode_mapel, m.nama_mapel, g.nama_guru
       FROM jadwal_pelajaran j
       JOIN kelas k ON k.id_kelas = j.id_kelas
       JOIN mata_pelajaran m ON m.id_mapel = j.id_mapel
       JOIN guru g ON g.id_guru = j.id_guru
      WHERE j.hari = ?
      ORDER BY j.jam_mulai`,
    [hari]
  );

  res.json({
    total: countRows[0],
    perKelas,
    hari,
    jadwalHariIni,
  });
});

/* =====================================================================
 * MANAJEMEN PENGGUNA
 * =================================================================== */
exports.getUsers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const role = String(req.query.role || '').trim();

  const conditions = [];
  const params = [];
  if (q) {
    conditions.push('(username LIKE ? OR nama_lengkap LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (role && ROLE.includes(role)) {
    conditions.push('role = ?');
    params.push(role);
  }

  const [rows] = await pool.query(
    `SELECT id_user, username, nama_lengkap, role, status
       FROM users
      ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
      ORDER BY FIELD(role, 'Operator', 'Guru', 'Siswa'), username`,
    params
  );

  res.json(rows);
});

exports.createUser = asyncHandler(async (req, res) => {
  const username = requiredMax(req.body.username, 'Username', 50);
  const plainPassword = passwordField(req.body.password, 'Password');
  const nama = requiredMax(req.body.nama_lengkap, 'Nama lengkap', 100);
  const role = oneOf(req.body.role, ROLE, 'Peran');
  const status = oneOf(req.body.status || 'Aktif', STATUS_AKUN, 'Status');

  const hash = await bcrypt.hash(plainPassword, 10);
  const [result] = await pool.query(
    'INSERT INTO users (username, password, nama_lengkap, role, status) VALUES (?, ?, ?, ?, ?)',
    [username, hash, nama, role, status]
  );

  res.status(201).json({
    message: `Akun "${username}" berhasil dibuat.`,
    id_user: result.insertId,
  });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID pengguna');
  const username = requiredMax(req.body.username, 'Username', 50);
  const nama = requiredMax(req.body.nama_lengkap, 'Nama lengkap', 100);
  const role = oneOf(req.body.role, ROLE, 'Peran');
  const status = oneOf(req.body.status, STATUS_AKUN, 'Status');

  const [rows] = await pool.query(
    'SELECT id_user, role, status FROM users WHERE id_user = ? LIMIT 1',
    [id]
  );
  if (!rows.length) throw new AppError(404, 'Akun pengguna tidak ditemukan.');

  const existing = rows[0];

  if (id === req.user.id_user && (role !== existing.role || status !== 'Aktif')) {
    throw new AppError(
      400,
      'Anda tidak dapat mengubah peran atau menonaktifkan akun Anda sendiri saat sedang login.'
    );
  }

  if (role !== existing.role) {
    const [linked] = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM guru WHERE id_user = ?) AS guru,
         (SELECT COUNT(*) FROM siswa WHERE id_user = ?) AS siswa`,
      [id, id]
    );
    if (Number(linked[0].guru) > 0 || Number(linked[0].siswa) > 0) {
      throw new AppError(
        400,
        'Peran akun tidak dapat diubah karena akun ini sudah terhubung dengan data guru atau siswa.'
      );
    }
  }

  await pool.query(
    'UPDATE users SET username = ?, nama_lengkap = ?, role = ?, status = ? WHERE id_user = ?',
    [username, nama, role, status, id]
  );

  res.json({ message: `Akun "${username}" berhasil diperbarui.` });
});

exports.updateUserStatus = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID pengguna');
  const status = oneOf(req.body.status, STATUS_AKUN, 'Status');

  if (id === req.user.id_user && status !== 'Aktif') {
    throw new AppError(400, 'Anda tidak dapat menonaktifkan akun Anda sendiri.');
  }

  const [result] = await pool.query('UPDATE users SET status = ? WHERE id_user = ?', [status, id]);
  if (!result.affectedRows) throw new AppError(404, 'Akun pengguna tidak ditemukan.');

  res.json({
    message: `Status akun berhasil diubah menjadi "${status}".`,
  });
});

exports.resetUserPassword = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID pengguna');
  const plainPassword = passwordField(req.body.password, 'Password baru');

  const [rows] = await pool.query('SELECT id_user FROM users WHERE id_user = ? LIMIT 1', [id]);
  if (!rows.length) throw new AppError(404, 'Akun pengguna tidak ditemukan.');

  const hash = await bcrypt.hash(plainPassword, 10);
  await pool.query('UPDATE users SET password = ? WHERE id_user = ?', [hash, id]);

  res.json({ message: 'Password berhasil direset. Sampaikan password baru kepada pemilik akun.' });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID pengguna');

  if (id === req.user.id_user) {
    throw new AppError(400, 'Anda tidak dapat menghapus akun Anda sendiri.');
  }

  const [result] = await pool.query('DELETE FROM users WHERE id_user = ?', [id]);
  if (!result.affectedRows) throw new AppError(404, 'Akun pengguna tidak ditemukan.');

  res.json({ message: 'Akun pengguna berhasil dihapus.' });
});

/* =====================================================================
 * MANAJEMEN GURU
 * =================================================================== */
exports.getGuru = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const params = [];
  let where = '';
  if (q) {
    where = 'WHERE g.nama_guru LIKE ? OR g.NUPTK LIKE ? OR u.username LIKE ?';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  const [rows] = await pool.query(
    `SELECT g.id_guru, g.id_user, g.NUPTK, g.nama_guru, g.jenis_kelamin,
            g.no_telepon, g.email, g.alamat,
            u.username, u.status AS status_akun,
            k.id_kelas AS id_kelas_wali, k.nama_jurusan AS jurusan_wali, k.tingkat AS tingkat_wali
       FROM guru g
       JOIN users u ON u.id_user = g.id_user
       LEFT JOIN kelas k ON k.id_wali_kelas = g.id_guru
       ${where}
      ORDER BY g.nama_guru`,
    params
  );

  res.json(rows);
});

exports.createGuru = asyncHandler(async (req, res) => {
  const NUPTK = requiredMax(req.body.NUPTK, 'NUPTK', 20);
  const namaGuru = requiredMax(req.body.nama_guru, 'Nama guru', 100);
  const jenisKelamin = oneOf(req.body.jenis_kelamin, JK, 'Jenis kelamin');
  const noTelepon = optional(req.body.no_telepon, 'No. telepon', 20);
  const emailGuru = email(req.body.email);
  const alamat = optional(req.body.alamat, 'Alamat', 255);

  const buatAkun = req.body.buat_akun !== false;
  let idUser = null;
  let username = optional(req.body.username, 'Username', 50);
  let plainPassword = optional(req.body.password, 'Password', 100);
  let akunDibuat = null;

  if (buatAkun) {
    username = username || NUPTK;
    plainPassword = plainPassword || 'guru123';
    if (plainPassword.length < 6) {
      throw new AppError(400, 'Password minimal 6 karakter.');
    }
  } else {
    if (!req.body.id_user) {
      throw new AppError(
        400,
        'Pilih akun pengguna yang sudah ada atau aktifkan pembuatan akun otomatis.'
      );
    }
    idUser = integer(req.body.id_user, 'Akun pengguna');
    const [users] = await pool.query('SELECT id_user, role FROM users WHERE id_user = ? LIMIT 1', [
      idUser,
    ]);
    if (!users.length) throw new AppError(404, 'Akun pengguna yang dipilih tidak ditemukan.');
    if (users[0].role !== 'Guru') {
      throw new AppError(400, 'Akun yang dipilih harus memiliki peran Guru.');
    }
    const [linked] = await pool.query('SELECT id_guru FROM guru WHERE id_user = ? LIMIT 1', [idUser]);
    if (linked.length) {
      throw new AppError(400, 'Akun tersebut sudah terhubung dengan data guru lain.');
    }
  }

  const hash = buatAkun ? await bcrypt.hash(plainPassword, 10) : null;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    if (buatAkun) {
      const [userResult] = await conn.query(
        'INSERT INTO users (username, password, nama_lengkap, role, status) VALUES (?, ?, ?, ?, ?)',
        [username, hash, namaGuru, 'Guru', 'Aktif']
      );
      idUser = userResult.insertId;
      akunDibuat = { username, password: plainPassword };
    }

    const [guruResult] = await conn.query(
      `INSERT INTO guru (id_user, NUPTK, nama_guru, jenis_kelamin, no_telepon, email, alamat)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [idUser, NUPTK, namaGuru, jenisKelamin, noTelepon, emailGuru, alamat]
    );

    await conn.commit();

    res.status(201).json({
      message: `Data guru "${namaGuru}" berhasil ditambahkan${buatAkun ? ' beserta akun loginnya' : ''}.`,
      id_guru: guruResult.insertId,
      akun: akunDibuat,
    });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});

exports.updateGuru = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID guru');
  const NUPTK = requiredMax(req.body.NUPTK, 'NUPTK', 20);
  const namaGuru = requiredMax(req.body.nama_guru, 'Nama guru', 100);
  const jenisKelamin = oneOf(req.body.jenis_kelamin, JK, 'Jenis kelamin');
  const noTelepon = optional(req.body.no_telepon, 'No. telepon', 20);
  const emailGuru = email(req.body.email);
  const alamat = optional(req.body.alamat, 'Alamat', 255);

  const username = optional(req.body.username, 'Username', 50);
  const plainPassword = optional(req.body.password, 'Password', 100);
  const statusAkun = req.body.status_akun
    ? oneOf(req.body.status_akun, STATUS_AKUN, 'Status akun')
    : null;

  if (plainPassword && plainPassword.length < 6) {
    throw new AppError(400, 'Password minimal 6 karakter.');
  }

  const [rows] = await pool.query('SELECT id_user FROM guru WHERE id_guru = ? LIMIT 1', [id]);
  if (!rows.length) throw new AppError(404, 'Data guru tidak ditemukan.');

  const idUser = rows[0].id_user;
  const hash = plainPassword ? await bcrypt.hash(plainPassword, 10) : null;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    await conn.query(
      `UPDATE guru
          SET NUPTK = ?, nama_guru = ?, jenis_kelamin = ?, no_telepon = ?, email = ?, alamat = ?
        WHERE id_guru = ?`,
      [NUPTK, namaGuru, jenisKelamin, noTelepon, emailGuru, alamat, id]
    );

    const userFields = ['nama_lengkap = ?'];
    const userParams = [namaGuru];

    if (username) {
      userFields.push('username = ?');
      userParams.push(username);
    }
    if (hash) {
      userFields.push('password = ?');
      userParams.push(hash);
    }
    if (statusAkun) {
      userFields.push('status = ?');
      userParams.push(statusAkun);
    }
    userParams.push(idUser);

    await conn.query(`UPDATE users SET ${userFields.join(', ')} WHERE id_user = ?`, userParams);

    await conn.commit();
    res.json({ message: `Data guru "${namaGuru}" berhasil diperbarui.` });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});

exports.deleteGuru = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID guru');

  const [rows] = await pool.query('SELECT id_user, nama_guru FROM guru WHERE id_guru = ? LIMIT 1', [id]);
  if (!rows.length) throw new AppError(404, 'Data guru tidak ditemukan.');

  const [refs] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM kelas WHERE id_wali_kelas = ?) AS kelas,
       (SELECT COUNT(*) FROM jadwal_pelajaran WHERE id_guru = ?) AS jadwal`,
    [id, id]
  );

  if (Number(refs[0].kelas) > 0) {
    throw new AppError(
      400,
      'Guru tidak dapat dihapus karena masih menjadi wali kelas. Ganti wali kelas terlebih dahulu.'
    );
  }
  if (Number(refs[0].jadwal) > 0) {
    throw new AppError(
      400,
      'Guru tidak dapat dihapus karena masih memiliki jadwal mengajar. Hapus atau pindahkan jadwal terlebih dahulu.'
    );
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM guru WHERE id_guru = ?', [id]);
    await conn.query('DELETE FROM users WHERE id_user = ?', [rows[0].id_user]);
    await conn.commit();
    res.json({ message: `Data guru "${rows[0].nama_guru}" beserta akunnya berhasil dihapus.` });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});

/* =====================================================================
 * MANAJEMEN MATA PELAJARAN
 * =================================================================== */
exports.getMapel = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const params = [];
  let where = '';
  if (q) {
    where = 'WHERE m.kode_mapel LIKE ? OR m.nama_mapel LIKE ?';
    params.push(`%${q}%`, `%${q}%`);
  }

  const [rows] = await pool.query(
    `SELECT m.id_mapel, m.kode_mapel, m.nama_mapel, m.jam_per_minggu,
            (SELECT COUNT(*) FROM jadwal_pelajaran j WHERE j.id_mapel = m.id_mapel) AS jumlah_jadwal,
            (SELECT COUNT(*) FROM nilai_akademik n WHERE n.id_mapel = m.id_mapel) AS jumlah_nilai
       FROM mata_pelajaran m
       ${where}
      ORDER BY m.kode_mapel`,
    params
  );

  res.json(rows);
});

exports.createMapel = asyncHandler(async (req, res) => {
  const kode = requiredMax(req.body.kode_mapel, 'Kode mata pelajaran', 20);
  const nama = requiredMax(req.body.nama_mapel, 'Nama mata pelajaran', 100);
  const jam = integer(req.body.jam_per_minggu, 'Jam per minggu', { min: 1, max: 40 });

  const [result] = await pool.query(
    'INSERT INTO mata_pelajaran (kode_mapel, nama_mapel, jam_per_minggu) VALUES (?, ?, ?)',
    [kode, nama, jam]
  );

  res.status(201).json({
    message: `Mata pelajaran "${nama}" berhasil ditambahkan.`,
    id_mapel: result.insertId,
  });
});

exports.updateMapel = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID mata pelajaran');
  const kode = requiredMax(req.body.kode_mapel, 'Kode mata pelajaran', 20);
  const nama = requiredMax(req.body.nama_mapel, 'Nama mata pelajaran', 100);
  const jam = integer(req.body.jam_per_minggu, 'Jam per minggu', { min: 1, max: 40 });

  const [result] = await pool.query(
    'UPDATE mata_pelajaran SET kode_mapel = ?, nama_mapel = ?, jam_per_minggu = ? WHERE id_mapel = ?',
    [kode, nama, jam, id]
  );

  if (!result.affectedRows) throw new AppError(404, 'Mata pelajaran tidak ditemukan.');
  res.json({ message: `Mata pelajaran "${nama}" berhasil diperbarui.` });
});

exports.deleteMapel = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID mata pelajaran');

  const [refs] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM jadwal_pelajaran WHERE id_mapel = ?) AS jadwal,
       (SELECT COUNT(*) FROM nilai_akademik WHERE id_mapel = ?) AS nilai`,
    [id, id]
  );
  if (Number(refs[0].jadwal) > 0) {
    throw new AppError(
      400,
      'Mata pelajaran tidak dapat dihapus karena masih digunakan pada jadwal pelajaran.'
    );
  }
  if (Number(refs[0].nilai) > 0) {
    throw new AppError(
      400,
      'Mata pelajaran tidak dapat dihapus karena masih memiliki data nilai akademik.'
    );
  }

  const [result] = await pool.query('DELETE FROM mata_pelajaran WHERE id_mapel = ?', [id]);
  if (!result.affectedRows) throw new AppError(404, 'Mata pelajaran tidak ditemukan.');
  res.json({ message: 'Mata pelajaran berhasil dihapus.' });
});

/* =====================================================================
 * MANAJEMEN KELAS
 * =================================================================== */
exports.getKelas = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT k.id_kelas, k.nama_jurusan, k.tingkat, k.id_wali_kelas,
            g.nama_guru AS wali_kelas, g.NUPTK AS nuptk_wali_kelas,
            COUNT(s.NIS) AS jumlah_siswa
       FROM kelas k
       JOIN guru g ON g.id_guru = k.id_wali_kelas
       LEFT JOIN siswa s ON s.id_kelas = k.id_kelas
      GROUP BY k.id_kelas, k.nama_jurusan, k.tingkat, k.id_wali_kelas, g.nama_guru, g.NUPTK
      ORDER BY k.tingkat, k.nama_jurusan`
  );
  res.json(rows);
});

exports.getWaliTersedia = asyncHandler(async (req, res) => {
  const idKelas = req.query.id_kelas ? integer(req.query.id_kelas, 'ID kelas') : null;

  const [rows] = await pool.query(
    `SELECT g.id_guru, g.NUPTK, g.nama_guru, g.jenis_kelamin,
            k.id_kelas AS id_kelas_wali, k.nama_jurusan AS jurusan_wali, k.tingkat AS tingkat_wali
       FROM guru g
       LEFT JOIN kelas k ON k.id_wali_kelas = g.id_guru
      WHERE k.id_kelas IS NULL ${idKelas ? 'OR k.id_kelas = ?' : ''}
      ORDER BY g.nama_guru`,
    idKelas ? [idKelas] : []
  );
  res.json(rows);
});

exports.createKelas = asyncHandler(async (req, res) => {
  const jurusan = requiredMax(req.body.nama_jurusan, 'Nama jurusan', 50);
  const tingkat = integer(req.body.tingkat, 'Tingkat', { min: 10, max: 12 });
  const idWali = integer(req.body.id_wali_kelas, 'Wali kelas');

  const guru = await pastikanGuru(idWali);

  const [result] = await pool.query(
    'INSERT INTO kelas (nama_jurusan, tingkat, id_wali_kelas) VALUES (?, ?, ?)',
    [jurusan, tingkat, idWali]
  );

  res.status(201).json({
    message: `Kelas ${tingkat} ${jurusan} berhasil dibuat dengan wali kelas ${guru.nama_guru}.`,
    id_kelas: result.insertId,
  });
});

exports.updateKelas = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID kelas');
  const jurusan = requiredMax(req.body.nama_jurusan, 'Nama jurusan', 50);
  const tingkat = integer(req.body.tingkat, 'Tingkat', { min: 10, max: 12 });
  const idWali = integer(req.body.id_wali_kelas, 'Wali kelas');

  await pastikanGuru(idWali);

  const [result] = await pool.query(
    'UPDATE kelas SET nama_jurusan = ?, tingkat = ?, id_wali_kelas = ? WHERE id_kelas = ?',
    [jurusan, tingkat, idWali, id]
  );

  if (!result.affectedRows) throw new AppError(404, 'Data kelas tidak ditemukan.');
  res.json({ message: `Kelas ${tingkat} ${jurusan} berhasil diperbarui.` });
});

exports.deleteKelas = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID kelas');

  const [refs] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM siswa WHERE id_kelas = ?) AS siswa,
       (SELECT COUNT(*) FROM jadwal_pelajaran WHERE id_kelas = ?) AS jadwal`,
    [id, id]
  );
  if (Number(refs[0].siswa) > 0) {
    throw new AppError(
      400,
      'Kelas tidak dapat dihapus karena masih memiliki siswa. Pindahkan siswa ke kelas lain terlebih dahulu.'
    );
  }
  if (Number(refs[0].jadwal) > 0) {
    throw new AppError(
      400,
      'Kelas tidak dapat dihapus karena masih memiliki jadwal pelajaran. Hapus jadwal terlebih dahulu.'
    );
  }

  const [result] = await pool.query('DELETE FROM kelas WHERE id_kelas = ?', [id]);
  if (!result.affectedRows) throw new AppError(404, 'Data kelas tidak ditemukan.');
  res.json({ message: 'Data kelas berhasil dihapus.' });
});

/* =====================================================================
 * MANAJEMEN SISWA
 * =================================================================== */
exports.getSiswa = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const idKelas = req.query.id_kelas ? integer(req.query.id_kelas, 'ID kelas') : null;
  const jurusan = String(req.query.jurusan || '').trim();

  const conditions = [];
  const params = [];
  if (q) {
    conditions.push('(s.NIS LIKE ? OR s.NISN LIKE ? OR s.nama_siswa LIKE ? OR s.nama_orang_tua LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (idKelas) {
    conditions.push('s.id_kelas = ?');
    params.push(idKelas);
  }
  if (jurusan) {
    conditions.push('k.nama_jurusan = ?');
    params.push(jurusan);
  }

  const [rows] = await pool.query(
    `SELECT s.NIS, s.id_user, s.NISN, s.nama_siswa, s.jenis_kelamin,
            s.tempat_lahir, s.tanggal_lahir, s.alamat, s.nama_orang_tua, s.id_kelas,
            k.nama_jurusan, k.tingkat,
            u.username, u.status AS status_akun,
            (SELECT COUNT(*) FROM nilai_akademik n WHERE n.NIS = s.NIS) AS jumlah_nilai
       FROM siswa s
       JOIN kelas k ON k.id_kelas = s.id_kelas
       JOIN users u ON u.id_user = s.id_user
      ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
      ORDER BY s.nama_siswa`,
    params
  );

  res.json(rows);
});

exports.createSiswa = asyncHandler(async (req, res) => {
  const NIS = requiredMax(req.body.NIS, 'NIS', 20);
  const NISN = requiredMax(req.body.NISN, 'NISN', 20);
  const nama = requiredMax(req.body.nama_siswa, 'Nama siswa', 100);
  const jenisKelamin = oneOf(req.body.jenis_kelamin, JK, 'Jenis kelamin');
  const tempatLahir = optional(req.body.tempat_lahir, 'Tempat lahir', 50);
  const tanggalLahir = date(req.body.tanggal_lahir, 'Tanggal lahir');
  const alamat = optional(req.body.alamat, 'Alamat', 255);
  const namaOrtu = optional(req.body.nama_orang_tua, 'Nama orang tua', 100);
  const idKelas = integer(req.body.id_kelas, 'Kelas');

  const [kelasRows] = await pool.query(
    'SELECT id_kelas, nama_jurusan, tingkat FROM kelas WHERE id_kelas = ? LIMIT 1',
    [idKelas]
  );
  if (!kelasRows.length) throw new AppError(404, 'Kelas yang dipilih tidak ditemukan.');

  const username = optional(req.body.username, 'Username', 50) || NIS;
  let plainPassword = optional(req.body.password, 'Password', 100) || NIS;
  if (!plainPassword) plainPassword = NIS;
  if (req.body.password && String(req.body.password).length < 6) {
    throw new AppError(400, 'Password minimal 6 karakter.');
  }

  const hash = await bcrypt.hash(plainPassword, 10);
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [userResult] = await conn.query(
      'INSERT INTO users (username, password, nama_lengkap, role, status) VALUES (?, ?, ?, ?, ?)',
      [username, hash, nama, 'Siswa', 'Aktif']
    );

    await conn.query(
      `INSERT INTO siswa (NIS, id_user, NISN, nama_siswa, jenis_kelamin, tempat_lahir,
                          tanggal_lahir, alamat, nama_orang_tua, id_kelas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        NIS,
        userResult.insertId,
        NISN,
        nama,
        jenisKelamin,
        tempatLahir,
        tanggalLahir,
        alamat,
        namaOrtu,
        idKelas,
      ]
    );

    await conn.commit();

    res.status(201).json({
      message: `Data siswa "${nama}" berhasil ditambahkan beserta akun loginnya.`,
      NIS,
      akun: { username, password: plainPassword },
    });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});

exports.updateSiswa = asyncHandler(async (req, res) => {
  const NIS = requiredMax(req.params.nis, 'NIS', 20);
  const NISN = requiredMax(req.body.NISN, 'NISN', 20);
  const nama = requiredMax(req.body.nama_siswa, 'Nama siswa', 100);
  const jenisKelamin = oneOf(req.body.jenis_kelamin, JK, 'Jenis kelamin');
  const tempatLahir = optional(req.body.tempat_lahir, 'Tempat lahir', 50);
  const tanggalLahir = date(req.body.tanggal_lahir, 'Tanggal lahir');
  const alamat = optional(req.body.alamat, 'Alamat', 255);
  const namaOrtu = optional(req.body.nama_orang_tua, 'Nama orang tua', 100);
  const idKelas = integer(req.body.id_kelas, 'Kelas');

  const [rows] = await pool.query('SELECT id_user FROM siswa WHERE NIS = ? LIMIT 1', [NIS]);
  if (!rows.length) throw new AppError(404, 'Data siswa tidak ditemukan.');

  const [kelasRows] = await pool.query('SELECT id_kelas FROM kelas WHERE id_kelas = ? LIMIT 1', [
    idKelas,
  ]);
  if (!kelasRows.length) throw new AppError(404, 'Kelas yang dipilih tidak ditemukan.');

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `UPDATE siswa
          SET NISN = ?, nama_siswa = ?, jenis_kelamin = ?, tempat_lahir = ?,
              tanggal_lahir = ?, alamat = ?, nama_orang_tua = ?, id_kelas = ?
        WHERE NIS = ?`,
      [NISN, nama, jenisKelamin, tempatLahir, tanggalLahir, alamat, namaOrtu, idKelas, NIS]
    );

    await conn.query('UPDATE users SET nama_lengkap = ? WHERE id_user = ?', [
      nama,
      rows[0].id_user,
    ]);

    await conn.commit();
    res.json({ message: `Data siswa "${nama}" berhasil diperbarui.` });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});

exports.deleteSiswa = asyncHandler(async (req, res) => {
  const NIS = requiredMax(req.params.nis, 'NIS', 20);

  const [rows] = await pool.query(
    'SELECT s.id_user, s.nama_siswa, (SELECT COUNT(*) FROM nilai_akademik n WHERE n.NIS = s.NIS) AS jumlah_nilai FROM siswa s WHERE s.NIS = ? LIMIT 1',
    [NIS]
  );
  if (!rows.length) throw new AppError(404, 'Data siswa tidak ditemukan.');

  if (Number(rows[0].jumlah_nilai) > 0) {
    throw new AppError(
      400,
      'Siswa tidak dapat dihapus karena masih memiliki data nilai akademik. Hapus nilai siswa tersebut terlebih dahulu.'
    );
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM siswa WHERE NIS = ?', [NIS]);
    await conn.query('DELETE FROM users WHERE id_user = ?', [rows[0].id_user]);
    await conn.commit();
    res.json({ message: `Data siswa "${rows[0].nama_siswa}" beserta akunnya berhasil dihapus.` });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});

/* =====================================================================
 * MANAJEMEN JADWAL PELAJARAN
 * =================================================================== */
exports.getJadwal = asyncHandler(async (req, res) => {
  const conditions = [];
  const params = [];

  if (req.query.hari) {
    conditions.push('j.hari = ?');
    params.push(oneOf(req.query.hari, HARI, 'Hari'));
  }
  if (req.query.id_kelas) {
    conditions.push('j.id_kelas = ?');
    params.push(integer(req.query.id_kelas, 'ID kelas'));
  }
  if (req.query.id_guru) {
    conditions.push('j.id_guru = ?');
    params.push(integer(req.query.id_guru, 'ID guru'));
  }

  const [rows] = await pool.query(
    `SELECT j.id_jadwal, j.id_kelas, j.id_mapel, j.id_guru, j.hari,
            j.jam_mulai, j.jam_selesai, j.ruangan,
            k.nama_jurusan, k.tingkat, m.kode_mapel, m.nama_mapel, g.nama_guru
       FROM jadwal_pelajaran j
       JOIN kelas k ON k.id_kelas = j.id_kelas
       JOIN mata_pelajaran m ON m.id_mapel = j.id_mapel
       JOIN guru g ON g.id_guru = j.id_guru
      ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
      ORDER BY FIELD(j.hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'), j.jam_mulai`,
    params
  );

  res.json(rows);
});

exports.createJadwal = asyncHandler(async (req, res) => {
  const idKelas = integer(req.body.id_kelas, 'Kelas');
  const idMapel = integer(req.body.id_mapel, 'Mata pelajaran');
  const idGuru = integer(req.body.id_guru, 'Guru');
  const hari = oneOf(req.body.hari, HARI, 'Hari');
  const jamMulai = time(req.body.jam_mulai, 'Jam mulai');
  const jamSelesai = time(req.body.jam_selesai, 'Jam selesai');
  const ruangan = optional(req.body.ruangan, 'Ruangan', 50);

  if (jamSelesai <= jamMulai) {
    throw new AppError(400, 'Jam selesai harus lebih besar daripada jam mulai.');
  }

  const [refs] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM kelas WHERE id_kelas = ?) AS kelas,
       (SELECT COUNT(*) FROM mata_pelajaran WHERE id_mapel = ?) AS mapel,
       (SELECT COUNT(*) FROM guru WHERE id_guru = ?) AS guru`,
    [idKelas, idMapel, idGuru]
  );
  if (!Number(refs[0].kelas)) throw new AppError(404, 'Kelas yang dipilih tidak ditemukan.');
  if (!Number(refs[0].mapel)) throw new AppError(404, 'Mata pelajaran yang dipilih tidak ditemukan.');
  if (!Number(refs[0].guru)) throw new AppError(404, 'Guru yang dipilih tidak ditemukan.');

  const bentrok = await cekBentrokJadwal({
    idKelas,
    idGuru,
    hari,
    jamMulai,
    jamSelesai,
  });
  if (bentrok) throw new AppError(409, bentrok);

  const [result] = await pool.query(
    `INSERT INTO jadwal_pelajaran (id_kelas, id_mapel, id_guru, hari, jam_mulai, jam_selesai, ruangan)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [idKelas, idMapel, idGuru, hari, jamMulai, jamSelesai, ruangan]
  );

  res.status(201).json({
    message: `Jadwal hari ${hari} pukul ${jamTampil(jamMulai)}–${jamTampil(jamSelesai)} berhasil ditambahkan.`,
    id_jadwal: result.insertId,
  });
});

exports.updateJadwal = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID jadwal');
  const idKelas = integer(req.body.id_kelas, 'Kelas');
  const idMapel = integer(req.body.id_mapel, 'Mata pelajaran');
  const idGuru = integer(req.body.id_guru, 'Guru');
  const hari = oneOf(req.body.hari, HARI, 'Hari');
  const jamMulai = time(req.body.jam_mulai, 'Jam mulai');
  const jamSelesai = time(req.body.jam_selesai, 'Jam selesai');
  const ruangan = optional(req.body.ruangan, 'Ruangan', 50);

  if (jamSelesai <= jamMulai) {
    throw new AppError(400, 'Jam selesai harus lebih besar daripada jam mulai.');
  }

  const [existing] = await pool.query('SELECT id_jadwal FROM jadwal_pelajaran WHERE id_jadwal = ?', [
    id,
  ]);
  if (!existing.length) throw new AppError(404, 'Jadwal tidak ditemukan.');

  const bentrok = await cekBentrokJadwal({
    idKelas,
    idGuru,
    hari,
    jamMulai,
    jamSelesai,
    excludeId: id,
  });
  if (bentrok) throw new AppError(409, bentrok);

  await pool.query(
    `UPDATE jadwal_pelajaran
        SET id_kelas = ?, id_mapel = ?, id_guru = ?, hari = ?, jam_mulai = ?, jam_selesai = ?, ruangan = ?
      WHERE id_jadwal = ?`,
    [idKelas, idMapel, idGuru, hari, jamMulai, jamSelesai, ruangan, id]
  );

  res.json({ message: 'Jadwal pelajaran berhasil diperbarui.' });
});

exports.deleteJadwal = asyncHandler(async (req, res) => {
  const id = integer(req.params.id, 'ID jadwal');
  const [result] = await pool.query('DELETE FROM jadwal_pelajaran WHERE id_jadwal = ?', [id]);
  if (!result.affectedRows) throw new AppError(404, 'Jadwal tidak ditemukan.');
  res.json({ message: 'Jadwal pelajaran berhasil dihapus.' });
});
