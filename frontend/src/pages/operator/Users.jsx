import { useEffect, useMemo, useState } from 'react';
import {
  KeyRound,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users as UsersIcon,
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import { TableLoader } from '../../components/ui/Loader';
import { Input, Select } from '../../components/ui/Field';
import { initials } from '../../utils/format';

const ROLE_TONE = { Operator: 'dark', Guru: 'gold', Siswa: 'blue' };
const EMPTY_FORM = {
  username: '',
  nama_lengkap: '',
  role: 'Siswa',
  status: 'Aktif',
  password: '',
};

export default function Users() {
  const { user } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('Semua');
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [resetTarget, setResetTarget] = useState(null);
  const [resetForm, setResetForm] = useState({ password: '', confirm: '' });
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/operator/users');
      setUsers(data);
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
    return users.filter((item) => {
      const matchRole = roleFilter === 'Semua' || item.role === roleFilter;
      const matchKeyword =
        !keyword ||
        item.username.toLowerCase().includes(keyword) ||
        item.nama_lengkap.toLowerCase().includes(keyword);
      return matchRole && matchKeyword;
    });
  }, [users, search, roleFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      username: item.username,
      nama_lengkap: item.nama_lengkap,
      role: item.role,
      status: item.status,
      password: '',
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
        const { data } = await api.put(`/operator/users/${editing.id_user}`, {
          username: form.username,
          nama_lengkap: form.nama_lengkap,
          role: form.role,
          status: form.status,
        });
        toast.success(data.message);
      } else {
        const { data } = await api.post('/operator/users', form);
        toast.success(data.message);
      }
      setModalOpen(false);
      await load();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item) => {
    if (item.id_user === user?.id_user) {
      toast.info('Anda tidak dapat menonaktifkan akun Anda sendiri.');
      return;
    }
    const nextStatus = item.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    setStatusLoadingId(item.id_user);
    try {
      const { data } = await api.patch(`/operator/users/${item.id_user}/status`, {
        status: nextStatus,
      });
      toast.success(data.message);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setStatusLoadingId(null);
    }
  };

  const openReset = (item) => {
    setResetTarget(item);
    setResetForm({ password: '', confirm: '' });
    setResetError('');
  };

  const handleReset = async (event) => {
    event.preventDefault();
    if (resetForm.password !== resetForm.confirm) {
      setResetError('Konfirmasi password tidak sama.');
      return;
    }
    if (resetForm.password.length < 6) {
      setResetError('Password baru minimal 6 karakter.');
      return;
    }
    setResetting(true);
    setResetError('');
    try {
      const { data } = await api.patch(`/operator/users/${resetTarget.id_user}/password`, {
        password: resetForm.password,
      });
      toast.success(data.message);
      setResetTarget(null);
    } catch (error) {
      setResetError(getErrorMessage(error));
    } finally {
      setResetting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { data } = await api.delete(`/operator/users/${deleteTarget.id_user}`);
      toast.success(data.message);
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
        eyebrow="Manajemen Akses"
        title="Akun Pengguna"
        description="Kelola akun login Operator, Guru, dan Siswa beserta status aktifnya."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={load}>
          Segarkan
        </Button>
        <Button icon={Plus} size="sm" onClick={openCreate}>
          Tambah Akun
        </Button>
      </PageHeader>

      <div className="mb-4 flex items-start gap-3 rounded-2xl border border-gold-200 bg-gold-50/70 p-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold-200/70 text-gold-800">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <p className="text-[12px] leading-relaxed text-gold-900">
          Akun Guru dan Siswa biasanya dibuat otomatis saat menambahkan data guru/siswa. Gunakan
          halaman ini untuk membuat akun Operator, mereset password, atau mengubah status akun.
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama atau username..."
            className="w-full sm:max-w-xs"
          />
          <div className="flex flex-wrap items-center gap-2">
            {['Semua', 'Operator', 'Guru', 'Siswa'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  roleFilter === role
                    ? 'bg-ink-900 text-gold-300'
                    : 'border border-ink-200 bg-white text-ink-500 hover:border-gold-300 hover:text-ink-800'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <TableLoader />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={UsersIcon}
            title="Tidak ada akun pengguna"
            description={
              search || roleFilter !== 'Semua'
                ? 'Tidak ada akun yang sesuai dengan filter pencarian Anda.'
                : 'Belum ada akun pengguna yang terdaftar.'
            }
            action={
              !search && roleFilter === 'Semua' ? (
                <Button size="sm" icon={Plus} onClick={openCreate}>
                  Tambah Akun Pertama
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-ink-50/70">
                <tr>
                  <th className="table-th">Pengguna</th>
                  <th className="table-th">Username</th>
                  <th className="table-th">Peran</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const isSelf = item.id_user === user?.id_user;
                  return (
                    <tr key={item.id_user} className="table-row">
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-900 text-[11px] font-extrabold text-gold-300">
                            {initials(item.nama_lengkap)}
                          </span>
                          <div>
                            <p className="font-semibold text-ink-900">
                              {item.nama_lengkap}
                              {isSelf ? (
                                <span className="ml-2 rounded-md bg-gold-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-gold-800">
                                  Anda
                                </span>
                              ) : null}
                            </p>
                            <p className="text-[11px] text-ink-400">ID #{item.id_user}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-td font-mono text-[12px] text-ink-600">{item.username}</td>
                      <td className="table-td">
                        <Badge tone={ROLE_TONE[item.role] || 'gray'}>{item.role}</Badge>
                      </td>
                      <td className="table-td">
                        <button
                          type="button"
                          onClick={() => toggleStatus(item)}
                          disabled={statusLoadingId === item.id_user}
                          className="transition disabled:opacity-50"
                          title={isSelf ? 'Akun sendiri' : 'Klik untuk mengubah status'}
                        >
                          <Badge tone={item.status === 'Aktif' ? 'green' : 'red'} dot>
                            {item.status}
                          </Badge>
                        </button>
                      </td>
                      <td className="table-td">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="rounded-lg p-2 text-ink-400 transition hover:bg-gold-50 hover:text-gold-700"
                            title="Edit akun"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openReset(item)}
                            className="rounded-lg p-2 text-ink-400 transition hover:bg-sky-50 hover:text-sky-600"
                            title="Reset password"
                          >
                            <KeyRound className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            disabled={isSelf}
                            className="rounded-lg p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                            title="Hapus akun"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-ink-100 px-4 py-3 text-[11px] text-ink-400">
          <span>
            Menampilkan {filtered.length} dari {users.length} akun
          </span>
          <span className="hidden sm:inline">Klik badge status untuk mengaktifkan/menonaktifkan</span>
        </div>
      </div>

      {/* Modal tambah/edit */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna'}
        description={
          editing
            ? 'Perbarui data akun. Untuk mengganti password, gunakan tombol reset password.'
            : 'Buat akun login baru sesuai peran pengguna.'
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" form="user-form" loading={saving}>
              {editing ? 'Simpan Perubahan' : 'Buat Akun'}
            </Button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSave} className="space-y-4">
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
              {formError}
            </div>
          ) : null}

          <Input
            label="Nama Lengkap"
            required
            value={form.nama_lengkap}
            onChange={(event) => setForm({ ...form, nama_lengkap: event.target.value })}
            placeholder="Contoh: Ahmad Fauzi, S.Kom."
          />
          <Input
            label="Username"
            required
            value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            placeholder="Contoh: guru_ahmad"
            hint="Username harus unik dan digunakan untuk login."
          />
          {!editing ? (
            <Input
              label="Password"
              required
              type="password"
              minLength={6}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Minimal 6 karakter"
            />
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Peran"
              required
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
              options={['Operator', 'Guru', 'Siswa']}
            />
            <Select
              label="Status"
              required
              value={form.status}
              onChange={(event) => setForm({ ...form, status: event.target.value })}
              options={['Aktif', 'Nonaktif']}
            />
          </div>
        </form>
      </Modal>

      {/* Modal reset password */}
      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Password"
        description={resetTarget ? `Akun: ${resetTarget.username} — ${resetTarget.nama_lengkap}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setResetTarget(null)} disabled={resetting}>
              Batal
            </Button>
            <Button type="submit" form="reset-form" loading={resetting}>
              Reset Password
            </Button>
          </>
        }
      >
        <form id="reset-form" onSubmit={handleReset} className="space-y-4">
          {resetError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
              {resetError}
            </div>
          ) : null}
          <Input
            label="Password Baru"
            required
            type="password"
            minLength={6}
            value={resetForm.password}
            onChange={(event) => setResetForm({ ...resetForm, password: event.target.value })}
            placeholder="Minimal 6 karakter"
          />
          <Input
            label="Konfirmasi Password Baru"
            required
            type="password"
            value={resetForm.confirm}
            onChange={(event) => setResetForm({ ...resetForm, confirm: event.target.value })}
            placeholder="Ulangi password baru"
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Akun Pengguna"
        message={
          deleteTarget
            ? `Hapus akun "${deleteTarget.username}" (${deleteTarget.nama_lengkap})? Jika akun ini terhubung dengan data guru/siswa, penghapusan akan ditolak sampai data terkait dihapus.`
            : ''
        }
      />
    </div>
  );
}
