import { BriefcaseBusiness, LayoutDashboard, LogOut } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
      isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-slate-200 bg-white p-4 md:min-h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between md:block">
          <div>
            <p className="text-lg font-bold text-slate-900">CareerTrack</p>
            <p className="text-xs text-slate-500">{user?.name}</p>
          </div>
          <button className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 md:hidden" onClick={logout} aria-label="Sign out">
            <LogOut size={18} />
          </button>
        </div>
        <nav className="mt-5 flex gap-2 md:flex-col">
          <NavLink to="/dashboard" className={linkClass}><LayoutDashboard size={18} /> Dashboard</NavLink>
          <NavLink to="/applications" className={linkClass}><BriefcaseBusiness size={18} /> Applications</NavLink>
        </nav>
        <button className="mt-8 hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 md:flex" onClick={logout}>
          <LogOut size={18} /> Sign out
        </button>
      </aside>
      <main className="min-w-0 p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
