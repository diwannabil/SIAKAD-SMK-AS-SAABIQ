import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock,
  GraduationCap,
  MapPin,
  Plus,
  RefreshCw,
  School,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';
import PageLoader from '../../components/ui/Loader';
import Button from '../../components/ui/Button';
import { formatJam, todayLong } from '../../utils/format';

const QUICK_LINKS = [
  {
    to: '/operator/siswa',
    title: 'Data Siswa',
    description: 'Tambah, cari, dan kelola akun siswa',
    icon: UserRound,
  },
  {
    to: '/operator/guru',
    title: 'Data Guru',
    description: 'Kelola profil dan akun guru',
    icon: GraduationCap,
  },
  {
    to: '/operator/jadwal',
    title: 'Jadwal Pelajaran',
    description: 'Susun jadwal bebas bentrok',
    icon: CalendarDays,
  },
  {
    to: '/operator/kelas',
    title: 'Data Kelas',
    description: 'Atur wali kelas dan jurusan',
    icon: School,
  },
];

export default function OperatorDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/operator/stats');
      setData(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoader label="Menyiapkan ringkasan akademik..." />;

  if (error) {
    return (
      <div className="card flex flex-col items-center justify-center gap-4 p-12 text-center">
        <p className="max-w-md text-sm text-ink-600">{error}</p>
        <Button icon={RefreshCw} onClick={load}>
          Coba Lagi
        </Button>
      </div>
    );
  }

  const total = data?.total || {};
  const perKelas = data?.perKelas || [];
  const jadwalHariIni = data?.jadwalHariIni || [];
  const maxSiswa = Math.max(1, ...perKelas.map((item) => Number(item.jumlah_siswa) || 0));

  const handleRefresh = async () => {
    await load();
    toast.success('Ringkasan dashboard berhasil diperbarui.');
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Dashboard Utama"
        title="Ringkasan Akademik Sekolah"
        description="Pantau seluruh data akademik SMK AS-SAABIQ Singaparna dalam satu tampilan."
      >
        <Button variant="outline" icon={RefreshCw} onClick={handleRefresh} size="sm">
          Segarkan
        </Button>
        <Link
          to="/operator/siswa"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gold-400 px-3 text-xs font-semibold text-ink-950 shadow-gold transition hover:bg-gold-300"
        >
          <Plus className="h-4 w-4" />
          Tambah Siswa
        </Link>
      </PageHeader>

      {/* Hero */}
      <section className="relative mb-6 overflow-hidden rounded-3xl bg-ink-950 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/20 bg-gold-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-300">
              <Sparkles className="h-3 w-3" />
              {todayLong()}
            </span>
            <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              Assalamu&apos;alaikum, <span className="text-gold-400">{user?.nama_lengkap}</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-300">
              Seluruh administrasi akademik sekolah siap dikelola dari sini. Pastikan data master,
              jadwal, dan nilai selalu diperbarui.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to="/operator/jadwal"
                className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 text-xs font-bold text-ink-950 transition hover:bg-gold-300"
              >
                <CalendarDays className="h-4 w-4" />
                Kelola Jadwal
              </Link>
              <Link
                to="/operator/siswa"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <Users className="h-4 w-4 text-gold-400" />
                Kelola Siswa
              </Link>
            </div>
          </div>

          <div className="grid w-full max-w-sm grid-cols-2 gap-3 lg:w-auto">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                Jadwal Hari Ini
              </p>
              <p className="mt-1 text-2xl font-extrabold text-gold-400">{jadwalHariIni.length}</p>
              <p className="mt-0.5 text-[11px] text-ink-400">sesi pelajaran</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                Total Kelas
              </p>
              <p className="mt-1 text-2xl font-extrabold text-gold-400">{total.kelas ?? 0}</p>
              <p className="mt-0.5 text-[11px] text-ink-400">rombel aktif</p>
            </div>
            <div className="col-span-2 flex items-center gap-3 rounded-2xl border border-gold-400/20 bg-gold-400/[0.08] p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400/15 text-gold-300">
                <School className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-white">5 Kompetensi Keahlian</p>
                <p className="text-[10px] text-ink-400">PPLG, TJKT, MPLB, AKL, TO</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatCard icon={UserRound} label="Total Siswa" value={total.siswa} hint="siswa terdaftar" />
        <StatCard icon={GraduationCap} label="Total Guru" value={total.guru} hint="guru aktif" accent="dark" />
        <StatCard icon={School} label="Total Kelas" value={total.kelas} hint="rombel" accent="green" />
        <StatCard icon={BookOpen} label="Mata Pelajaran" value={total.mapel} hint="mapel" accent="blue" />
        <StatCard
          icon={CalendarDays}
          label="Jadwal Aktif"
          value={total.jadwal}
          hint="sesi per minggu"
          accent="red"
        />
      </section>

      <section className="mb-6 grid gap-4 lg:grid-cols-3">
        {/* Jadwal hari ini */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <div>
              <h3 className="section-title">Jadwal Hari Ini</h3>
              <p className="mt-0.5 text-xs text-ink-400">
                {data?.hari} &middot; {jadwalHariIni.length} sesi pelajaran
              </p>
            </div>
            <Link
              to="/operator/jadwal"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-700 transition hover:text-gold-800"
            >
              Lihat semua
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {jadwalHariIni.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Tidak ada jadwal hari ini"
              description={`Belum ada sesi pelajaran yang dijadwalkan pada hari ${data?.hari}.`}
            />
          ) : (
            <div className="divide-y divide-ink-100/80">
              {jadwalHariIni.map((item) => (
                <div
                  key={item.id_jadwal}
                  className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-gold-50/40"
                >
                  <div className="flex w-[74px] shrink-0 flex-col items-center rounded-xl border border-gold-200 bg-gold-50 px-2 py-2 text-center">
                    <span className="text-[13px] font-extrabold text-ink-900">
                      {formatJam(item.jam_mulai)}
                    </span>
                    <span className="text-[10px] font-medium text-gold-700">
                      s.d. {formatJam(item.jam_selesai)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink-900">{item.nama_mapel}</p>
                    <p className="mt-0.5 truncate text-[11px] text-ink-500">
                      {item.tingkat} {item.nama_jurusan} &middot; {item.nama_guru}
                    </p>
                  </div>
                  <div className="hidden shrink-0 items-center gap-1.5 text-[11px] text-ink-400 sm:flex">
                    <MapPin className="h-3.5 w-3.5 text-gold-500" />
                    {item.ruangan || '-'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sebaran siswa */}
        <div className="card">
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <div>
              <h3 className="section-title">Sebaran Siswa</h3>
              <p className="mt-0.5 text-xs text-ink-400">Per kelas &amp; jurusan</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-50 text-gold-600">
              <Users className="h-4 w-4" />
            </span>
          </div>

          <div className="space-y-4 p-5">
            {perKelas.length === 0 ? (
              <p className="text-xs text-ink-400">Belum ada data kelas.</p>
            ) : (
              perKelas.map((item) => {
                const count = Number(item.jumlah_siswa) || 0;
                return (
                  <div key={item.id_kelas}>
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-ink-700">
                        {item.tingkat} {item.nama_jurusan}
                      </span>
                      <span className="font-semibold text-ink-400">{count} siswa</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-all duration-700"
                        style={{ width: `${Math.max(count ? 8 : 0, (count / maxSiswa) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-ink-100 px-5 py-3.5">
            <Link
              to="/operator/siswa"
              className="flex items-center justify-between text-[11px] font-bold text-ink-500 transition hover:text-gold-700"
            >
              Kelola seluruh data siswa
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Akses cepat */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <Clock className="h-4 w-4 text-gold-600" />
          <h3 className="text-sm font-bold text-ink-800">Akses Cepat</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map(({ to, title, description, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="card group flex items-center gap-3 p-4 transition-all hover:-translate-y-0.5 hover:border-gold-200 hover:shadow-lift"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-600 transition group-hover:bg-gold-400 group-hover:text-ink-950">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold text-ink-900">{title}</p>
                <p className="mt-0.5 truncate text-[11px] text-ink-400">{description}</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-300 transition group-hover:text-gold-600" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
