const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const HARI_ORDER_SQL = "FIELD(j.hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu')";
const SEMESTER = ['Ganjil', 'Genap'];
const ROLE = ['Operator', 'Guru', 'Siswa'];
const STATUS_AKUN = ['Aktif', 'Nonaktif'];

const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function hariSekarang() {
  return NAMA_HARI[new Date().getDay()];
}

function predikat(nilai) {
  const n = Number(nilai);
  if (Number.isNaN(n)) return '-';
  if (n >= 85) return 'A';
  if (n >= 75) return 'B';
  if (n >= 65) return 'C';
  return 'D';
}

module.exports = {
  HARI,
  HARI_ORDER_SQL,
  SEMESTER,
  ROLE,
  STATUS_AKUN,
  hariSekarang,
  predikat,
};
