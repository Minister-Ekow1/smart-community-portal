import { useEffect, useState } from 'react';
import { Building2, CalendarDays, ChevronLeft, FileText, LayoutDashboard, LogOut, Megaphone, Menu, Settings, ShieldAlert, Users, X } from 'lucide-react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { authApi, type CurrentUser } from '../lib/api/auth';

const navigation = [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
    { label: 'Reports', to: '/admin/reports', icon: FileText },
    { label: 'Complaints', to: '/admin/complaints', icon: ShieldAlert },
    { label: 'Emergencies', to: '/admin/emergencies', icon: ShieldAlert },
    { label: 'Projects', to: '/admin/projects', icon: Building2 },
    { label: 'Events', to: '/admin/events', icon: CalendarDays },
    { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Staff', to: '/admin/staff', icon: Users },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout() {
    const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => { authApi.me().then(setUser).catch(() => setUser(null)); }, []);
    useEffect(() => setMobileOpen(false), [location.pathname]);

    if (user === undefined) return <main className="grid min-h-screen place-items-center bg-[#f7f8f3] text-[#52706a]">Checking secure session…</main>;
    if (!user) return <Navigate to="/admin/login" replace state={{ from: location }} />;

    const logout = async () => {
        try { await authApi.logout(); } finally { navigate('/admin/login', { replace: true }); }
    };
    const sidebarWidth = collapsed ? 'lg:w-20' : 'lg:w-72';

    return <div className="min-h-screen bg-[#f7f8f3] text-[#173c39]">
        <button className="fixed left-4 top-4 z-40 rounded-xl bg-[#173c39] p-3 text-white lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle admin navigation">{mobileOpen ? <X /> : <Menu />}</button>
        {mobileOpen && <button className="fixed inset-0 z-20 bg-[#173c39]/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
        <aside className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col bg-[#173c39] p-4 text-white transition-transform lg:translate-x-0 ${sidebarWidth} ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex items-center justify-between gap-3 px-2 py-3"><Link to="/admin" className="min-w-0 font-bold"><span className={collapsed ? 'hidden' : ''}>Smart Community<small className="block font-mono text-[10px] uppercase tracking-[.18em] text-[#f4b942]">Municipal operations</small></span><span className={collapsed ? '' : 'hidden'}>SC</span></Link><button className="hidden rounded p-1 text-[#c1d2c8] hover:bg-white/10 lg:block" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse sidebar"><ChevronLeft className={collapsed ? 'rotate-180' : ''} size={18} /></button></div>
            <nav className="mt-6 space-y-1" aria-label="Administration navigation">{navigation.map(({ label, to, icon: Icon }) => <NavLink end={to === '/admin'} key={to} to={to} title={label} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${isActive ? 'bg-[#2e6b5a] text-white' : 'text-[#c1d2c8] hover:bg-white/10 hover:text-white'}`}><Icon size={19} /><span className={collapsed ? 'hidden' : ''}>{label}</span></NavLink>)}</nav>
            <div className="mt-auto space-y-2 border-t border-white/10 pt-4"><Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#c1d2c8] hover:bg-white/10 hover:text-white"><Building2 size={19} /><span className={collapsed ? 'hidden' : ''}>View public site</span></Link><div className={`px-3 py-2 text-sm text-[#c1d2c8] ${collapsed ? 'hidden' : ''}`}><p className="font-semibold text-white">{user.name}</p><p className="mt-1 capitalize">{user.role}</p></div><button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-[#c1d2c8] hover:bg-white/10 hover:text-white"><LogOut size={19} /><span className={collapsed ? 'hidden' : ''}>Logout</span></button></div>
        </aside>
        <div className={`transition-[margin] ${collapsed ? 'lg:ml-20' : 'lg:ml-72'}`}><header className="flex min-h-20 items-center justify-between border-b border-[#dce5da] bg-white px-5 pl-16 lg:px-8"><div><p className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-[#b97918]">Administration</p><p className="mt-1 text-sm text-[#52706a]">Secure municipal workspace</p></div><div className="rounded-full bg-[#e6f3df] px-3 py-2 text-sm font-semibold text-[#175c4c]">{user.name}</div></header><main className="p-5 lg:p-8"><Outlet context={{ user }} /></main></div>
    </div>;
}
