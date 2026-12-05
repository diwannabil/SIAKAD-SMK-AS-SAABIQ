const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { oneOf, tahunAjaran: validateTahunAjaran } = require('../utils/validate');
const { SEMESTER, predikat } = require('../utils/constants');

async function getSiswaByUser(idUser) {
  const [rows] = await pool.query(
    `SELECT s.NIS, s.id_user, s.NISN, s.nama_siswa, s.jenis_kelamin,
            s.tempat_lahir, s.tanggal_lahir, s.alamat, s.nama_orang_tua, s.id_kelas,
            k.nama_jurusan, k.tingkat,
            w.id_guru AS id_wali_kelas, w.nama_guru AS nama_wali_kelas, w.NUPTK AS nuptk_wali_kelas,
            u.username, u.status AS status_akun
       FROM siswa s
       JOIN kelas k ON k.id_kelas = s.id_kelas
       LEFT JOIN guru w ON w.id_guru = k.id_wali_kelas
       JOIN users u ON u.id_user = s.id_user
      WHERE s.id_user = ?
      LIMIT 1`,
    [idUser]
  );
  return rows[0] || null;
}

async function pastikanSiswa(idUser) {
  const siswa = await getSiswaByUser(idUser);
  if (!siswa) {
    throw new AppError(
      404,
      'Profil siswa tidak ditemukan untuk akun ini. Hubungi Operator sekolah.'
    );
  }
  return siswa;
}

exports.getProfil = asyncHandler(async (req, res) => {
  const siswa = await pastikanSiswa(req.user.id_user);
  res.json(siswa);
});

exports.getDashboard = asyncHandler(async (req, res) => {
  const siswa = await pastikanSiswa(req.user.id_user);

  const [jadwal] = await pool.query(
    `SELECT j.id_jadwal, j.hari, j.jam_mulai, j.jam_selesai, j.ruangan,
            m.kode_mapel, m.nama_mapel, g.nama_guru
       FROM jadwal_pelajaran j
       JOIN mata_pelajaran m ON m.id_mapel = j.id_mapel
       JOIN guru g ON g.id_guru = j.id_guru
      WHERE j.id_kelas = ?
      ORDER BY FIELD(j.hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'), j.jam_mulai`,
    [siswa.id_kelas]
  );

  const [nilai] = await pool.query(
    `SELECT n.semester, n.tahun_ajaran, n.nilai_akhir,
            m.kode_mapel, m.nama_mapel
       FROM nilai_akademik n
       JOIN mata_pelajaran m ON m.id_mapel = n.id_mapel
      WHERE n.NIS = ?
      ORDER BY n.tahun_ajaran DESC, FIELD(n.semester, 'Ganjil','Genap') DESC, m.nama_mapel`,
    [siswa.NIS]
  );

  const jumlahDinilai = nilai.length;
  const rataRata =
    jumlahDinilai > 0
      ? nilai.reduce((total, item) => total + Number(item.nilai_akhir || 0), 0) / jumlahDinilai
      : null;

  res.json({
    siswa,
    jadwal,
    ringkasan: {
      total_mapel_dinilai: new Set(nilai.map((item) => item.kode_mapel)).size,
      total_nilai: jumlahDinilai,
      rata_rata: rataRata != null ? Math.round(rataRata * 100) / 100 : null,
    },
  });
});

exports.getJadwal = asyncHandler(async (req, res) => {
  const siswa = await pastikanSiswa(req.user.id_user);

  const [rows] = await pool.query(
    `SELECT j.id_jadwal, j.hari, j.jam_mulai, j.jam_selesai, j.ruangan,
            m.kode_mapel, m.nama_mapel, g.nama_guru
       FROM jadwal_pelajaran j
       JOIN mata_pelajaran m ON m.id_mapel = j.id_mapel
       JOIN guru g ON g.id_guru = j.id_guru
      WHERE j.id_kelas = ?
      ORDER BY FIELD(j.hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'), j.jam_mulai`,
    [siswa.id_kelas]
  );

  res.json({
    kelas: {
      id_kelas: siswa.id_kelas,
      nama_jurusan: siswa.nama_jurusan,
      tingkat: siswa.tingkat,
    },
    jadwal: rows,
  });
});

exports.getNilai = asyncHandler(async (req, res) => {
  const siswa = await pastikanSiswa(req.user.id_user);

  const semester = req.query.semester
    ? oneOf(req.query.semester, SEMESTER, 'Semester')
    : null;
  const tahunAjaran = req.query.tahun_ajaran
    ? validateTahunAjaran(req.query.tahun_ajaran)
    : null;

  const [filterRows] = await pool.query(
    `SELECT DISTINCT semester, tahun_ajaran
       FROM nilai_akademik
      WHERE NIS = ?
      ORDER BY tahun_ajaran DESC, FIELD(semester, 'Ganjil','Genap')`,
    [siswa.NIS]
  );

  const conditions = ['n.NIS = ?'];
  const params = [siswa.NIS];
  if (semester) {
    conditions.push('n.semester = ?');
    params.push(semester);
  }
  if (tahunAjaran) {
    conditions.push('n.tahun_ajaran = ?');
    params.push(tahunAjaran);
  }

  const [rows] = await pool.query(
    `SELECT n.id_nilai, n.NIS, n.id_mapel, n.semester, n.tahun_ajaran,
            n.nilai_tugas, n.nilai_uts, n.nilai_uas, n.nilai_akhir,
            m.kode_mapel, m.nama_mapel
       FROM nilai_akademik n
       JOIN mata_pelajaran m ON m.id_mapel = n.id_mapel
      WHERE ${conditions.join(' AND ')}
      ORDER BY m.kode_mapel`,
    params
  );

  const data = rows.map((row) => ({
    ...row,
    predikat: predikat(row.nilai_akhir),
  }));

  const rataRata =
    data.length > 0
      ? data.reduce((total, item) => total + Number(item.nilai_akhir || 0), 0) / data.length
      : null;

  res.json({
    siswa,
    filter: { semester, tahun_ajaran: tahunAjaran },
    filter_tersedia: filterRows,
    nilai: data,
    rata_rata: rataRata != null ? Math.round(rataRata * 100) / 100 : null,
    predikat_rata_rata: rataRata != null ? predikat(rataRata) : null,
  });
});
