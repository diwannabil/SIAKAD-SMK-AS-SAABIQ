import { useEffect, useMemo, useState } from 'react';
import {
  GraduationCap,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCog,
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
import { Input, Select, Textarea } from '../../components/ui/Field';
import { initials, JENIS_KELAMIN } from '../../utils/format';

const EMPTY_FORM = {
  NUPTK: '',
  nama_guru: '',
  jenis_kelamin: 'L',
  no_telepon: '',
  email: '',
  alamat: '',
  username: '',
  password: '',
  status_akun: 'Aktif',
};

export default function Guru() {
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
      const response = await api.get('/operator/guru');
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
        item.nama_guru.toLowerCase().includes(keyword) ||
        item.NUPTK.toLowerCase().includes(keyword) ||
        item.username.toLowerCase().includes(keyword)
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
      NUPTK: item.NUPTK,
      nama_guru: item.nama_guru,
      jenis_kelamin: item.jenis_kelamin,
      no_telepon: item.no_telepon || '',
      email: item.email || '',
      alamat: item.alamat || '',
      username: item.username || '',
      password: '',
      status_akun: item.status_akun || 'Aktif',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        const payload = {
          NUPTK: form.NUPTK,
          nama_guru: form.nama_guru,
          jenis_kelamin: form.jenis_kelamin,
          no_telepon: form.no_telepon,
          email: form.email,
          alamat: form.alamat,
          username: form.username,
          status_akun: form.status_akun,
        };
        if (form.password) payload.password = form.password;
        const { data: response } = await api.put(`/operator/guru/${editing.id_guru}`, payload);
        toast.success(response.message);
      } else {
        const { data: response } = await api.post('/operator/guru', {
          ...form,
          password: form.password || undefined,
          username: form.username || undefined,
        });
        toast.success(response.message);
        if (response.akun) {
          toast.info(`Akun login: ${response.akun.username} / ${response.akun.password}`);
        }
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
      const { data: response } = await api.delete(`/operator/guru/${deleteTarget.id_guru}`);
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
        title="Data Guru"
        description="Kelola profil guru, NUPTK, kontak, serta akun login guru dalam satu transaksi."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={load}>
          Segarkan
        </Button>
        <Button icon={Plus} size="sm" onClick={openCreate}>
          Tambah Guru
        </Button>
      </PageHeader>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
            <GraduationCap className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Total Guru</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">{data.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Akun Aktif</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {data.filter((item) => item.status_akun === 'Aktif').length}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <UserCog className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Wali Kelas</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {data.filter((item) => item.id_kelas_wali).length}
            </p>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, NUPTK, atau username..."
            className="w-full sm:max-w-sm"
          />
          <p className="text-[11px] text-ink-400">
            {filtered.length} dari {data.length} guru
          </p>
        </div>

        {loading ? (
          <TableLoader />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="Data guru tidak ditemukan"
            description={
              search
                ? 'Tidak ada guru yang cocok dengan kata kunci pencarian.'
                : 'Belum ada data guru yang terdaftar.'
            }
            action={
              !search ? (
                <Button size="sm" icon={Plus} onClick={openCreate}>
                  Tambah Guru Pertama
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse">
              <thead className="bg-ink-50/70">
                <tr>
                  <th className="table-th">Guru</th>
                  <th className="table-th">NUPTK</th>
                  <th className="table-th">JK</th>
                  <th className="table-th">Kontak</th>
                  <th className="table-th">Akun Login</th>
                  <th className="table-th">Wali Kelas</th>
                  <th className="table-th text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id_guru} className="table-row">
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-100 text-[11px] font-extrabold text-gold-800">
                          {initials(item.nama_guru)}
                        </span>
                        <div>
                          <p className="font-semibold text-ink-900">{item.nama_guru}</p>
                          <p className="text-[11px] text-ink-400">ID Guru #{item.id_guru}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td font-mono text-[12px]">{item.NUPTK}</td>
                    <td className="table-td">
                      <Badge tone={item.jenis_kelamin === 'L' ? 'blue' : 'purple'}>
                        {item.jenis_kelamin}
                      </Badge>
                    </td>
                    <td className="table-td">
                      <div className="space-y-1 text-[11px]">
                        <p className="flex items-center gap-1.5 text-ink-600">
                          <Phone className="h-3 w-3 text-ink-300" />
                          {item.no_telepon || '-'}
                        </p>
                        <p className="flex items-center gap-1.5 text-ink-400">
                          <Mail className="h-3 w-3 text-ink-300" />
                          {item.email || '-'}
                        </p>
                      </div>
                    </td>
                    <td className="table-td">
                      <p className="font-mono text-[12px] text-ink-700">{item.username}</p>
                      <Badge tone={item.status_akun === 'Aktif' ? 'green' : 'red'} className="mt-1">
                        {item.status_akun}
                      </Badge>
                    </td>
                    <td className="table-td">
                      {item.id_kelas_wali ? (
                        <Badge tone="gold">
                          {item.tingkat_wali} {item.jurusan_wali}
                        </Badge>
                      ) : (
                        <span className="text-[11px] text-ink-300">-</span>
                      )}
                    </td>
                    <td className="table-td">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg p-2 text-ink-400 transition hover:bg-gold-50 hover:text-gold-700"
                          title="Edit guru"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Hapus guru"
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
        title={editing ? 'Edit Data Guru' : 'Tambah Data Guru'}
        description={
          editing
            ? 'Perbarui profil guru dan akun login. Kosongkan password jika tidak ingin mengubahnya.'
            : 'Data guru dan akun login akan dibuat bersamaan dalam satu transaksi database.'
        }
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" form="guru-form" loading={saving}>
              {editing ? 'Simpan Perubahan' : 'Simpan Data Guru'}
            </Button>
          </>
        }
      >
        <form id="guru-form" onSubmit={handleSave} className="space-y-5">
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
              {formError}
            </div>
          ) : null}

          <div>
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">
              Data Guru
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="NUPTK"
                required
                maxLength={20}
                value={form.NUPTK}
                onChange={(event) => setForm({ ...form, NUPTK: event.target.value })}
                placeholder="16 digit NUPTK"
              />
              <Input
                label="Nama Guru"
                required
                value={form.nama_guru}
                onChange={(event) => setForm({ ...form, nama_guru: event.target.value })}
                placeholder="Contoh: Ahmad Fauzi, S.Kom."
              />
              <Select
                label="Jenis Kelamin"
                required
                value={form.jenis_kelamin}
                onChange={(event) => setForm({ ...form, jenis_kelamin: event.target.value })}
                options={[
                  { value: 'L', label: 'Laki-laki' },
                  { value: 'P', label: 'Perempuan' },
                ]}
              />
              <Input
                label="No. Telepon"
                value={form.no_telepon}
                onChange={(event) => setForm({ ...form, no_telepon: event.target.value })}
                placeholder="08xxxxxxxxxx"
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="nama@smkassaabiq.sch.id"
              />
              <Textarea
                label="Alamat"
                rows={2}
                value={form.alamat}
                onChange={(event) => setForm({ ...form, alamat: event.target.value })}
                placeholder="Alamat tempat tinggal"
                className="sm:col-span-2"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-gold-200 bg-gold-50/50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold-700" />
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-800">
                Akun Login Guru
              </h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Username"
                value={form.username}
                onChange={(event) => setForm({ ...form, username: event.target.value })}
                placeholder={editing ? 'Username akun' : 'Kosongkan untuk otomatis'}
                hint={!editing ? 'Jika kosong, username otomatis memakai NUPTK.' : undefined}
              />
              <Input
                label={editing ? 'Password Baru (opsional)' : 'Password'}
                type="password"
                minLength={6}
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder={editing ? 'Kosongkan jika tetap' : 'Kosongkan untuk otomatis (guru123)'}
              />
              {editing ? (
                <Select
                  label="Status Akun"
                  value={form.status_akun}
                  onChange={(event) => setForm({ ...form, status_akun: event.target.value })}
                  options={['Aktif', 'Nonaktif']}
                />
              ) : (
                <div className="rounded-xl border border-gold-200 bg-white/70 p-3 text-[11px] leading-relaxed text-gold-900">
                  Akun baru otomatis berstatus <strong>Aktif</strong> dengan peran <strong>Guru</strong>.
                  Kredensial default akan ditampilkan setelah data disimpan.
                </div>
              )}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Data Guru"
        message={
          deleteTarget
            ? `Hapus data guru "${deleteTarget.nama_guru}" beserta akun loginnya? Penghapusan akan ditolak jika guru masih menjadi wali kelas atau memiliki jadwal mengajar.`
            : ''
        }
      />
    </div>
  );
}
