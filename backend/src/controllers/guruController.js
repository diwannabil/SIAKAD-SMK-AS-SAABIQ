const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const {
  integer,
  oneOf,
  required,
  requiredMax,
  tahunAjaran: validateTahunAjaran,
  nilai: validateNilai,
} = require('../utils/validate');
const { SEMESTER, predikat, hariSekarang } = require('../utils/constants');

const JADWAL_SELECT = `
  SELECT j.id_jadwal, j.id_kelas, j.id_mapel, j.id_guru, j.hari,
         j.jam_mulai, j.jam_selesai, j.ruangan,
         k.nama_jurusan, k.tingkat,
         m.kode_mapel, m.nama_mapel,
         g.nama_guru
    FROM jadwal_pelajaran j
    JOIN kelas k ON k.id_kelas = j.id_kelas
    JOIN mata_pelajaran m ON m.id_mapel = j.id_mapel
    JOIN guru g ON g.id_guru = j.id_guru
`;

async function getGuruByUser(idUser) {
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
  return rows[0] || null;
}

async function pastikanGuru(idUser) {
  const guru = await getGuruByUser(idUser);
  if (!guru) {
    throw new AppError(
      404,
      'Profil guru tidak ditemukan untuk akun ini. Hubungi Operator sekolah.'
    );
  }
  return guru;
}

async function pastikanMengajar(idGuru, idKelas, idMapel) {
  const [rows] = await pool.query(
    `SELECT id_jadwal FROM jadwal_pelajaran
      WHERE id_guru = ? AND id_kelas = ? AND id_mapel = ?
      LIMIT 1`,
    [idGuru, idKelas, idMapel]
  );
  if (!rows.length) {
    throw new AppError(
      403,
      'Anda tidak memiliki jadwal mengajar untuk kelas dan mata pelajaran tersebut.'
    );
  }
}

exports.getProfil = asyncHandler(async (req, res) => {
  const guru = await pastikanGuru(req.user.id_user);
  res.json(guru);
});

exports.getDashboard = asyncHandler(async (req, res) => {
  const guru = await pastikanGuru(req.user.id_user);

  const [jadwal] = await pool.query(
    `${JADWAL_SELECT} WHERE j.id_guru = ?
      ORDER BY FIELD(j.hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'), j.jam_mulai`,
    [guru.id_guru]
  );

  const hari = hariSekarang();
  const jadwalHariIni = jadwal.filter((item) => item.hari === hari);

  const [ringkasanRows] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM jadwal_pelajaran WHERE id_guru = ?) AS total_jadwal,
       (SELECT COUNT(DISTINCT id_kelas) FROM jadwal_pelajaran WHERE id_guru = ?) AS total_kelas,
       (SELECT COUNT(DISTINCT s.NIS)
          FROM siswa s
         WHERE s.id_kelas IN (SELECT id_kelas FROM jadwal_pelajaran WHERE id_guru = ?)
       ) AS total_siswa,
       (SELECT COUNT(DISTINCT CONCAT(id_kelas, '-', id_mapel))
          FROM jadwal_pelajaran WHERE id_guru = ?
       ) AS total_kelas_mapel`,
    [guru.id_guru, guru.id_guru, guru.id_guru, guru.id_guru]
  );

  res.json({
    guru,
    waliKelas:
      guru.id_kelas_wali != null
        ? {
            id_kelas: guru.id_kelas_wali,
            nama_jurusan: guru.jurusan_wali,
            tingkat: guru.tingkat_wali,
          }
        : null,
    hari,
    jadwalHariIni,
    ringkasan: ringkasanRows[0],
  });
});

exports.getJadwal = asyncHandler(async (req, res) => {
  const guru = await pastikanGuru(req.user.id_user);

  const [rows] = await pool.query(
    `${JADWAL_SELECT} WHERE j.id_guru = ?
      ORDER BY FIELD(j.hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'), j.jam_mulai`,
    [guru.id_guru]
  );

  res.json({ guru, jadwal: rows });
});

exports.getMengajar = asyncHandler(async (req, res) => {
  const guru = await pastikanGuru(req.user.id_user);

  const [rows] = await pool.query(
    `SELECT DISTINCT k.id_kelas, k.nama_jurusan, k.tingkat,
            m.id_mapel, m.kode_mapel, m.nama_mapel, m.jam_per_minggu
       FROM jadwal_pelajaran j
       JOIN kelas k ON k.id_kelas = j.id_kelas
       JOIN mata_pelajaran m ON m.id_mapel = j.id_mapel
      WHERE j.id_guru = ?
      ORDER BY k.tingkat, k.nama_jurusan, m.nama_mapel`,
    [guru.id_guru]
  );

  res.json(rows);
});

