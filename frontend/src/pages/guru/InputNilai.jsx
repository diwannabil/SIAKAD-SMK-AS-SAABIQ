import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  CalendarDays,
  Check,
  ClipboardList,
  RefreshCw,
  Save,
  School,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/axiosInstance';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { InlineLoader, TableLoader } from '../../components/ui/Loader';
import { Select } from '../../components/ui/Field';
import {
  SEMESTER,
  TAHUN_AJARAN,
  formatNilai,
  hitungNilaiAkhir,
  namaKelas,
  predikat,
} from '../../utils/format';

const NILAI_VALID = (value) =>
  value !== '' &&
  value !== null &&
  value !== undefined &&
  !Number.isNaN(Number(value)) &&
  Number(value) >= 0 &&
  Number(value) <= 100;

function toRows(list) {
  return list.map((item) => ({
    ...item,
    tugas: item.nilai_tugas ?? '',
    uts: item.nilai_uts ?? '',
    uas: item.nilai_uas ?? '',
  }));
}

function isComplete(row) {
  return NILAI_VALID(row.tugas) && NILAI_VALID(row.uts) && NILAI_VALID(row.uas);
}

function hasAny(row) {
  return row.tugas !== '' || row.uts !== '' || row.uas !== '';
}

function isDirty(row) {
  const pairs = [
    [row.tugas, row.nilai_tugas],
    [row.uts, row.nilai_uts],
    [row.uas, row.nilai_uas],
  ];
  return pairs.some(([current, original]) => {
    const a = current === '' ? null : Number(current);
    const b = original === null || original === undefined ? null : Number(original);
    return a !== b;
  });
}

