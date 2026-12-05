import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  School,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useAuth, dashboardPath } from '../context/AuthContext';
import { initials } from '../utils/format';

const MENUS = {
  Operator: [
    { label: 'Dashboard', to: '/operator/dashboard', icon: LayoutDashboard },
    { label: 'Akun Pengguna', to: '/operator/users', icon: Users },
    { label: 'Data Guru', to: '/operator/guru', icon: GraduationCap },
    { label: 'Mata Pelajaran', to: '/operator/mapel', icon: BookOpen },
    { label: 'Data Kelas', to: '/operator/kelas', icon: School },
    { label: 'Data Siswa', to: '/operator/siswa', icon: UserRound },
    { label: 'Jadwal Pelajaran', to: '/operator/jadwal', icon: CalendarDays },
  ],
  Guru: [
    { label: 'Dashboard', to: '/guru/dashboard', icon: LayoutDashboard },
    { label: 'Jadwal Mengajar', to: '/guru/jadwal', icon: CalendarDays },
    { label: 'Input Nilai', to: '/guru/nilai', icon: ClipboardList },
  ],
  Siswa: [
    { label: 'Dashboard', to: '/siswa/dashboard', icon: LayoutDashboard },
    { label: 'Jadwal Kelas', to: '/siswa/jadwal', icon: CalendarDays },
    { label: 'Transkrip Nilai', to: '/siswa/nilai', icon: FileText },
  ],
};

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const items = MENUS[user?.role] || [];

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col overflow-hidden bg-ink-950 transition-transform duration-300 ease-out lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 rounded-full bg-gold-400/10 blur-3xl" />

        <div className="relative flex items-center gap-3 border-b border-white/10 px-5 py-[18px]">
          <Link to={dashboardPath(user?.role)} className="shrink-0" onClick={onClose}>
            <img
              src="/logo-assaabiq.jpg"
              alt="Logo SMK AS-SAABIQ Singaparna"
              className="h-12 w-12 rounded-xl object-cover ring-2 ring-gold-400/70"
            />
          </Link>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-gold-400">
              SIAKAD
            </p>
            <p className="truncate text-[13px] font-bold leading-tight text-white">SMK AS-SAABIQ</p>
            <p className="truncate text-[10px] font-medium tracking-wide text-ink-400">
              SINGAPARNA
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-lg p-1.5 text-ink-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3.5 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-600">
            Menu {user?.role || ''}
          </p>
          <nav className="space-y-1">
            {items.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-2 flex items-center gap-2 text-gold-400">
              <ShieldCheck className="h-4 w-4" />
              <p className="text-[11px] font-bold uppercase tracking-wide">Akses {user?.role}</p>
            </div>
            <p className="text-[11px] leading-relaxed text-ink-400">
              {user?.role === 'Operator' &&
                'Kelola seluruh data master akademik, akun, kelas, dan jadwal sekolah.'}
              {user?.role === 'Guru' &&
                'Lihat jadwal mengajar dan kelola nilai siswa pada mata pelajaran yang Anda ampu.'}
              {user?.role === 'Siswa' &&
                'Lihat biodata, jadwal kelas, dan transkrip nilai akademik Anda.'}
            </p>
          </div>
        </div>

        <div className="relative border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-400 text-sm font-extrabold text-ink-950">
              {initials(user?.nama_lengkap)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">{user?.nama_lengkap}</p>
              <p className="truncate text-[11px] text-ink-400">
                {user?.role} &middot; {user?.username}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg p-2 text-ink-400 transition hover:bg-red-500/10 hover:text-red-400"
              title="Keluar"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 px-2 text-center text-[10px] tracking-wide text-ink-600">
            &copy; {year} SMK AS-SAABIQ Singaparna
          </p>
        </div>
      </aside>
    </>
  );
}
