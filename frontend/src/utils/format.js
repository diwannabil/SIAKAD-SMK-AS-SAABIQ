export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const SEMESTER = ['Ganjil', 'Genap'];
export const TAHUN_AJARAN = ['2024/2025', '2025/2026', '2026/2027'];
export const JURUSAN = ['PPLG', 'TJKT', 'MPLB', 'AKL', 'TO'];
export const JENIS_KELAMIN = { L: 'Laki-laki', P: 'Perempuan' };
export const ROLE_LABEL = { Operator: 'Operator', Guru: 'Guru', Siswa: 'Siswa' };

const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function hariIni() {
  return NAMA_HARI[new Date().getDay()];
}

export function todayLong() {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatJam(value) {
  if (!value) return '-';
  return String(value).slice(0, 5).replace(':', '.');
}

export function formatTanggal(value) {
  if (!value) return '-';
  const raw = String(value).slice(0, 10);
  const parts = raw.split('-');
  if (parts.length !== 3) return value;
  const [year, month, day] = parts.map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatTanggalSingkat(value) {
  if (!value) return '-';
  const raw = String(value).slice(0, 10);
  const parts = raw.split('-');
  if (parts.length !== 3) return value;
  const [year, month, day] = parts.map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function namaKelas(kelas) {
  if (!kelas) return '-';
  return `${kelas.tingkat ?? ''} ${kelas.nama_jurusan ?? ''}`.trim() || '-';
}

export function initials(name) {
  if (!name) return '?';
  const clean = String(name)
    .replace(/,.*$/, '')
    .replace(/[^\p{L}\s]/gu, ' ')
    .trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function predikat(nilai) {
  if (nilai === null || nilai === undefined || nilai === '') {
    return { huruf: '-', label: 'Belum dinilai', tone: 'gray' };
  }
  const number = Number(nilai);
  if (Number.isNaN(number)) return { huruf: '-', label: 'Belum dinilai', tone: 'gray' };
  if (number >= 85) return { huruf: 'A', label: 'Sangat Baik', tone: 'green' };
  if (number >= 75) return { huruf: 'B', label: 'Baik', tone: 'blue' };
  if (number >= 65) return { huruf: 'C', label: 'Cukup', tone: 'gold' };
  return { huruf: 'D', label: 'Perlu Bimbingan', tone: 'red' };
}

export function hitungNilaiAkhir(tugas, uts, uas) {
  if ([tugas, uts, uas].some((value) => value === '' || value === null || value === undefined)) {
    return null;
  }
  const numbers = [tugas, uts, uas].map(Number);
  if (numbers.some((value) => Number.isNaN(value))) return null;
  if (numbers.some((value) => value < 0 || value > 100)) return null;
  return Math.round((numbers[0] * 0.3 + numbers[1] * 0.3 + numbers[2] * 0.4) * 100) / 100;
}

export function formatNilai(value) {
  if (value === null || value === undefined || value === '') return '-';
  const number = Number(value);
  if (Number.isNaN(number)) return '-';
  return Number.isInteger(number) ? String(number) : number.toFixed(2);
}

export function formatRataRata(value) {
  if (value === null || value === undefined || value === '') return '-';
  const number = Number(value);
  if (Number.isNaN(number)) return '-';
  return number.toFixed(2);
}

export function generateUsername(nama) {
  if (!nama) return '';
  return (
    'guru.' +
    String(nama)
      .toLowerCase()
      .replace(/,.*$/, '')
      .replace(/[^a-z0-9\s]/g, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .join('.')
  );
}

export function sortByHari(items) {
  const order = Object.fromEntries(HARI.map((hari, index) => [hari, index]));
  return [...items].sort((a, b) => {
    const dayA = order[a.hari] ?? 99;
    const dayB = order[b.hari] ?? 99;
    if (dayA !== dayB) return dayA - dayB;
    return String(a.jam_mulai || '').localeCompare(String(b.jam_mulai || ''));
  });
}
