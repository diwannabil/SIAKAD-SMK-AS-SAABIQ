import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UserRound,
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/axiosInstance';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import { TableLoader } from '../../components/ui/Loader';
import { Input, Select } from '../../components/ui/Field';
import { HARI, formatJam, sortByHari } from '../../utils/format';

const HARI_TONE = {
  Senin: 'gold',
  Selasa: 'blue',
  Rabu: 'green',
  Kamis: 'purple',
  Jumat: 'dark',
  Sabtu: 'red',
};

const EMPTY_FORM = {
  id_kelas: '',
  id_mapel: '',
  id_guru: '',
  hari: 'Senin',
  jam_mulai: '07:30',
  jam_selesai: '09:00',
  ruangan: '',
};

export default function Jadwal() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [mapelList, setMapelList] = useState([]);
  const [guruList, setGuruList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [hariFilter, setHariFilter] = useState('Semua');
  const [kelasFilter, setKelasFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [jadwalResponse, kelasResponse, mapelResponse, guruResponse] = await Promise.all([
        api.get('/operator/jadwal'),
        api.get('/operator/kelas'),
        api.get('/operator/mapel'),
        api.get('/operator/guru'),
      ]);
      setData(jadwalResponse.data);
      setKelasList(kelasResponse.data);
      setMapelList(mapelResponse.data);
      setGuruList(guruResponse.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    return sortByHari(
      data.filter((item) => {
        const matchHari = hariFilter === 'Semua' || item.hari === hariFilter;
        const matchKelas = !kelasFilter || String(item.id_kelas) === String(kelasFilter);
        return matchHari && matchKelas;
      })
    );
  }, [data, hariFilter, kelasFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      id_kelas: kelasList[0]?.id_kelas || '',
      id_mapel: mapelList[0]?.id_mapel || '',
      id_guru: guruList[0]?.id_guru || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      id_kelas: item.id_kelas,
      id_mapel: item.id_mapel,
      id_guru: item.id_guru,
      hari: item.hari,
      jam_mulai: String(item.jam_mulai).slice(0, 5),
      jam_selesai: String(item.jam_selesai).slice(0, 5),
      ruangan: item.ruangan || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (form.jam_selesai <= form.jam_mulai) {
      setFormError('Jam selesai harus lebih besar daripada jam mulai.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        ...form,
        id_kelas: Number(form.id_kelas),
        id_mapel: Number(form.id_mapel),
        id_guru: Number(form.id_guru),
      };
      if (editing) {
        const { data: response } = await api.put(`/operator/jadwal/${editing.id_jadwal}`, payload);
        toast.success(response.message);
      } else {
        const { data: response } = await api.post('/operator/jadwal', payload);
        toast.success(response.message);
      }
      setModalOpen(false);
      await load();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { data: response } = await api.delete(`/operator/jadwal/${deleteTarget.id_jadwal}`);
      toast.success(response.message);
      setDeleteTarget(null);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const totalJam = filtered.reduce((total, item) => {
    const [h1, m1] = String(item.jam_mulai).split(':').map(Number);
    const [h2, m2] = String(item.jam_selesai).split(':').map(Number);
    return total + Math.max(0, h2 * 60 + m2 - (h1 * 60 + m1)) / 60;
  }, 0);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Penjadwalan"
        title="Jadwal Pelajaran"
        description="Susun jadwal mingguan. Sistem otomatis menolak jadwal yang bentrok untuk kelas maupun guru."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={load}>
          Segarkan
        </Button>
        <Button icon={Plus} size="sm" onClick={openCreate} disabled={!kelasList.length}>
          Tambah Jadwal
        </Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
            <CalendarDays className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Total Jadwal</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">{data.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Clock className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
              Jam Ditampilkan
            </p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {totalJam.toFixed(1)} jam
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <UserRound className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Guru Mengajar</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {new Set(filtered.map((item) => item.id_guru)).size}
            </p>
          </div>
        </div>
      </div>

      {!kelasList.length || !mapelList.length || !guruList.length ? (
        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-gold-200 bg-gold-50/70 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" />
          <p className="text-[12px] leading-relaxed text-gold-900">
            Lengkapi data <strong>kelas</strong>, <strong>mata pelajaran</strong>, dan{' '}
            <strong>guru</strong> terlebih dahulu sebelum menyusun jadwal pelajaran.
          </p>
        </div>
      ) : null}

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {['Semua', ...HARI].map((hari) => (
              <button
                key={hari}
                type="button"
                onClick={() => setHariFilter(hari)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  hariFilter === hari
                    ? 'bg-ink-900 text-gold-300'
                    : 'border border-ink-200 bg-white text-ink-500 hover:border-gold-300 hover:text-ink-800'
                }`}
              >
                {hari}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={kelasFilter}
              onChange={(event) => setKelasFilter(event.target.value)}
              className="input-base h-10 w-auto min-w-[170px] py-0 text-[12px]"
            >
              <option value="">Semua Kelas</option>
              {kelasList.map((kelas) => (
                <option key={kelas.id_kelas} value={kelas.id_kelas}>
                  {kelas.tingkat} {kelas.nama_jurusan}
                </option>
              ))}
            </select>
            <span className="whitespace-nowrap text-[11px] text-ink-400">
              {filtered.length} sesi
            </span>
          </div>
        </div>

        {loading ? (
          <TableLoader />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Belum ada jadwal"
            description={
              hariFilter !== 'Semua' || kelasFilter
                ? 'Tidak ada jadwal yang sesuai dengan filter yang dipilih.'
                : 'Belum ada jadwal pelajaran yang disusun.'
            }
            action={
              !data.length && kelasList.length ? (
                <Button size="sm" icon={Plus} onClick={openCreate}>
                  Susun Jadwal Pertama
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] border-collapse">
              <thead className="bg-ink-50/70">
                <tr>
                  <th className="table-th">Hari</th>
                  <th className="table-th">Waktu</th>
                  <th className="table-th">Mata Pelajaran</th>
                  <th className="table-th">Kelas</th>
                  <th className="table-th">Guru</th>
                  <th className="table-th">Ruangan</th>
                  <th className="table-th text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id_jadwal} className="table-row">
                    <td className="table-td">
                      <Badge tone={HARI_TONE[item.hari] || 'gray'}>{item.hari}</Badge>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <Clock className="h-3.5 w-3.5 text-gold-500" />
                        <span className="text-[12px] font-bold text-ink-900">
                          {formatJam(item.jam_mulai)}
                        </span>
                        <span className="text-[11px] text-ink-300">—</span>
                        <span className="text-[12px] font-semibold text-ink-500">
                          {formatJam(item.jam_selesai)}
                        </span>
                      </div>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-gold-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold-800">
                          {item.kode_mapel}
                        </span>
                        <span className="font-semibold text-ink-900">{item.nama_mapel}</span>
                      </div>
                    </td>
                    <td className="table-td">
                      <Badge tone="dark">
                        {item.tingkat} {item.nama_jurusan}
                      </Badge>
                    </td>
                    <td className="table-td text-[12px]">{item.nama_guru}</td>
                    <td className="table-td">
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-500">
                        <MapPin className="h-3.5 w-3.5 text-ink-300" />
                        {item.ruangan || '-'}
                      </span>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg p-2 text-ink-400 transition hover:bg-gold-50 hover:text-gold-700"
                          title="Edit jadwal"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Hapus jadwal"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Jadwal Pelajaran' : 'Tambah Jadwal Pelajaran'}
        description="Sistem akan memeriksa bentrok jadwal untuk kelas dan guru pada hari serta jam yang sama."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" form="jadwal-form" loading={saving}>
              {editing ? 'Simpan Perubahan' : 'Simpan Jadwal'}
            </Button>
          </>
        }
      >
        <form id="jadwal-form" onSubmit={handleSave} className="space-y-4">
          {formError ? (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium leading-relaxed text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Kelas"
              required
              value={form.id_kelas}
              onChange={(event) => setForm({ ...form, id_kelas: event.target.value })}
            >
              <option value="">-- Pilih Kelas --</option>
              {kelasList.map((kelas) => (
                <option key={kelas.id_kelas} value={kelas.id_kelas}>
                  {kelas.tingkat} {kelas.nama_jurusan}
                </option>
              ))}
            </Select>
            <Select
              label="Mata Pelajaran"
              required
              value={form.id_mapel}
              onChange={(event) => setForm({ ...form, id_mapel: event.target.value })}
            >
              <option value="">-- Pilih Mapel --</option>
              {mapelList.map((mapel) => (
                <option key={mapel.id_mapel} value={mapel.id_mapel}>
                  {mapel.kode_mapel} — {mapel.nama_mapel}
                </option>
              ))}
            </Select>
            <Select
              label="Guru Pengampu"
              required
              value={form.id_guru}
              onChange={(event) => setForm({ ...form, id_guru: event.target.value })}
            >
              <option value="">-- Pilih Guru --</option>
              {guruList.map((guru) => (
                <option key={guru.id_guru} value={guru.id_guru}>
                  {guru.nama_guru} ({guru.NUPTK})
                </option>
              ))}
            </Select>
            <Select
              label="Hari"
              required
              value={form.hari}
              onChange={(event) => setForm({ ...form, hari: event.target.value })}
              options={HARI}
            />
            <Input
              label="Jam Mulai"
              required
              type="time"
              value={form.jam_mulai}
              onChange={(event) => setForm({ ...form, jam_mulai: event.target.value })}
            />
            <Input
              label="Jam Selesai"
              required
              type="time"
              value={form.jam_selesai}
              onChange={(event) => setForm({ ...form, jam_selesai: event.target.value })}
              hint="Jam selesai harus lebih besar dari jam mulai."
            />
            <Input
              label="Ruangan"
              maxLength={50}
              value={form.ruangan}
              onChange={(event) => setForm({ ...form, ruangan: event.target.value })}
              placeholder="Contoh: Lab Komputer Utama"
              className="sm:col-span-2"
            />
          </div>

          <div className="rounded-xl border border-gold-200 bg-gold-50/70 p-3 text-[11px] leading-relaxed text-gold-900">
            <strong>Aturan bentrok:</strong> satu kelas dan satu guru tidak boleh memiliki dua
            jadwal yang beririsan pada hari yang sama. Database juga memiliki unique constraint untuk
            hari dan jam mulai yang sama.
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Jadwal"
        message={
          deleteTarget
            ? `Hapus jadwal ${deleteTarget.nama_mapel} kelas ${deleteTarget.tingkat} ${deleteTarget.nama_jurusan} pada hari ${deleteTarget.hari} pukul ${formatJam(deleteTarget.jam_mulai)}–${formatJam(deleteTarget.jam_selesai)}?`
            : ''
        }
      />
    </div>
  );
}
