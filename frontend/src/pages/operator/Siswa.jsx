import { useEffect, useMemo, useState } from 'react';
import {
  GraduationCap,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User,
  UserRound,
  Users,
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
import { initials, JENIS_KELAMIN, formatTanggalSingkat } from '../../utils/format';

const EMPTY_FORM = {
  NIS: '',
  NISN: '',
  nama_siswa: '',
  jenis_kelamin: 'L',
  tempat_lahir: '',
  tanggal_lahir: '',
  alamat: '',
  nama_orang_tua: '',
  id_kelas: '',
  username: '',
  password: '',
};

export default function Siswa() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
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
      const [siswaResponse, kelasResponse] = await Promise.all([
        api.get('/operator/siswa'),
        api.get('/operator/kelas'),
      ]);
      setData(siswaResponse.data);
      setKelasList(kelasResponse.data);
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
    return data.filter((item) => {
      const matchKelas = !kelasFilter || String(item.id_kelas) === String(kelasFilter);
      const matchKeyword =
        !keyword ||
        item.NIS.toLowerCase().includes(keyword) ||
        item.NISN.toLowerCase().includes(keyword) ||
        item.nama_siswa.toLowerCase().includes(keyword) ||
        (item.nama_orang_tua || '').toLowerCase().includes(keyword);
      return matchKelas && matchKeyword;
    });
  }, [data, search, kelasFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, id_kelas: kelasList[0]?.id_kelas || '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      NIS: item.NIS,
      NISN: item.NISN,
      nama_siswa: item.nama_siswa,
      jenis_kelamin: item.jenis_kelamin,
      tempat_lahir: item.tempat_lahir || '',
      tanggal_lahir: item.tanggal_lahir ? String(item.tanggal_lahir).slice(0, 10) : '',
      alamat: item.alamat || '',
      nama_orang_tua: item.nama_orang_tua || '',
      id_kelas: item.id_kelas,
      username: item.username || '',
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
        const payload = {
          NISN: form.NISN,
          nama_siswa: form.nama_siswa,
          jenis_kelamin: form.jenis_kelamin,
          tempat_lahir: form.tempat_lahir,
          tanggal_lahir: form.tanggal_lahir,
          alamat: form.alamat,
          nama_orang_tua: form.nama_orang_tua,
          id_kelas: Number(form.id_kelas),
        };
        const { data: response } = await api.put(`/operator/siswa/${editing.NIS}`, payload);
        toast.success(response.message);
      } else {
        const payload = {
          ...form,
          id_kelas: Number(form.id_kelas),
          username: form.username || undefined,
          password: form.password || undefined,
        };
        const { data: response } = await api.post('/operator/siswa', payload);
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
      const { data: response } = await api.delete(`/operator/siswa/${deleteTarget.NIS}`);
      toast.success(response.message);
      setDeleteTarget(null);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const totalLaki = data.filter((item) => item.jenis_kelamin === 'L').length;
  const totalPerempuan = data.filter((item) => item.jenis_kelamin === 'P').length;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Data Master"
        title="Data Siswa"
        description="Kelola biodata siswa, kelas, dan akun login siswa dalam satu transaksi."
      >
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={load}>
          Segarkan
        </Button>
        <Button icon={Plus} size="sm" onClick={openCreate}>
          Tambah Siswa
        </Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
            <Users className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Total Siswa</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">{data.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <User className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Laki-laki</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">{totalLaki}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <UserRound className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Perempuan</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">{totalPerempuan}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <GraduationCap className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Kelas Terisi</p>
            <p className="text-lg font-extrabold leading-tight text-ink-900">
              {new Set(data.map((item) => item.id_kelas)).size}
            </p>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari NIS, NISN, nama, atau orang tua..."
            className="w-full lg:max-w-md"
          />
          <div className="flex flex-wrap items-center gap-2">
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
            <span className="text-[11px] text-ink-400">
              {filtered.length} dari {data.length} siswa
            </span>
          </div>
        </div>

        {loading ? (
          <TableLoader />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={UserRound}
            title="Data siswa tidak ditemukan"
            description={
              search || kelasFilter
                ? 'Tidak ada siswa yang cocok dengan filter yang dipilih.'
                : 'Belum ada data siswa yang terdaftar.'
            }
            action={
              !search && !kelasFilter ? (
                <Button size="sm" icon={Plus} onClick={openCreate}>
                  Tambah Siswa Pertama
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1060px] border-collapse">
              <thead className="bg-ink-50/70">
                <tr>
                  <th className="table-th">Siswa</th>
                  <th className="table-th">NIS / NISN</th>
                  <th className="table-th">JK</th>
                  <th className="table-th">Kelas</th>
                  <th className="table-th">Orang Tua</th>
                  <th className="table-th">Akun Login</th>
                  <th className="table-th">Nilai</th>
                  <th className="table-th text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.NIS} className="table-row">
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-900 text-[11px] font-extrabold text-gold-300">
                          {initials(item.nama_siswa)}
                        </span>
                        <div>
                          <p className="font-semibold text-ink-900">{item.nama_siswa}</p>
                          <p className="text-[11px] text-ink-400">
                            {item.tempat_lahir || '-'}
                            {item.tanggal_lahir
                              ? `, ${formatTanggalSingkat(item.tanggal_lahir)}`
                              : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td">
                      <p className="font-mono text-[12px] font-semibold text-ink-800">{item.NIS}</p>
                      <p className="font-mono text-[11px] text-ink-400">{item.NISN}</p>
                    </td>
                    <td className="table-td">
                      <Badge tone={item.jenis_kelamin === 'L' ? 'blue' : 'purple'}>
                        {item.jenis_kelamin}
                      </Badge>
                    </td>
                    <td className="table-td">
                      <Badge tone="gold">
                        {item.tingkat} {item.nama_jurusan}
                      </Badge>
                    </td>
                    <td className="table-td text-[12px]">{item.nama_orang_tua || '-'}</td>
                    <td className="table-td">
                      <p className="font-mono text-[11px] text-ink-600">{item.username}</p>
                      <Badge tone={item.status_akun === 'Aktif' ? 'green' : 'red'} className="mt-1">
                        {item.status_akun}
                      </Badge>
                    </td>
                    <td className="table-td">
                      <Badge tone={Number(item.jumlah_nilai) > 0 ? 'blue' : 'gray'}>
                        {item.jumlah_nilai} nilai
                      </Badge>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg p-2 text-ink-400 transition hover:bg-gold-50 hover:text-gold-700"
                          title="Edit siswa"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Hapus siswa"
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
        title={editing ? 'Edit Data Siswa' : 'Tambah Data Siswa'}
        description={
          editing
            ? 'Perbarui biodata siswa. NIS tidak dapat diubah karena menjadi kunci utama.'
            : 'Data siswa dan akun login siswa akan dibuat otomatis dalam satu transaksi.'
        }
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" form="siswa-form" loading={saving}>
              {editing ? 'Simpan Perubahan' : 'Simpan Data Siswa'}
            </Button>
          </>
        }
      >
        <form id="siswa-form" onSubmit={handleSave} className="space-y-5">
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
              {formError}
            </div>
          ) : null}

          <div>
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">
              Identitas Siswa
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="NIS"
                required
                maxLength={20}
                value={form.NIS}
                disabled={Boolean(editing)}
                onChange={(event) => setForm({ ...form, NIS: event.target.value })}
                placeholder="Contoh: 24251006"
                hint={editing ? 'NIS tidak dapat diubah.' : 'NIS menjadi username login default.'}
              />
              <Input
                label="NISN"
                required
                maxLength={20}
                value={form.NISN}
                onChange={(event) => setForm({ ...form, NISN: event.target.value })}
                placeholder="10 digit NISN"
              />
              <Input
                label="Nama Siswa"
                required
                value={form.nama_siswa}
                onChange={(event) => setForm({ ...form, nama_siswa: event.target.value })}
                placeholder="Nama lengkap siswa"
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
                label="Tempat Lahir"
                value={form.tempat_lahir}
                onChange={(event) => setForm({ ...form, tempat_lahir: event.target.value })}
                placeholder="Contoh: Tasikmalaya"
              />
              <Input
                label="Tanggal Lahir"
                type="date"
                value={form.tanggal_lahir}
                onChange={(event) => setForm({ ...form, tanggal_lahir: event.target.value })}
              />
              <Select
                label="Kelas"
                required
                value={form.id_kelas}
                onChange={(event) => setForm({ ...form, id_kelas: event.target.value })}
                hint="Kelas menentukan jadwal dan wali kelas siswa."
              >
                <option value="">-- Pilih Kelas --</option>
                {kelasList.map((kelas) => (
                  <option key={kelas.id_kelas} value={kelas.id_kelas}>
                    {kelas.tingkat} {kelas.nama_jurusan} — {kelas.wali_kelas}
                  </option>
                ))}
              </Select>
              <Input
                label="Nama Orang Tua / Wali"
                value={form.nama_orang_tua}
                onChange={(event) => setForm({ ...form, nama_orang_tua: event.target.value })}
                placeholder="Nama ayah/ibu/wali"
              />
              <Textarea
                label="Alamat"
                rows={2}
                value={form.alamat}
                onChange={(event) => setForm({ ...form, alamat: event.target.value })}
                placeholder="Alamat lengkap tempat tinggal"
                className="sm:col-span-2"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-gold-200 bg-gold-50/50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold-700" />
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-800">
                Akun Login Siswa
              </h3>
            </div>
            {editing ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-gold-200 bg-white/70 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                    Username
                  </p>
                  <p className="mt-0.5 font-mono text-[13px] font-semibold text-ink-900">
                    {editing.username}
                  </p>
                </div>
                <div className="rounded-xl border border-gold-200 bg-white/70 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Status</p>
                  <p className="mt-1">
                    <Badge tone={editing.status_akun === 'Aktif' ? 'green' : 'red'}>
                      {editing.status_akun}
                    </Badge>
                  </p>
                </div>
                <p className="text-[11px] leading-relaxed text-gold-900 sm:col-span-2">
                  Untuk mengubah username, reset password, atau menonaktifkan akun siswa, gunakan
                  menu <strong>Akun Pengguna</strong>.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Username"
                  value={form.username}
                  onChange={(event) => setForm({ ...form, username: event.target.value })}
                  placeholder="Kosongkan untuk otomatis (NIS)"
                  hint="Username default adalah NIS siswa."
                />
                <Input
                  label="Password"
                  type="password"
                  minLength={6}
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  placeholder="Kosongkan untuk otomatis (NIS)"
                  hint="Password default adalah NIS siswa."
                />
              </div>
            )}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Data Siswa"
        message={
          deleteTarget
            ? `Hapus data siswa "${deleteTarget.nama_siswa}" (${deleteTarget.NIS}) beserta akun loginnya? Penghapusan akan ditolak jika siswa masih memiliki nilai akademik.`
            : ''
        }
      />
    </div>
  );
}
