import { useEffect, useState } from 'react';
import {
  CalendarDays,
  GraduationCap,
  Pencil,
  Plus,
  RefreshCw,
  School,
  Trash2,
  Users,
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
import { Select } from '../../components/ui/Field';
import { JURUSAN, initials } from '../../utils/format';

const EMPTY_FORM = { nama_jurusan: 'PPLG', tingkat: 10, id_wali_kelas: '' };

export default function Kelas() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [waliOptions, setWaliOptions] = useState([]);
  const [waliLoading, setWaliLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.get('/operator/kelas');
      setData(response.data);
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

  const loadWali = async (idKelas) => {
    setWaliLoading(true);
    try {
      const query = idKelas ? `?id_kelas=${idKelas}` : '';
      const response = await api.get(`/operator/kelas/wali-tersedia${query}`);
      setWaliOptions(response.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setWaliLoading(false);
    }
  };

  const openCreate = async () => {
    setEditing(null);
    const available = data.length;
    setForm({ ...EMPTY_FORM, id_wali_kelas: '' });
    setFormError(available ? '' : '');
    setModalOpen(true);
    await loadWali(null);
  };

  const openEdit = async (item) => {
    setEditing(item);
    setForm({
      nama_jurusan: item.nama_jurusan,
      tingkat: item.tingkat,
      id_wali_kelas: item.id_wali_kelas,
    });
    setFormError('');
    setModalOpen(true);
    await loadWali(item.id_kelas);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.id_wali_kelas) {
      setFormError('Pilih wali kelas terlebih dahulu.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        nama_jurusan: form.nama_jurusan,
        tingkat: Number(form.tingkat),
        id_wali_kelas: Number(form.id_wali_kelas),
      };
      if (editing) {
        const { data: response } = await api.put(`/operator/kelas/${editing.id_kelas}`, payload);
        toast.success(response.message);
      } else {
        const { data: response } = await api.post('/operator/kelas', payload);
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
      const { data: response } = await api.delete(`/operator/kelas/${deleteTarget.id_kelas}`);
      toast.success(response.message);
      setDeleteTarget(null);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const totalSiswa = data.reduce((total, item) => total + Number(item.jumlah_siswa || 0), 0);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Data Master"
        title="Data Kelas"
        description="Kelola rombongan belajar, jurusan, tingkat, dan penugasan wali kelas."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={load}>
          Segarkan
        </Button>
        <Button icon={Plus} size="sm" onClick={openCreate}>
          Tambah Kelas
        </Button>
      </PageHeader>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
            <School className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Total Kelas</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">{data.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Users className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Total Siswa</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">{totalSiswa}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <GraduationCap className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
              Jurusan Terdaftar
            </p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {new Set(data.map((item) => item.nama_jurusan)).size} / 5
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card overflow-hidden">
          <TableLoader />
        </div>
      ) : data.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={School}
            title="Belum ada data kelas"
            description="Tambahkan kelas dan tentukan wali kelas untuk memulai penjadwalan."
            action={
              <Button size="sm" icon={Plus} onClick={openCreate}>
                Tambah Kelas Pertama
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((item) => (
            <div
              key={item.id_kelas}
              className="card group overflow-hidden transition-all hover:-translate-y-0.5 hover:border-gold-200 hover:shadow-lift"
            >
              <div className="relative bg-ink-950 p-5 text-white">
                <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-gold-400/20 blur-2xl" />
                <div className="relative flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
                      Kelas {item.tingkat}
                    </p>
                    <h3 className="mt-1 text-xl font-extrabold tracking-tight">{item.nama_jurusan}</h3>
                    <p className="mt-1 text-[11px] text-ink-400">ID Kelas #{item.id_kelas}</p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gold-300">
                    <School className="h-5 w-5" />
                  </span>
                </div>
                <div className="relative mt-4 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-2.5 py-1 text-[10px] font-extrabold text-ink-950">
                    <Users className="h-3 w-3" />
                    {item.jumlah_siswa} siswa
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-ink-200">
                    <CalendarDays className="h-3 w-3 text-gold-400" />
                    Wali kelas
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-100 text-[11px] font-extrabold text-gold-800">
                    {initials(item.wali_kelas)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                      Wali Kelas
                    </p>
                    <p className="truncate text-[13px] font-bold text-ink-900">{item.wali_kelas}</p>
                    <p className="font-mono text-[10px] text-ink-400">{item.nuptk_wali_kelas}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-1 border-t border-ink-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-ink-500 transition hover:bg-gold-50 hover:text-gold-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-ink-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Data Kelas' : 'Tambah Data Kelas'}
        description="Satu nama jurusan hanya boleh dipakai satu kelas. Wali kelas juga harus unik."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" form="kelas-form" loading={saving}>
              {editing ? 'Simpan Perubahan' : 'Simpan Kelas'}
            </Button>
          </>
        }
      >
        <form id="kelas-form" onSubmit={handleSave} className="space-y-4">
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
              {formError}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Nama Jurusan"
              required
              value={form.nama_jurusan}
              onChange={(event) => setForm({ ...form, nama_jurusan: event.target.value })}
              options={JURUSAN}
            />
            <Select
              label="Tingkat"
              required
              value={form.tingkat}
              onChange={(event) => setForm({ ...form, tingkat: event.target.value })}
              options={[
                { value: 10, label: 'Kelas 10' },
                { value: 11, label: 'Kelas 11' },
                { value: 12, label: 'Kelas 12' },
              ]}
            />
          </div>

          <Select
            label="Wali Kelas"
            required
            value={form.id_wali_kelas}
            onChange={(event) => setForm({ ...form, id_wali_kelas: event.target.value })}
            disabled={waliLoading}
            hint={
              waliLoading
                ? 'Memuat daftar guru yang tersedia...'
                : waliOptions.length === 0
                  ? 'Semua guru sudah menjadi wali kelas. Tambah guru baru atau lepaskan wali kelas lain.'
                  : 'Hanya guru yang belum menjadi wali kelas yang ditampilkan.'
            }
          >
            <option value="">
              {waliLoading ? 'Memuat...' : '-- Pilih Wali Kelas --'}
            </option>
            {waliOptions.map((guru) => (
              <option key={guru.id_guru} value={guru.id_guru}>
                {guru.nama_guru} ({guru.NUPTK})
              </option>
            ))}
          </Select>

          <div className="rounded-xl border border-gold-200 bg-gold-50/70 p-3 text-[11px] leading-relaxed text-gold-900">
            <strong>Catatan:</strong> nama jurusan bersifat unik. Jika ingin membuat kelas baru pada
            tingkat lain untuk jurusan yang sama, ubah data kelas yang sudah ada atau sesuaikan
            skema database.
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Data Kelas"
        message={
          deleteTarget
            ? `Hapus kelas ${deleteTarget.tingkat} ${deleteTarget.nama_jurusan}? Penghapusan akan ditolak jika kelas masih memiliki siswa atau jadwal pelajaran.`
            : ''
        }
      />
    </div>
  );
}
