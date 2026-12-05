import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cream">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-h-screen lg:pl-[272px]">
        <Navbar onMenu={() => setSidebarOpen(true)} />
        <main className="page-shell">
          <Outlet />
        </main>
        <footer className="px-6 pb-6 pt-2 text-center text-[11px] text-ink-400">
          SIAKAD SMK AS-SAABIQ Singaparna &middot; Jl. Raya Timur Borolong No. 175, Singaparna,
          Kab. Tasikmalaya
        </footer>
      </div>
    </div>
  );
}
