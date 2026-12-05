import { useEffect, useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import {
  Award,
  BookOpen,
  FileText,
  Printer,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/axiosInstance';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import PageLoader, { TableLoader } from '../../components/ui/Loader';
import { Select } from '../../components/ui/Field';
import TranskripPrint from '../../components/TranskripPrint';
import {
  SEMESTER,
  TAHUN_AJARAN,
  formatNilai,
  formatRataRata,
  formatTanggal,
  namaKelas,
  predikat,
} from '../../utils/format';

export default function TranskripNilai() {
  const toast = useToast();
  const printRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [nilai, setNilai] = useState([]);
  const [rataRata, setRataRata] = useState(null);
  const [predikatRata, setPredikatRata] = useState(null);
  const [filterTersedia, setFilterTersedia] = useState([]);
  const [semester, setSemester] = useState('Ganjil');
  const [tahun, setTahun] = useState('2025/2026');

  const [initializing, setInitializing] = useState(true);
  const [nilaiLoading, setNilaiLoading] = useState(false);
  const [error, setError] = useState('');
  const [printOpen, setPrintOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      setInitializing(true);
      setError('');
      try {
        const { data } = await api.get('/siswa/nilai');
        if (cancelled) return;

        setProfile(data.siswa);
        const options = data.filter_tersedia || [];
        setFilterTersedia(options);

        if (options.length > 0) {
          const first = options[0];
          setSemester(first.semester);
          setTahun(first.tahun_ajaran);

          const filtered = await api.get('/siswa/nilai', {
            params: { semester: first.semester, tahun_ajaran: first.tahun_ajaran },
          });
          if (cancelled) return;
          setProfile(filtered.data.siswa);
          setNilai(filtered.data.nilai || []);
          setRataRata(filtered.data.rata_rata);
          setPredikatRata(filtered.data.predikat_rata_rata);
        } else {
          setNilai([]);
          setRataRata(null);
          setPredikatRata(null);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setInitializing(false);
      }
    };

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const tahunOptions = useMemo(() => {
    const list = [...new Set(filterTersedia.map((item) => item.tahun_ajaran))];
    return list.length > 0 ? list : TAHUN_AJARAN;
  }, [filterTersedia]);

  const semesterOptions = useMemo(() => {
    const list = [...new Set(filterTersedia.map((item) => item.semester))];
    return list.length > 0 ? list : SEMESTER;
  }, [filterTersedia]);

  const applyFilter = async (nextSemester, nextTahun) => {
    setSemester(nextSemester);
    setTahun(nextTahun);
    setNilaiLoading(true);
    setError('');
    try {
      const { data } = await api.get('/siswa/nilai', {
        params: { semester: nextSemester, tahun_ajaran: nextTahun },
      });
      setProfile(data.siswa);
      setNilai(data.nilai || []);
      setRataRata(data.rata_rata);
      setPredikatRata(data.predikat_rata_rata);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setNilaiLoading(false);
    }
  };

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `Transkrip-${profile?.NIS || 'Siswa'}-${semester}-${tahun.replace('/', '-')}`,
  });

  const rataPredikat = predikat(predikatRata ?? rataRata);

  if (initializing) return <PageLoader label="Memuat transkrip nilai..." />;

  if (error) {
    return (
      <div className="card flex flex-col items-center justify-center gap-4 p-12 text-center">
        <p className="max-w-md text-sm text-ink-600">{error}</p>
        <Button icon={RefreshCw} onClick={() => window.location.reload()}>
          Muat Ulang
        </Button>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Hasil Akademik"
        title="Transkrip Nilai"
        description="Rekap nilai per mata pelajaran beserta predikat dan rata-rata keseluruhan."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={() => applyFilter(semester, tahun)}>
          Segarkan
        </Button>
        <Button
          icon={Printer}
          size="sm"
          onClick={() => setPrintOpen(true)}
          disabled={nilai.length === 0}
        >
          Cetak Transkrip Nilai
        </Button>
      </PageHeader>

      {/* Identitas + filter */}
      <div className="card mb-4 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-gold-800">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-ink-900">{profile?.nama_siswa}</p>
              <p className="mt-0.5 text-[11px] text-ink-500">
                NIS {profile?.NIS} &middot; NISN {profile?.NISN} &middot; Kelas{' '}
                {namaKelas(profile)}
              </p>
              <p className="text-[11px] text-ink-400">
                Wali Kelas: {profile?.nama_wali_kelas || '-'}
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-3 lg:w-auto lg:min-w-[340px]">
            <Select
              label="Semester"
              value={semester}
              onChange={(event) => applyFilter(event.target.value, tahun)}
              options={semesterOptions}
              disabled={nilaiLoading}
            />
            <Select
              label="Tahun Ajaran"
              value={tahun}
              onChange={(event) => applyFilter(semester, event.target.value)}
              options={tahunOptions}
              disabled={nilaiLoading}
            />
          </div>
        </div>
      </div>

      {/* Ringkasan */}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Rata-rata</p>
          <p className="mt-1 text-2xl font-extrabold text-ink-900">{formatRataRata(rataRata)}</p>
          <p className="mt-0.5 text-[10px] text-ink-400">dari {nilai.length} mata pelajaran</p>
        </div>
        <div className="card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Predikat</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-ink-900">{rataPredikat.huruf}</p>
            <Badge tone={rataPredikat.tone}>{rataPredikat.label}</Badge>
          </div>
          <p className="mt-0.5 text-[10px] text-ink-400">predikat rata-rata</p>
        </div>
        <div className="card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
            Mata Pelajaran
          </p>
          <p className="mt-1 text-2xl font-extrabold text-ink-900">{nilai.length}</p>
          <p className="mt-0.5 text-[10px] text-ink-400">dinilai pada periode ini</p>
        </div>
        <div className="card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Periode</p>
          <p className="mt-1 text-lg font-extrabold text-ink-900">{semester}</p>
          <p className="mt-0.5 text-[10px] text-ink-400">{tahun}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 px-5 py-4">
          <div>
            <h3 className="section-title">Rekap Nilai Akademik</h3>
            <p className="mt-0.5 text-xs text-ink-400">
              Semester {semester} &middot; Tahun Ajaran {tahun}
            </p>
          </div>
          <Badge tone="gold">
            <Award className="h-3 w-3" />
            Nilai Akhir = 30% Tugas + 30% UTS + 40% UAS
          </Badge>
        </div>

        {nilaiLoading ? (
          <TableLoader rows={5} />
        ) : nilai.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Belum ada nilai pada periode ini"
            description="Nilai akan muncul setelah guru menginput nilai tugas, UTS, dan UAS untuk semester dan tahun ajaran yang dipilih."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead className="bg-ink-50/70">
                <tr>
                  <th className="table-th w-12 text-center">No</th>
                  <th className="table-th">Kode</th>
                  <th className="table-th">Mata Pelajaran</th>
                  <th className="table-th text-center">Tugas</th>
                  <th className="table-th text-center">UTS</th>
                  <th className="table-th text-center">UAS</th>
                  <th className="table-th text-center">Nilai Akhir</th>
                  <th className="table-th text-center">Predikat</th>
                </tr>
              </thead>
              <tbody>
                {nilai.map((item, index) => {
                  const pred = predikat(item.predikat ?? item.nilai_akhir);
                  return (
                    <tr key={item.id_nilai || `${item.kode_mapel}-${index}`} className="table-row">
                      <td className="table-td text-center text-ink-400">{index + 1}</td>
                      <td className="table-td">
                        <span className="rounded-md bg-gold-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold-800">
                          {item.kode_mapel}
                        </span>
                      </td>
                      <td className="table-td font-semibold text-ink-900">{item.nama_mapel}</td>
                      <td className="table-td text-center">{formatNilai(item.nilai_tugas)}</td>
                      <td className="table-td text-center">{formatNilai(item.nilai_uts)}</td>
                      <td className="table-td text-center">{formatNilai(item.nilai_uas)}</td>
                      <td className="table-td text-center">
                        <span className="inline-flex min-w-[48px] items-center justify-center rounded-lg bg-ink-900 px-2 py-1 text-[12px] font-extrabold text-gold-300">
                          {formatNilai(item.nilai_akhir)}
                        </span>
                      </td>
                      <td className="table-td text-center">
                        <Badge tone={pred.tone}>{pred.huruf}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink-200 bg-gold-50/60">
                  <td colSpan={6} className="px-4 py-3 text-right text-[12px] font-bold text-ink-700">
                    Rata-rata Keseluruhan
                  </td>
                  <td className="px-4 py-3 text-center text-sm font-extrabold text-ink-900">
                    {formatRataRata(rataRata)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Badge tone={rataPredikat.tone}>{rataPredikat.huruf}</Badge>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-400">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-gold-500" />
          Data nilai bersumber langsung dari database akademik sekolah.
        </span>
        <span>Terakhir dimuat: {formatTanggal(new Date().toISOString())}</span>
      </div>

      {/* Modal pratinjau cetak */}
      <Modal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        title="Pratinjau Transkrip Nilai"
        description="Periksa tampilan sebelum mencetak. Dokumen akan dicetak dalam ukuran A4."
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setPrintOpen(false)}>
              Tutup
            </Button>
            <Button icon={Printer} onClick={handlePrint}>
              Cetak Sekarang
            </Button>
          </>
        }
      >
        <div className="overflow-auto rounded-xl bg-ink-100 p-4">
          <TranskripPrint
            ref={printRef}
            siswa={profile}
            nilai={nilai}
            semester={semester}
            tahunAjaran={tahun}
            rataRata={rataRata}
          />
        </div>
      </Modal>
    </div>
  );
}
