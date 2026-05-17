import { useState } from 'react';
import Sidebar, { MobileMenuButton } from './Sidebar';
import { useAuth } from '../../context/AuthContext';

export default function Layout({ children, title, subtitle }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen app-shell">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <header className="sticky top-0 z-20 glass-header px-4 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <MobileMenuButton onClick={() => setMobileOpen(true)} />
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-navy truncate">{title}</h1>
              {subtitle && <p className="text-sm text-slate-500 truncate">{subtitle}</p>}
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-sm font-medium text-navy">{user?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role} account</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center text-white font-semibold text-sm shadow-md">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
