import { CalendarDays, LogOut, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initials, todayLong } from '../utils/format';

const PAGE_INFO = {
  '/operator/dashboard': { title: 'Dashboard Operator', eyebrow: 'Ringkasan Akademik' },
  '/operator/users': { title: 'Akun Pengguna', eyebrow: 'Manajemen Akses' },
  '/operator/guru': { title: 'Data Guru', eyebrow: 'Data Master' },
  '/operator/mapel': { title: 'Mata Pelajaran', eyebrow: 'Data Master' },
  '/operator/kelas': { title: 'Data Kelas', eyebrow: 'Data Master' },
  '/operator/siswa': { title: 'Data Siswa', eyebrow: 'Data Master' },
  '/operator/jadwal': { title: 'Jadwal Pelajaran', eyebrow: 'Penjadwalan' },
  '/guru/dashboard': { title: 'Dashboard Guru', eyebrow: 'Ruang Mengajar' },
  '/guru/jadwal': { title: 'Jadwal Mengajar', eyebrow: 'Ruang Mengajar' },
  '/guru/nilai': { title: 'Input Nilai', eyebrow: 'Penilaian Akademik' },
  '/siswa/dashboard': { title: 'Dashboard Siswa', eyebrow: 'Ruang Belajar' },
  '/siswa/jadwal': { title: 'Jadwal Kelas', eyebrow: 'Ruang Belajar' },
  '/siswa/nilai': { title: 'Transkrip Nilai', eyebrow: 'Hasil Akademik' },
};

export default function Navbar({ onMenu }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const info = PAGE_INFO[location.pathname] || { title: 'SIAKAD', eyebrow: 'SMK AS-SAABIQ' };

  return (
    <header className="sticky top-0 z-30 border-b border-ink-100/80 bg-cream/85 backdrop-blur-xl">
      <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenu}
            className="rounded-xl border border-ink-200 bg-white p-2 text-ink-600 shadow-sm transition hover:border-gold-300 hover:text-ink-900 lg:hidden"
            aria-label="Buka menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-600">
              {info.eyebrow}
            </p>
            <h2 className="truncate text-lg font-extrabold tracking-tight text-ink-900">
              {info.title}
            </h2>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-ink-200/70 bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-500 md:inline-flex">
            <CalendarDays className="h-3.5 w-3.5 text-gold-500" />
            {todayLong()}
          </span>

          <span className="hidden h-8 w-px bg-ink-200 sm:block" />

          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-[11px] font-extrabold text-gold-300 ring-2 ring-gold-200">
              {initials(user?.nama_lengkap)}
            </span>
            <div className="hidden text-left sm:block">
              <p className="max-w-[170px] truncate text-[12px] font-bold leading-tight text-ink-900">
                {user?.nama_lengkap}
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                {user?.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="rounded-xl border border-ink-200 bg-white p-2 text-ink-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            title="Keluar dari akun"
            aria-label="Keluar dari akun"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
