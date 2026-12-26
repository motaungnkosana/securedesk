import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  Users,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinkClass = ({ isActive }) =>
  [
    'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
    isActive
      ? 'bg-indigo-700 text-white'
      : 'text-slate-300 hover:bg-slate-700 hover:text-white',
  ].join(' ');

export default function Layout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="flex h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col bg-slate-800 text-white">
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-5 border-b border-slate-700">
          <ShieldCheck size={22} className="text-indigo-400" />
          <span className="font-semibold tracking-wide text-white">SecureDesk</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink to="/" end className={navLinkClass}>
            <LayoutDashboard size={16} /> Dashboard
          </NavLink>
          <NavLink to="/tickets" className={navLinkClass}>
            <Ticket size={16} /> Tickets
          </NavLink>
          <NavLink to="/tickets/new" className={navLinkClass}>
            <PlusCircle size={16} /> New Ticket
          </NavLink>
          {hasRole('ADMIN') && (
            <NavLink to="/users" className={navLinkClass}>
              <Users size={16} /> Users
            </NavLink>
          )}
        </nav>

        {/* User footer */}
        <div className="border-t border-slate-700 px-4 py-3">
          <p className="text-xs text-slate-400 truncate">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="text-xs text-slate-500 truncate mb-2">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
