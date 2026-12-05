import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Clock,
  ClipboardList,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/axiosInstance';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import { TableLoader } from '../../components/ui/Loader';
import { Input } from '../../components/ui/Field';

const EMPTY_FORM = { kode_mapel: '', nama_mapel: '', jam_per_minggu: 2 };

export default function Mapel() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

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
      const response = await api.get('/operator/mapel');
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

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return data;
    return data.filter(
      (item) =>
        item.kode_mapel.toLowerCase().includes(keyword) ||
        item.nama_mapel.toLowerCase().includes(keyword)
    );
  }, [data, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      kode_mapel: item.kode_mapel,
      nama_mapel: item.nama_mapel,
      jam_per_minggu: item.jam_per_minggu,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...form, jam_per_minggu: Number(form.jam_per_minggu) };
      if (editing) {
        const { data: response } = await api.put(`/operator/mapel/${editing.id_mapel}`, payload);
        toast.success(response.message);
      } else {
        const { data: response } = await api.post('/operator/mapel', payload);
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
      const { data: response } = await api.delete(`/operator/mapel/${deleteTarget.id_mapel}`);
      toast.success(response.message);
      setDeleteTarget(null);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Data Master"
        title="Mata Pelajaran"
        description="Kelola kode, nama, dan alokasi jam pelajaran per minggu."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={load}>
          Segarkan
        </Button>
        <Button icon={Plus} size="sm" onClick={openCreate}>
          Tambah Mapel
        </Button>
      </PageHeader>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari kode atau nama mapel..."
            className="w-full sm:max-w-sm"
          />
          <p className="text-[11px] text-ink-400">
            {filtered.length} dari {data.length} mata pelajaran
          </p>
        </div>

        {loading ? (
          <TableLoader />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Mata pelajaran tidak ditemukan"
            description={
              search
                ? 'Tidak ada mata pelajaran yang cocok dengan pencarian.'
                : 'Belum ada mata pelajaran yang terdaftar.'
            }
            action={
              !search ? (
                <Button size="sm" icon={Plus} onClick={openCreate}>
                  Tambah Mapel Pertama
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-ink-50/70">
                <tr>
                  <th className="table-th">Kode</th>
                  <th className="table-th">Nama Mata Pelajaran</th>
                  <th className="table-th">Jam / Minggu</th>
                  <th className="table-th">Dipakai</th>
                  <th className="table-th text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id_mapel} className="table-row">
                    <td className="table-td">
                      <span className="rounded-lg bg-ink-900 px-2 py-1 font-mono text-[11px] font-bold text-gold-300">
                        {item.kode_mapel}
                      </span>
                    </td>
                    <td className="table-td">
                      <p className="font-semibold text-ink-900">{item.nama_mapel}</p>
                      <p className="text-[11px] text-ink-400">ID Mapel #{item.id_mapel}</p>
                    </td>
                    <td className="table-td">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ink-700">
                        <Clock className="h-3.5 w-3.5 text-gold-500" />
                        {item.jam_per_minggu} jam
                      </span>
                    </td>
                    <td className="table-td">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone="gold">
                          <CalendarDays className="h-3 w-3" />
                          {item.jumlah_jadwal} jadwal
                        </Badge>
                        <Badge tone="blue">
                          <ClipboardList className="h-3 w-3" />
                          {item.jumlah_nilai} nilai
                        </Badge>
                      </div>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg p-2 text-ink-400 transition hover:bg-gold-50 hover:text-gold-700"
                          title="Edit mapel"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Hapus mapel"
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
        title={editing ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}
        description="Kode mata pelajaran harus unik."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" form="mapel-form" loading={saving}>
              {editing ? 'Simpan Perubahan' : 'Simpan Mapel'}
            </Button>
          </>
        }
      >
        <form id="mapel-form" onSubmit={handleSave} className="space-y-4">
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
              {formError}
            </div>
          ) : null}
          <Input
            label="Kode Mata Pelajaran"
            required
            maxLength={20}
            value={form.kode_mapel}
            onChange={(event) => setForm({ ...form, kode_mapel: event.target.value })}
            placeholder="Contoh: MP-06"
            hint="Contoh format: MP-01, PPLG-01, atau kode lain yang unik."
          />
          <Input
            label="Nama Mata Pelajaran"
            required
            maxLength={100}
            value={form.nama_mapel}
            onChange={(event) => setForm({ ...form, nama_mapel: event.target.value })}
            placeholder="Contoh: Basis Data"
          />
          <Input
            label="Jam per Minggu"
            required
            type="number"
            min={1}
            max={40}
            value={form.jam_per_minggu}
            onChange={(event) => setForm({ ...form, jam_per_minggu: event.target.value })}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Mata Pelajaran"
        message={
          deleteTarget
            ? `Hapus mata pelajaran "${deleteTarget.nama_mapel}" (${deleteTarget.kode_mapel})? Penghapusan akan ditolak jika mapel masih dipakai pada jadwal atau nilai akademik.`
            : ''
        }
      />
    </div>
  );
}
