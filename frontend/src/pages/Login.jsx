import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useAuth, dashboardPath } from '../context/AuthContext';
import { getErrorMessage } from '../api/axiosInstance';
import Button from '../components/ui/Button';

const DEMO_ACCOUNTS = [
  { label: 'Operator', username: 'admin_siakad', icon: ShieldCheck },
  { label: 'Guru', username: 'guru_ahmad', icon: GraduationCap },
  { label: 'Siswa', username: '24251001', icon: UserRound },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) navigate(dashboardPath(user.role), { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const logged = await login(username.trim(), password);
      navigate(dashboardPath(logged.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Login gagal. Periksa username dan password Anda.'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (account) => {
    setUsername(account.username);
    setPassword('password');
    setError('');
  };

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Panel kiri — identitas sekolah */}
      <section className="relative hidden w-[52%] flex-col justify-between overflow-hidden bg-ink-950 p-10 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-gold-300/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-ink-950 to-transparent" />

        <div className="relative flex items-center gap-4">
          <img
            src="/logo-assaabiq.jpg"
            alt="Logo SMK AS-SAABIQ Singaparna"
            className="h-16 w-16 rounded-2xl object-cover ring-2 ring-gold-400/60"
          />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.32em] text-gold-400">
              SIAKAD
            </p>
            <p className="text-lg font-extrabold leading-tight text-white">SMK AS-SAABIQ</p>
            <p className="text-[11px] font-medium tracking-[0.18em] text-ink-400">SINGAPARNA</p>
          </div>
        </div>

        <div className="relative max-w-xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-400/20 bg-gold-400/10 px-3.5 py-1.5 text-[11px] font-semibold text-gold-300">
            <Sparkles className="h-3.5 w-3.5" />
            Sistem Informasi Akademik Terpadu
          </span>
          <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-white xl:text-[44px]">
            Satu sistem untuk seluruh <span className="text-gold-400">administrasi akademik</span>{' '}
            sekolah.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-400">
            Kelola data guru, siswa, kelas, mata pelajaran, jadwal, hingga nilai akademik dalam satu
            aplikasi yang rapi, cepat, dan mudah digunakan.
          </p>

          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {[
              { icon: ShieldCheck, text: 'Akses multi-user dengan hak akses berjenjang' },
              { icon: CalendarDays, text: 'Penjadwalan pelajaran anti-bentrok' },
              { icon: BookOpenCheck, text: 'Input nilai otomatis terhitung' },
              { icon: GraduationCap, text: 'Transkrip nilai siap cetak' },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold-400/15 text-gold-400">
                  <Icon className="h-4 w-4" />
                </span>
                <p className="pt-0.5 text-[11px] font-medium leading-snug text-ink-300">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-[11px] text-ink-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-500" />
          Jl. Raya Timur Borolong No. 175, Singaparna, Kab. Tasikmalaya
        </div>
      </section>

      {/* Panel kanan — formulir login */}
      <section className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="pointer-events-none absolute right-0 top-0 h-56 w-56 rounded-bl-full bg-gold-200/30 blur-2xl" />
        <div className="relative w-full max-w-[420px] animate-fade-up">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img
              src="/logo-assaabiq.jpg"
              alt="Logo SMK AS-SAABIQ"
              className="h-12 w-12 rounded-xl object-cover ring-2 ring-gold-400/40"
            />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-gold-600">
                SIAKAD
              </p>
              <p className="text-base font-extrabold leading-tight text-ink-900">SMK AS-SAABIQ</p>
              <p className="text-[10px] font-medium tracking-[0.14em] text-ink-400">SINGAPARNA</p>
            </div>
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-600">
            Selamat Datang Kembali
          </p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-ink-900">Masuk ke SIAKAD</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            Gunakan username dan password yang diberikan oleh Operator sekolah.
          </p>

          {error ? (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium leading-relaxed text-red-700">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="label">
                Username
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Masukkan username"
                  className="input-base h-12 pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Masukkan password"
                  className="input-base h-12 pl-10 pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-800"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="mt-2 w-full justify-between px-5"
            >
              <span>Masuk Sekarang</span>
              {!loading ? <ArrowRight className="h-4 w-4" /> : null}
            </Button>
          </form>

          <div className="mt-8 rounded-2xl border border-ink-100 bg-white p-4 shadow-soft">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
              Akun demo (password: <span className="text-gold-700">password</span>)
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map(({ label, username: demoUsername, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => fillDemo({ username: demoUsername })}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-ink-100 px-2 py-2.5 text-[11px] font-semibold text-ink-600 transition hover:border-gold-300 hover:bg-gold-50 hover:text-ink-900"
                >
                  <Icon className="h-4 w-4 text-gold-600" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-ink-400">
            &copy; {new Date().getFullYear()} SMK AS-SAABIQ Singaparna.
            <br />
            Sistem Informasi Akademik &mdash; semua data akademik terpusat.
          </p>
        </div>
      </section>
    </div>
  );
}
