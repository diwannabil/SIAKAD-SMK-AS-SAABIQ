import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Clock,
  MapPin,
  RefreshCw,
  School,
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/axiosInstance';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import PageLoader from '../../components/ui/Loader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { HARI, formatJam, namaKelas, sortByHari } from '../../utils/format';

const HARI_TONE = {
  Senin: 'gold',
  Selasa: 'blue',
  Rabu: 'green',
  Kamis: 'purple',
  Jumat: 'dark',
  Sabtu: 'red',
};

export default function JadwalMengajar() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hariFilter, setHariFilter] = useState('Semua');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/guru/jadwal');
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

  const jadwal = useMemo(() => {
    const list = sortByHari(data?.jadwal || []);
    return hariFilter === 'Semua' ? list : list.filter((item) => item.hari === hariFilter);
  }, [data, hariFilter]);

  const grouped = useMemo(() => {
    return HARI.map((hari) => ({
      hari,
      items: jadwal.filter((item) => item.hari === hari),
    })).filter((group) => group.items.length > 0);
  }, [jadwal]);

  const totalJam = jadwal.reduce((total, item) => {
    const [h1, m1] = String(item.jam_mulai).split(':').map(Number);
    const [h2, m2] = String(item.jam_selesai).split(':').map(Number);
    return total + Math.max(0, h2 * 60 + m2 - (h1 * 60 + m1)) / 60;
  }, 0);

  const handleRefresh = async () => {
    await load();
    toast.success('Jadwal mengajar berhasil diperbarui.');
  };

  if (loading) return <PageLoader label="Memuat jadwal mengajar..." />;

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

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Ruang Mengajar"
        title="Jadwal Mengajar"
        description={`Jadwal mengajar ${data?.guru?.nama_guru || ''} pada semester berjalan.`}
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={handleRefresh}>
          Segarkan
        </Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
            <CalendarDays className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Total Sesi</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">{jadwal.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Clock className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Total Jam</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {totalJam.toFixed(1)}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <School className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Kelas</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {new Set(jadwal.map((item) => item.id_kelas)).size}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <BookOpen className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Mapel</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {new Set(jadwal.map((item) => item.id_mapel)).size}
            </p>
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {['Semua', ...HARI].map((hari) => (
          <button
            key={hari}
            type="button"
            onClick={() => setHariFilter(hari)}
            className={`rounded-full px-3.5 py-2 text-[11px] font-bold transition ${
              hariFilter === hari
                ? 'bg-ink-900 text-gold-300'
                : 'border border-ink-200 bg-white text-ink-500 hover:border-gold-300 hover:text-ink-800'
            }`}
          >
            {hari}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarDays}
            title="Belum ada jadwal mengajar"
            description={
              hariFilter !== 'Semua'
                ? `Tidak ada jadwal mengajar pada hari ${hariFilter}.`
                : 'Anda belum memiliki jadwal mengajar. Hubungi Operator sekolah untuk penjadwalan.'
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <div key={group.hari} className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-ink-100 bg-ink-50/40 px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <Badge tone={HARI_TONE[group.hari] || 'gray'}>{group.hari}</Badge>
                  <span className="text-[11px] font-medium text-ink-400">
                    {group.items.length} sesi pelajaran
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wide text-ink-300">
                  {group.items.reduce((total, item) => {
                    const [h1, m1] = String(item.jam_mulai).split(':').map(Number);
                    const [h2, m2] = String(item.jam_selesai).split(':').map(Number);
                    return total + Math.max(0, h2 * 60 + m2 - (h1 * 60 + m1));
                  }, 0) / 60}{' '}
                  jam
                </span>
              </div>

              <div className="divide-y divide-ink-100/80">
                {group.items.map((item) => (
                  <div
                    key={item.id_jadwal}
                    className="flex flex-col gap-3 px-5 py-4 transition hover:bg-gold-50/30 sm:flex-row sm:items-center"
                  >
                    <div className="flex w-full shrink-0 items-center justify-between gap-3 rounded-xl border border-gold-200 bg-gold-50 px-3 py-2 sm:w-[150px] sm:flex-col sm:items-start sm:justify-center">
                      <span className="text-[13px] font-extrabold text-ink-900">
                        {formatJam(item.jam_mulai)} — {formatJam(item.jam_selesai)}
                      </span>
                      <span className="text-[10px] font-semibold text-gold-700">WIB</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink-900">{item.nama_mapel}</p>
                        <span className="rounded-md bg-ink-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold-300">
                          {item.kode_mapel}
                        </span>
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-500">
                        <span className="inline-flex items-center gap-1">
                          <School className="h-3 w-3 text-ink-300" />
                          Kelas {namaKelas(item)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-ink-300" />
                          {item.ruangan || '-'}
                        </span>
                      </p>
                    </div>

                    <div className="shrink-0">
                      <Badge tone="gold">{namaKelas(item)}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
