import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth, dashboardPath } from '../context/AuthContext';

function Splash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-ink-950">
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-2xl bg-gold-400/20" />
        <img
          src="/logo-assaabiq.jpg"
          alt="Logo SMK AS-SAABIQ"
          className="relative h-20 w-20 rounded-2xl object-cover ring-4 ring-gold-400/40"
        />
      </div>
      <div className="text-center">
        <p className="text-sm font-extrabold uppercase tracking-[0.3em] text-gold-400">SIAKAD</p>
        <p className="mt-1 text-xs text-ink-400">Memuat sesi pengguna...</p>
      </div>
    </div>
  );
}

export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Splash />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  return <Outlet />;
}
