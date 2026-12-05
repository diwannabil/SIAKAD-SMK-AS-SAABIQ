import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useAuth, dashboardPath } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';

import OperatorDashboard from './pages/operator/Dashboard';
import OperatorUsers from './pages/operator/Users';
import OperatorGuru from './pages/operator/Guru';
import OperatorMapel from './pages/operator/Mapel';
import OperatorKelas from './pages/operator/Kelas';
import OperatorSiswa from './pages/operator/Siswa';
import OperatorJadwal from './pages/operator/Jadwal';

import GuruDashboard from './pages/guru/Dashboard';
import GuruJadwal from './pages/guru/JadwalMengajar';
import GuruNilai from './pages/guru/InputNilai';

import SiswaDashboard from './pages/siswa/Dashboard';
import SiswaJadwal from './pages/siswa/JadwalKelas';
import SiswaNilai from './pages/siswa/TranskripNilai';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? dashboardPath(user.role) : '/login'} replace />;
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-cream px-6 text-center">
      <img
        src="/logo-assaabiq.jpg"
        alt="Logo SMK AS-SAABIQ"
        className="h-16 w-16 rounded-2xl object-cover opacity-80"
      />
      <div>
        <p className="text-5xl font-extrabold tracking-tight text-gold-500">404</p>
        <h1 className="mt-2 text-lg font-bold text-ink-900">Halaman tidak ditemukan</h1>
        <p className="mt-1 text-sm text-ink-500">
          Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800"
      >
        <Compass className="h-4 w-4 text-gold-400" />
        Kembali ke Dashboard
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute roles={['Operator']} />}>
        <Route element={<Layout />}>
          <Route path="/operator" element={<Navigate to="/operator/dashboard" replace />} />
          <Route path="/operator/dashboard" element={<OperatorDashboard />} />
          <Route path="/operator/users" element={<OperatorUsers />} />
          <Route path="/operator/guru" element={<OperatorGuru />} />
          <Route path="/operator/mapel" element={<OperatorMapel />} />
          <Route path="/operator/kelas" element={<OperatorKelas />} />
          <Route path="/operator/siswa" element={<OperatorSiswa />} />
          <Route path="/operator/jadwal" element={<OperatorJadwal />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['Guru']} />}>
        <Route element={<Layout />}>
          <Route path="/guru" element={<Navigate to="/guru/dashboard" replace />} />
          <Route path="/guru/dashboard" element={<GuruDashboard />} />
          <Route path="/guru/jadwal" element={<GuruJadwal />} />
          <Route path="/guru/nilai" element={<GuruNilai />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['Siswa']} />}>
        <Route element={<Layout />}>
          <Route path="/siswa" element={<Navigate to="/siswa/dashboard" replace />} />
          <Route path="/siswa/dashboard" element={<SiswaDashboard />} />
          <Route path="/siswa/jadwal" element={<SiswaJadwal />} />
          <Route path="/siswa/nilai" element={<SiswaNilai />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
