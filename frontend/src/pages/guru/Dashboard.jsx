import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  School,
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
import Badge from '../../components/ui/Badge';
import { formatJam, initials, todayLong } from '../../utils/format';

export default function GuruDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/guru/dashboard');
      setData(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <PageLoader label="Menyiapkan ruang mengajar..." />;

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

  const guru = data?.guru;
  const ringkasan = data?.ringkasan || {};
  const jadwalHariIni = data?.jadwalHariIni || [];

  const handleRefresh = async () => {
    await load();
    toast.success('Dashboard berhasil diperbarui.');
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Ruang Mengajar"
        title="Dashboard Guru"
        description="Ringkasan jadwal mengajar, kelas yang diampu, dan aktivitas hari ini."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={handleRefresh}>
          Segarkan
        </Button>
        <Button
          icon={ClipboardList}
          size="sm"
          onClick={() => (window.location.href = '/guru/nilai')}
        >
          Input Nilai
        </Button>
      </PageHeader>

      <section className="relative mb-6 overflow-hidden rounded-3xl bg-ink-950 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:items-center">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gold-400 text-xl font-extrabold text-ink-950 shadow-gold sm:h-20 sm:w-20 sm:text-2xl">
              {initials(guru?.nama_guru || user?.nama_lengkap)}
            </span>
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/20 bg-gold-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gold-300">
                <GraduationCap className="h-3 w-3" />
                {data?.hari || todayLong()}
              </span>
              <h2 className="mt-2 text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
                Assalamu&apos;alaikum, <span className="text-gold-400">{guru?.nama_guru}</span>
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-400">
                <span className="font-mono">NUPTK {guru?.NUPTK}</span>
                <span className="font-mono">@{guru?.username}</span>
                {data?.waliKelas ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/15 px-2 py-0.5 font-semibold text-gold-300">
                    <School className="h-3 w-3" />
                    Wali Kelas {data.waliKelas.tingkat} {data.waliKelas.nama_jurusan}
                  </span>
                ) : (
                  <span className="text-ink-500">Bukan wali kelas</span>
                )}
              </div>
            </div>
          </div>

          <div className="grid w-full max-w-sm grid-cols-2 gap-3 lg:w-auto">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                Sesi Hari Ini
              </p>
              <p className="mt-1 text-2xl font-extrabold text-gold-400">{jadwalHariIni.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                Kelas Diampu
              </p>
              <p className="mt-1 text-2xl font-extrabold text-gold-400">{ringkasan.total_kelas || 0}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={CalendarDays}
          label="Jadwal Mingguan"
          value={ringkasan.total_jadwal || 0}
          hint="sesi mengajar"
        />
        <StatCard
          icon={School}
          label="Kelas Diampu"
          value={ringkasan.total_kelas || 0}
          hint="kelas berbeda"
          accent="dark"
        />
        <StatCard
          icon={Users}
          label="Siswa Diajar"
          value={ringkasan.total_siswa || 0}
          hint="siswa"
          accent="green"
        />
        <StatCard
          icon={BookOpen}
          label="Kelas & Mapel"
          value={ringkasan.total_kelas_mapel || 0}
          hint="kombinasi mengajar"
          accent="blue"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <div>
              <h3 className="section-title">Jadwal Mengajar Hari Ini</h3>
              <p className="mt-0.5 text-xs text-ink-400">
                {data?.hari} &middot; {jadwalHariIni.length} sesi
              </p>
            </div>
            <Link
              to="/guru/jadwal"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-700 transition hover:text-gold-800"
            >
              Jadwal lengkap
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {jadwalHariIni.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Tidak ada jadwal hari ini"
              description={`Anda tidak memiliki jadwal mengajar pada hari ${data?.hari}.`}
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
                      Kelas {item.tingkat} {item.nama_jurusan} &middot; {item.kode_mapel}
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

        <div className="space-y-4">
          <div className="card p-5">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-50 text-gold-600">
                <GraduationCap className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-bold text-ink-900">Profil Singkat</h3>
            </div>
            <div className="space-y-3 text-[12px]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Nama</p>
                <p className="font-semibold text-ink-800">{guru?.nama_guru}</p>
              </div>
              <div className="flex items-start gap-2 text-ink-600">
                <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300" />
                <span>{guru?.no_telepon || '-'}</span>
              </div>
              <div className="flex items-start gap-2 text-ink-600">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300" />
                <span className="break-all">{guru?.email || '-'}</span>
              </div>
              <div className="flex items-start gap-2 text-ink-600">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300" />
                <span>{guru?.alamat || '-'}</span>
              </div>
              <div className="border-t border-ink-100 pt-3">
                <Badge tone={data?.waliKelas ? 'gold' : 'gray'}>
                  {data?.waliKelas
                    ? `Wali Kelas ${data.waliKelas.tingkat} ${data.waliKelas.nama_jurusan}`
                    : 'Bukan wali kelas'}
                </Badge>
              </div>
            </div>
          </div>

          <Link
            to="/guru/nilai"
            className="group flex items-center gap-3 rounded-2xl bg-gold-400 p-4 shadow-gold transition hover:bg-gold-300"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-gold-300">
              <ClipboardList className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-[13px] font-extrabold text-ink-950">Input Nilai Siswa</p>
              <p className="text-[11px] font-medium text-ink-800/70">
                Nilai akhir dihitung otomatis
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-ink-950 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      <div className="mt-4 flex items-center gap-2 text-[11px] text-ink-400">
        <Clock className="h-3.5 w-3.5 text-gold-500" />
        Data ditampilkan berdasarkan jadwal yang terdaftar untuk akun guru Anda.
      </div>
    </div>
  );
}
