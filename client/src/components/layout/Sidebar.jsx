import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, DoorOpen, CreditCard, MessageSquare,
  UtensilsCrossed, User, Home, LogOut, Menu, X, Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/students', icon: Users, label: 'Students' },
  { to: '/admin/rooms', icon: DoorOpen, label: 'Rooms' },
  { to: '/admin/fees', icon: CreditCard, label: 'Fees' },
  { to: '/admin/complaints', icon: MessageSquare, label: 'Complaints' },
  { to: '/admin/mess', icon: UtensilsCrossed, label: 'Mess Menu' },
];

const studentLinks = [
  { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/room', icon: Home, label: 'My Room' },
  { to: '/student/fees', icon: CreditCard, label: 'Fee History' },
  { to: '/student/complaints', icon: MessageSquare, label: 'Complaints' },
  { to: '/student/mess', icon: UtensilsCrossed, label: 'Mess Menu' },
  { to: '/student/profile', icon: User, label: 'Profile' },
];

function NavItem({ to, icon: Icon, label, onNavigate }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
          isActive
            ? 'bg-teal text-white shadow-lg shadow-teal/30'
            : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
              isActive ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'
            }`}
          >
            <Icon size={18} />
          </span>
          {label}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'admin' ? adminLinks : studentLinks;
  const close = () => setMobileOpen?.(false);

  const content = (
    <>
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/10">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center shadow-lg shadow-teal/30">
          <Building2 className="text-white" size={22} />
        </div>
        <div>
          <p className="font-bold text-white">HostelHub</p>
          <p className="text-xs text-teal-light/90 capitalize font-medium">{user?.role} portal</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Menu</p>
        {links.map((link) => (
          <NavItem key={link.to} {...link} onNavigate={close} />
        ))}
      </nav>
      <div className="p-4 border-t border-white/10 bg-black/10">
        <div className="flex items-center gap-3 px-2 py-2 mb-3 rounded-xl bg-white/5">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal/40 to-teal flex items-center justify-center text-white font-bold text-sm ring-2 ring-white/20">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-sm font-medium truncate">{user?.name}</p>
            <p className="text-slate-400 text-xs truncate">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { logout(); navigate('/'); }}
          className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-red-500/20 hover:text-red-200 transition-colors border border-transparent hover:border-red-500/30"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </>
  );

  const asideClass =
    'flex flex-col w-64 min-h-screen bg-gradient-to-b from-navy via-navy to-navy-dark border-r border-white/5 shadow-2xl';

  return (
    <>
      <aside className={`hidden lg:flex fixed left-0 top-0 z-30 ${asideClass}`}>{content}</aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={close} />
          <aside className={`relative ${asideClass}`}>
            <button type="button" className="absolute top-4 right-4 p-2 rounded-lg text-white hover:bg-white/10" onClick={close}>
              <X size={20} />
            </button>
            {content}
          </aside>
        </div>
      )}
    </>
  );
}

export function MobileMenuButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="lg:hidden p-2.5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-teal/30 hover:bg-teal/5 transition-colors"
    >
      <Menu size={20} className="text-navy" />
    </button>
  );
}