exports.getNilai = asyncHandler(async (req, res) => {
  const guru = await pastikanGuru(req.user.id_user);

  const idKelas = integer(req.query.id_kelas, 'Kelas');
  const idMapel = integer(req.query.id_mapel, 'Mata pelajaran');
  const semester = oneOf(req.query.semester, SEMESTER, 'Semester');
  const tahunAjaran = validateTahunAjaran(req.query.tahun_ajaran);

  await pastikanMengajar(guru.id_guru, idKelas, idMapel);

  const [rows] = await pool.query(
    `SELECT s.NIS, s.NISN, s.nama_siswa, s.jenis_kelamin,
            n.id_nilai, n.semester, n.tahun_ajaran,
            n.nilai_tugas, n.nilai_uts, n.nilai_uas, n.nilai_akhir
       FROM siswa s
       LEFT JOIN nilai_akademik n
              ON n.NIS = s.NIS
             AND n.id_mapel = ?
             AND n.semester = ?
             AND n.tahun_ajaran = ?
      WHERE s.id_kelas = ?
      ORDER BY s.nama_siswa`,
    [idMapel, semester, tahunAjaran, idKelas]
  );

  const data = rows.map((row) => ({
    ...row,
    predikat: row.nilai_akhir != null ? predikat(row.nilai_akhir) : null,
    sudah_dinilai: row.id_nilai != null,
  }));

  res.json({
    kelas: { id_kelas: idKelas },
    id_mapel: idMapel,
    semester,
    tahun_ajaran: tahunAjaran,
    siswa: data,
  });
});

exports.simpanNilai = asyncHandler(async (req, res) => {
  const guru = await pastikanGuru(req.user.id_user);

  const items = Array.isArray(req.body.items) ? req.body.items : [req.body];
  if (!items.length) {
    throw new AppError(400, 'Tidak ada data nilai yang dikirim.');
  }
  if (items.length > 500) {
    throw new AppError(400, 'Maksimal 500 data nilai dapat disimpan dalam satu permintaan.');
  }

  const normalized = [];
  const cacheMengajar = new Map();

  for (const item of items) {
    const NIS = requiredMax(item.NIS, 'NIS siswa', 20);
    const idMapel = integer(item.id_mapel, 'Mata pelajaran');
    const semester = oneOf(item.semester, SEMESTER, 'Semester');
    const tahunAjaran = validateTahunAjaran(item.tahun_ajaran);
    const nilaiTugas = validateNilai(item.nilai_tugas, 'Nilai tugas');
    const nilaiUts = validateNilai(item.nilai_uts, 'Nilai UTS');
    const nilaiUas = validateNilai(item.nilai_uas, 'Nilai UAS');

    const [siswaRows] = await pool.query(
      'SELECT id_kelas, nama_siswa FROM siswa WHERE NIS = ? LIMIT 1',
      [NIS]
    );
    if (!siswaRows.length) {
      throw new AppError(404, `Siswa dengan NIS ${NIS} tidak ditemukan.`);
    }

    const cacheKey = `${siswaRows[0].id_kelas}-${idMapel}`;
    if (!cacheMengajar.has(cacheKey)) {
      const [jadwalRows] = await pool.query(
        `SELECT id_jadwal FROM jadwal_pelajaran
          WHERE id_guru = ? AND id_kelas = ? AND id_mapel = ?
          LIMIT 1`,
        [guru.id_guru, siswaRows[0].id_kelas, idMapel]
      );
      cacheMengajar.set(cacheKey, jadwalRows.length > 0);
    }

    if (!cacheMengajar.get(cacheKey)) {
      throw new AppError(
        403,
        `Anda tidak mengajar mata pelajaran tersebut di kelas siswa ${siswaRows[0].nama_siswa}.`
      );
    }

    normalized.push([NIS, idMapel, semester, tahunAjaran, nilaiTugas, nilaiUts, nilaiUas]);
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    for (const params of normalized) {
      // Kolom nilai_akhir adalah GENERATED STORED, jadi tidak boleh di-insert/update manual.
      await conn.query(
        `INSERT INTO nilai_akademik
           (NIS, id_mapel, semester, tahun_ajaran, nilai_tugas, nilai_uts, nilai_uas)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           nilai_tugas = VALUES(nilai_tugas),
           nilai_uts = VALUES(nilai_uts),
           nilai_uas = VALUES(nilai_uas)`,
        params
      );
    }

    await conn.commit();
    res.json({
      message: `${normalized.length} data nilai berhasil disimpan.`,
      jumlah: normalized.length,
    });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});