export default function InputNilai() {
  const toast = useToast();

  const [combos, setCombos] = useState([]);
  const [comboLoading, setComboLoading] = useState(true);
  const [selected, setSelected] = useState('');
  const [semester, setSemester] = useState('Ganjil');
  const [tahun, setTahun] = useState('2025/2026');

  const [rows, setRows] = useState([]);
  const [nilaiLoading, setNilaiLoading] = useState(false);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');
  const [savingAll, setSavingAll] = useState(false);
  const [savingNis, setSavingNis] = useState(null);

  const selectedCombo = useMemo(
    () => combos.find((item) => `${item.id_kelas}:${item.id_mapel}` === selected) || null,
    [combos, selected]
  );

  const loadCombos = async () => {
    setComboLoading(true);
    try {
      const response = await api.get('/guru/mengajar');
      setCombos(response.data);
      if (response.data.length > 0) {
        setSelected(`${response.data[0].id_kelas}:${response.data[0].id_mapel}`);
      } else {
        setSelected('');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setComboLoading(false);
    }
  };

  useEffect(() => {
    loadCombos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadNilai = useCallback(
    async (signal) => {
      if (!selected) {
        setRows([]);
        setMeta(null);
        return;
      }

      const [idKelas, idMapel] = selected.split(':').map(Number);
      setNilaiLoading(true);
      setError('');
      try {
        const response = await api.get('/guru/nilai', {
          params: {
            id_kelas: idKelas,
            id_mapel: idMapel,
            semester,
            tahun_ajaran: tahun,
          },
          signal,
        });
        if (signal?.aborted) return;
        setMeta({
          kelas: response.data.kelas,
          id_mapel: response.data.id_mapel,
          semester: response.data.semester,
          tahun_ajaran: response.data.tahun_ajaran,
        });
        setRows(toRows(response.data.siswa));
      } catch (err) {
        if (signal?.aborted || err.code === 'ERR_CANCELED') return;
        setError(getErrorMessage(err));
        setRows([]);
        setMeta(null);
      } finally {
        if (!signal?.aborted) setNilaiLoading(false);
      }
    },
    [selected, semester, tahun]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadNilai(controller.signal);
    return () => controller.abort();
  }, [loadNilai]);

  const updateRow = (NIS, field, value) => {
    setRows((current) =>
      current.map((row) => (row.NIS === NIS ? { ...row, [field]: value } : row))
    );
  };

  const buildItem = (row) => {
    const idMapel = selectedCombo?.id_mapel;
    return {
      NIS: row.NIS,
      id_mapel: idMapel,
      semester,
      tahun_ajaran: tahun,
      nilai_tugas: Number(row.tugas),
      nilai_uts: Number(row.uts),
      nilai_uas: Number(row.uas),
    };
  };

  const markSaved = (list) => {
    const savedMap = new Map(list.map((item) => [item.NIS, item]));
    setRows((current) =>
      current.map((row) => {
        const saved = savedMap.get(row.NIS);
        if (!saved) return row;
        return {
          ...row,
          nilai_tugas: Number(saved.tugas),
          nilai_uts: Number(saved.uts),
          nilai_uas: Number(saved.uas),
          nilai_akhir: hitungNilaiAkhir(saved.tugas, saved.uts, saved.uas),
          sudah_dinilai: true,
        };
      })
    );
  };

  const simpanSatu = async (row) => {
    if (!selectedCombo) return;
    if (!isComplete(row)) {
      toast.error(
        `Nilai ${row.nama_siswa} belum lengkap. Isi tugas, UTS, dan UAS dengan angka 0–100.`
      );
      return;
    }
    setSavingNis(row.NIS);
    try {
      const { data } = await api.post('/guru/nilai', buildItem(row));
      markSaved([row]);
      toast.success(`${row.nama_siswa}: ${data.message}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingNis(null);
    }
  };

  const simpanSemua = async () => {
    if (!selectedCombo) return;
    const filled = rows.filter(hasAny);
    if (filled.length === 0) {
      toast.info('Belum ada nilai yang diisi. Masukkan nilai terlebih dahulu.');
      return;
    }
    const incomplete = filled.find((row) => !isComplete(row));
    if (incomplete) {
      toast.error(
        `Nilai ${incomplete.nama_siswa} belum lengkap. Lengkapi tugas, UTS, dan UAS (0–100).`
      );
      return;
    }

    setSavingAll(true);
    try {
      const { data } = await api.post('/guru/nilai', {
        items: filled.map(buildItem),
      });
      markSaved(filled);
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingAll(false);
    }
  };

  const jumlahDinilai = rows.filter((row) => row.sudah_dinilai && !isDirty(row)).length;
  const jumlahTerisi = rows.filter(hasAny).length;
  const progres = rows.length ? Math.round((jumlahDinilai / rows.length) * 100) : 0;

  const handleRefresh = async () => {
    await loadCombos();
    await loadNilai();
    toast.success('Data nilai berhasil dimuat ulang.');
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Penilaian Akademik"
        title="Input Nilai Siswa"
        description="Pilih kelas dan mata pelajaran yang Anda ampu, lalu masukkan nilai tugas, UTS, dan UAS."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={handleRefresh}>
          Segarkan
        </Button>
        <Button
          icon={Save}
          size="sm"
          onClick={simpanSemua}
          loading={savingAll}
          disabled={!rows.length || nilaiLoading}
        >
          Simpan Semua
        </Button>
      </PageHeader>

      {comboLoading ? (
        <div className="card p-5">
          <InlineLoader label="Memuat daftar kelas dan mata pelajaran..." />
        </div>
      ) : combos.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarDays}
            title="Belum ada jadwal mengajar"
            description="Akun Anda belum memiliki jadwal mengajar. Hubungi Operator sekolah untuk mengatur jadwal terlebih dahulu."
          />
        </div>
      ) : (
        <>
          <div className="card mb-4 p-4 sm:p-5">
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Select
                  label="Kelas & Mata Pelajaran"
                  value={selected}
                  onChange={(event) => setSelected(event.target.value)}
                  disabled={nilaiLoading}
                >
                  {combos.map((combo) => (
                    <option
                      key={`${combo.id_kelas}:${combo.id_mapel}`}
                      value={`${combo.id_kelas}:${combo.id_mapel}`}
                    >
                      {combo.tingkat} {combo.nama_jurusan} — {combo.kode_mapel}{' '}
                      {combo.nama_mapel}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="lg:col-span-3">
                <Select
                  label="Semester"
                  value={semester}
                  onChange={(event) => setSemester(event.target.value)}
                  options={SEMESTER}
                  disabled={nilaiLoading}
                />
              </div>
              <div className="lg:col-span-3">
                <Select
                  label="Tahun Ajaran"
                  value={tahun}
                  onChange={(event) => setTahun(event.target.value)}
                  options={TAHUN_AJARAN}
                  disabled={nilaiLoading}
                />
              </div>
            </div>

            {selectedCombo ? (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-4">
                <Badge tone="dark">
                  <School className="h-3 w-3" />
                  Kelas {namaKelas(selectedCombo)}
                </Badge>
                <Badge tone="gold">
                  <BookOpen className="h-3 w-3" />
                  {selectedCombo.kode_mapel} — {selectedCombo.nama_mapel}
                </Badge>
                <Badge tone="blue">
                  <ClipboardList className="h-3 w-3" />
                  {selectedCombo.jam_per_minggu} jam / minggu
                </Badge>
                <span className="ml-auto text-[11px] font-medium text-ink-400">
                  {semester} &middot; {tahun}
                </span>
              </div>
            ) : null}
          </div>

          <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-gold-200 bg-gold-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-200/70 text-gold-800">
                <Calculator className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[12px] font-bold text-gold-950">
                  Nilai Akhir = 30% Tugas + 30% UTS + 40% UAS
                </p>
                <p className="mt-0.5 text-[11px] text-gold-800/80">
                  Nilai akhir dan predikat dihitung otomatis oleh sistem (A ≥ 85, B ≥ 75, C ≥ 65, D &lt; 65).
                </p>
              </div>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wide text-gold-800">
                Progres Penilaian
              </p>
              <p className="text-lg font-extrabold leading-tight text-ink-900">
                {jumlahDinilai} / {rows.length} siswa
              </p>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-ink-100 p-4">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-ink-500">
                <span>Kelengkapan nilai kelas ini</span>
                <span>{progres}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-all duration-500"
                  style={{ width: `${progres}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-ink-400">
                <span>{jumlahTerisi} baris terisi</span>
                <span>{jumlahDinilai} tersimpan</span>
                <span>{rows.length - jumlahTerisi} belum diisi</span>
              </div>
            </div>

            {error ? (
              <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
                <AlertCircle className="h-7 w-7 text-red-400" />
                <p className="max-w-md text-sm text-ink-600">{error}</p>
                <Button size="sm" icon={RefreshCw} onClick={() => loadNilai()}>
                  Coba Lagi
                </Button>
              </div>
            ) : nilaiLoading ? (
              <TableLoader rows={6} />
            ) : rows.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Belum ada siswa di kelas ini"
                description="Kelas yang dipilih belum memiliki data siswa. Hubungi Operator untuk menambahkan siswa."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] border-collapse">
                  <thead className="bg-ink-50/70">
                    <tr>
                      <th className="table-th">NIS</th>
                      <th className="table-th">Nama Siswa</th>
                      <th className="table-th text-center">
                        Tugas <span className="font-medium text-ink-300">(30%)</span>
                      </th>
                      <th className="table-th text-center">
                        UTS <span className="font-medium text-ink-300">(30%)</span>
                      </th>
                      <th className="table-th text-center">
                        UAS <span className="font-medium text-ink-300">(40%)</span>
                      </th>
                      <th className="table-th text-center">Nilai Akhir</th>
                      <th className="table-th text-center">Predikat</th>
                      <th className="table-th">Status</th>
                      <th className="table-th text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => {
                      const akhir = hitungNilaiAkhir(row.tugas, row.uts, row.uas);
                      const pred = predikat(akhir);
                      const lengkap = isComplete(row);
                      const dirty = isDirty(row);
                      const tersimpan = row.sudah_dinilai && !dirty;
                      const status = !hasAny(row)
                        ? { label: 'Belum diisi', tone: 'gray' }
                        : !lengkap
                          ? { label: 'Belum lengkap', tone: 'red' }
                          : tersimpan
                            ? { label: 'Tersimpan', tone: 'green' }
                            : { label: 'Belum disimpan', tone: 'gold' };

                      return (
                        <tr key={row.NIS} className="table-row">
                          <td className="table-td font-mono text-[12px] font-semibold text-ink-700">
                            {row.NIS}
                          </td>
                          <td className="table-td">
                            <p className="font-semibold text-ink-900">{row.nama_siswa}</p>
                            <p className="text-[10px] text-ink-400">
                              {row.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                            </p>
                          </td>
                          {['tugas', 'uts', 'uas'].map((field) => {
                            const invalid = !NILAI_VALID(row[field]);
                            return (
                              <td key={field} className="table-td text-center">
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  step="0.01"
                                  value={row[field]}
                                  onChange={(event) => updateRow(row.NIS, field, event.target.value)}
                                  placeholder="0"
                                  disabled={savingAll || savingNis === row.NIS}
                                  className={`w-[82px] rounded-lg border px-2 py-1.5 text-center text-sm font-semibold outline-none transition focus:ring-4 disabled:opacity-60 ${
                                    row[field] !== '' && invalid
                                      ? 'border-red-300 bg-red-50 text-red-700 focus:border-red-400 focus:ring-red-100'
                                      : 'border-ink-200 bg-white text-ink-900 focus:border-gold-400 focus:ring-gold-100'
                                  }`}
                                />
                              </td>
                            );
                          })}
                          <td className="table-td text-center">
                            <span
                              className={`inline-flex min-w-[52px] items-center justify-center rounded-lg px-2 py-1 text-sm font-extrabold ${
                                akhir == null
                                  ? 'bg-ink-100 text-ink-400'
                                  : 'bg-ink-900 text-gold-300'
                              }`}
                            >
                              {formatNilai(akhir)}
                            </span>
                          </td>
                          <td className="table-td text-center">
                            <Badge tone={pred.tone}>{pred.huruf}</Badge>
                          </td>
                          <td className="table-td">
                            <Badge tone={status.tone}>{status.label}</Badge>
                          </td>
                          <td className="table-td text-right">
                            <Button
                              size="xs"
                              variant={tersimpan ? 'outline' : 'primary'}
                              icon={tersimpan ? Check : Save}
                              loading={savingNis === row.NIS}
                              disabled={!lengkap || savingAll}
                              onClick={() => simpanSatu(row)}
                            >
                              {tersimpan ? 'Tersimpan' : 'Simpan'}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {meta ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-100 bg-ink-50/40 px-4 py-3 text-[10px] font-medium text-ink-400">
                <span>
                  Data nilai: {meta.semester} {meta.tahun_ajaran} &middot;{' '}
                  {selectedCombo && namaKelas(selectedCombo)}
                </span>
                <span>Pastikan nilai berada pada rentang 0–100 sebelum disimpan.</span>
              </div>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
