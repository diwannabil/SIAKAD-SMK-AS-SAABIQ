/**
 * Penerjemah error constraint MySQL/MariaDB menjadi pesan ramah berbahasa Indonesia.
 * Fokus utama: ER_DUP_ENTRY (1062) dan ER_ROW_IS_REFERENCED_2 (1451).
 */
function friendlySqlError(error) {
  if (!error || !error.code) return null;

  const sqlMessage = String(error.sqlMessage || error.message || '');
  const lower = sqlMessage.toLowerCase();

  // ------------------------------------------------------------------
  // ER_DUP_ENTRY (1062) — data unik sudah ada
  // ------------------------------------------------------------------
  if (error.code === 'ER_DUP_ENTRY' || error.errno === 1062) {
    if (lower.includes('uq_jadwal_kelas')) {
      return 'Jadwal bentrok: kelas ini sudah memiliki jadwal pada hari dan jam mulai yang sama. Silakan pilih hari atau jam lain.';
    }
    if (lower.includes('uq_jadwal_guru')) {
      return 'Jadwal bentrok: guru ini sudah mengajar di kelas lain pada hari dan jam mulai yang sama. Silakan pilih guru, hari, atau jam lain.';
    }
    if (lower.includes('uq_nilai_siswa')) {
      return 'Nilai untuk siswa, mata pelajaran, semester, dan tahun ajaran tersebut sudah ada. Silakan edit nilai yang sudah tersimpan.';
    }
    if (lower.includes('nuptk')) {
      return 'NUPTK sudah terdaftar. Gunakan NUPTK lain atau periksa data guru yang sudah ada.';
    }
    if (lower.includes('nisn')) {
      return 'NISN sudah terdaftar. Gunakan NISN lain atau periksa data siswa yang sudah ada.';
    }
    if (lower.includes('username')) {
      return 'Username sudah digunakan oleh akun lain. Silakan gunakan username yang berbeda.';
    }
    if (lower.includes('nama_jurusan')) {
      return 'Nama jurusan tersebut sudah memiliki kelas. Satu nama jurusan hanya dapat dipakai untuk satu kelas.';
    }
    if (lower.includes('id_wali_kelas')) {
      return 'Guru tersebut sudah menjadi wali kelas untuk kelas lain. Satu guru hanya bisa menjadi wali kelas untuk 1 kelas.';
    }
    if (lower.includes('kode_mapel')) {
      return 'Kode mata pelajaran sudah digunakan. Silakan gunakan kode lain.';
    }
    if (lower.includes('id_user')) {
      return 'Akun pengguna tersebut sudah terhubung dengan data guru atau siswa lain.';
    }
    if (lower.includes('primary') || lower.includes('nis')) {
      return 'NIS sudah terdaftar. Setiap siswa harus memiliki NIS yang berbeda.';
    }
    return 'Data yang Anda masukkan sudah ada (duplikat). Periksa kembali data unik seperti username, NUPTK, NISN, kode mapel, atau jadwal.';
  }

  // ------------------------------------------------------------------
  // ER_ROW_IS_REFERENCED_2 (1451) — data induk masih dipakai
  // ------------------------------------------------------------------
  if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.errno === 1451) {
    if (lower.includes('fk_wali_kelas') || lower.includes('fk_jadwal_guru')) {
      return 'Data guru tidak dapat dihapus karena masih menjadi wali kelas atau masih memiliki jadwal mengajar. Pindahkan atau hapus data terkait terlebih dahulu.';
    }
    if (lower.includes('fk_kelas_siswa') || lower.includes('fk_jadwal_kelas')) {
      return 'Data kelas tidak dapat dihapus karena masih memiliki siswa atau jadwal pelajaran. Pindahkan atau hapus data terkait terlebih dahulu.';
    }
    if (lower.includes('fk_nilai_siswa')) {
      return 'Data siswa tidak dapat dihapus karena masih memiliki nilai akademik. Hapus nilai siswa tersebut terlebih dahulu.';
    }
    if (lower.includes('fk_nilai_mapel') || lower.includes('fk_jadwal_mapel')) {
      return 'Data mata pelajaran tidak dapat dihapus karena masih digunakan pada jadwal atau nilai akademik. Hapus data terkait terlebih dahulu.';
    }
    return 'Data tidak dapat dihapus karena masih digunakan pada data kelas, jadwal, nilai, atau data lain yang terkait. Hapus atau ubah data terkait terlebih dahulu.';
  }

  // ------------------------------------------------------------------
  // ER_NO_REFERENCED_ROW_2 (1452) — referensi tidak ditemukan
  // ------------------------------------------------------------------
  if (error.code === 'ER_NO_REFERENCED_ROW_2' || error.errno === 1452) {
    return 'Data referensi yang dipilih tidak ditemukan. Pastikan kelas, guru, mata pelajaran, atau siswa yang dipilih masih tersedia.';
  }

  // ------------------------------------------------------------------
  // Pelanggaran CHECK constraint nilai 0 - 100
  // ------------------------------------------------------------------
  if (error.errno === 3819 || error.errno === 4025 || error.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return 'Nilai tidak valid. Pastikan nilai tugas, UTS, dan UAS berada pada rentang 0 sampai 100.';
  }

  // ------------------------------------------------------------------
  // Validasi kolom
  // ------------------------------------------------------------------
  if (error.code === 'ER_BAD_NULL_ERROR' || error.errno === 1048) {
    return 'Ada kolom wajib yang belum diisi. Lengkapi seluruh data yang diperlukan.';
  }

  if (error.code === 'ER_DATA_TOO_LONG' || error.errno === 1406) {
    return 'Data yang dimasukkan terlalu panjang. Perpendek isian lalu coba lagi.';
  }

  if (error.code === 'ER_TRUNCATED_WRONG_VALUE' || error.code === 'ER_WRONG_VALUE' || error.errno === 1292) {
    return 'Format data tidak valid. Periksa kembali tanggal, jam, atau angka yang dimasukkan.';
  }

  if (error.code === 'ER_NO_DEFAULT_FOR_FIELD' || error.errno === 1364) {
    return 'Ada data wajib yang belum diisi. Lengkapi formulir lalu coba lagi.';
  }

  return null;
}

module.exports = { friendlySqlError };
