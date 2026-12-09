import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, Route, Routes, useParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Bell, Building2, CalendarDays, CheckCircle2, CircleAlert, FileText, Flame, HeartPulse, Hospital, Landmark, MapPin, Menu, Megaphone, Moon, Phone, Recycle, Search, ShieldCheck, Sun, Users, X } from 'lucide-react';
import { submitReport } from './lib/api';
import type { ReportKind, ReportPayload } from './lib/api';
import { apiBaseUrl } from './lib/api/client';
import { contentApi, type ContentRecord, type ContentType } from './lib/api/content';
import { AdminLayout } from './admin/AdminLayout';
import { AdminDashboard, AdminPlaceholder } from './admin/AdminDashboard';
import { AdminLogin as SecureAdminLogin } from './admin/AdminLogin';
import { AdminReports } from './admin/AdminReports';
import { AdminReportDetail } from './admin/AdminReportDetail';
import { AdminUsers } from './admin/AdminUsers';
import { AdminContent } from './admin/AdminContent';

function Layout() {
    const [open, setOpen] = useState(false);
    const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
    useEffect(() => {
        document.documentElement.classList.toggle('dark', dark);
    }, [dark]);
    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        localStorage.setItem('theme', next ? 'dark' : 'light');
    };

    return <div className={dark ? 'dark' : ''}>
        <a href="#main-content" className="sr-only z-50 rounded-full bg-white px-4 py-2 font-bold text-[#175c4c] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
        <header className="sticky top-0 z-20 border-b border-[#dce5da] bg-[#f7f8f3]/95 backdrop-blur dark:border-slate-700 dark:bg-slate-950/95">
            <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 lg:px-8">
                <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
                    <img src="/assets/images/logo/logo.png" alt="" className="h-11 w-11 object-contain" />
                    <span className="font-bold leading-tight text-[#173c39] dark:text-white">Smart Community<small className="block font-mono text-[10px] uppercase tracking-[.2em] text-[#b97918]">Portal</small></span>
                </Link>
                <nav className={`${open ? 'absolute left-0 top-20 flex' : 'hidden'} w-full flex-col gap-1 border-b border-[#dce5da] bg-[#f7f8f3] p-5 dark:border-slate-700 dark:bg-slate-950 md:static md:flex md:w-auto md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0`}>
                    {[['/', 'Home'], ['/community', 'Services'], ['/assembly', 'Assembly'], ['/emergency', 'Emergency']].map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold ${isActive ? 'bg-[#dceee2] text-[#175c4c] dark:bg-[#24483e] dark:text-[#d7f5e1]' : 'text-[#52706a] hover:bg-[#edf3ea] dark:text-slate-300 dark:hover:bg-slate-800'}`}>{label}</NavLink>)}
                    <Link to="/community" onClick={() => setOpen(false)} className="mt-2 rounded-full bg-[#175c4c] px-5 py-2.5 text-center text-sm font-bold text-white hover:bg-[#0e4439] md:mt-0">Make a report</Link>
                </nav>
                <div className="flex items-center gap-2">
                    <button onClick={toggleTheme} className="rounded-full p-2 text-[#52706a] hover:bg-[#edf3ea] dark:text-slate-300" aria-label="Toggle theme">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
                    <button onClick={() => setOpen(!open)} className="rounded-full p-2 text-[#52706a] md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X size={21} /> : <Menu size={21} />}</button>
                </div>
            </div>
        </header>
        <main id="main-content" className="bg-[#f7f8f3] dark:bg-[#102321]"><Outlet /></main>
        <footer className="bg-[#173c39] px-5 py-14 text-white lg:px-8"><div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.5fr_1fr_1fr]"><div><p className="font-bold">Smart Community Portal</p><p className="mt-3 max-w-sm text-sm leading-6 text-[#c1d2c8]">A clearer, faster way for residents and local government to work together.</p></div><div><p className="font-mono text-[11px] uppercase tracking-[.16em] text-[#f4b942]">Explore</p><div className="mt-4 grid gap-3 text-sm text-[#c1d2c8]"><Link to="/community">Community services</Link><Link to="/assembly">Assembly updates</Link><Link to="/emergency">Emergency centre</Link></div></div><div><p className="font-mono text-[11px] uppercase tracking-[.16em] text-[#f4b942]">Connect</p><div className="mt-4 grid gap-3 text-sm text-[#c1d2c8]"><Link to="/about">About the portal</Link><Link to="/contact">Contact the assembly</Link><a href="tel:112">Emergency line: 112</a></div></div></div><div className="mx-auto mt-10 max-w-6xl border-t border-white/15 pt-5 text-xs text-[#9fb9ab]">Copyright 2026 Smart Community Portal. Public information service.</div></footer>
    </div>;
}

function usePublicContent(type: ContentType) {
    const [items, setItems] = useState<ContentRecord[]>([]);
    const [loading, setLoading] = useState(Boolean(apiBaseUrl));
    const [error, setError] = useState(false);
    useEffect(() => {
        if (!apiBaseUrl) return;
        let active = true;
        void contentApi.list(type).then((records) => { if (active) setItems(records); }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [type]);
    return { items, loading, error };
}

function Home() {
    const [notices, setNotices] = useState<ContentRecord[]>([]);
    const [upcomingEvents, setUpcomingEvents] = useState<ContentRecord[]>([]);
    const [currentProjects, setCurrentProjects] = useState<ContentRecord[]>([]);
    const [contentLoadFailed, setContentLoadFailed] = useState(false);
    useEffect(() => {
        if (!apiBaseUrl) return;
        let active = true;
        const markUnavailable = () => { if (active) setContentLoadFailed(true); };
        void contentApi.list('announcements').then((items) => { if (active) setNotices(items.filter((item) => item.published === true).slice(0, 3)); }).catch(markUnavailable);
        void contentApi.list('events').then((items) => {
            const now = Date.now();
            if (active) setUpcomingEvents(items.filter((item) => item.published === true && new Date(String(item.starts_at)).getTime() >= now).sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at))).slice(0, 3));
        }).catch(markUnavailable);
        void contentApi.list('projects').then((items) => { if (active) setCurrentProjects(items.filter((item) => item.status !== 'completed').slice(0, 3)); }).catch(markUnavailable);
        return () => { active = false; };
    }, []);
    const assemblyFallback = !apiBaseUrl ? 'Assembly updates will appear here when the municipal service is connected.' : contentLoadFailed ? 'Could not load these updates right now. Please try again later.' : 'No updates have been published yet.';

    const residentTasks = [
        { title: 'Report a problem', text: 'Blocked drains, waste, streetlights and other local issues.', icon: FileText, to: '/report/complaint', tone: 'bg-[#e7f1e8]' },
        { title: 'Arrange waste support', text: 'Tell the assembly about missed collections or dumping.', icon: Recycle, to: '/report/waste', tone: 'bg-[#f3f0dc]' },
        { title: 'Get urgent help', text: 'Find emergency contacts and medical facilities.', icon: CircleAlert, to: '/emergency', tone: 'bg-[#f8e8e2]' },
        { title: 'Follow local projects', text: 'See public works and development across the area.', icon: Building2, to: '/assembly/projects', tone: 'bg-[#e8edf4]' },
        { title: 'Join a community event', text: 'Find meetings, cleanups and public activities.', icon: CalendarDays, to: '/assembly/events', tone: 'bg-[#f4e9ef]' },
        { title: 'Share an idea', text: 'Suggest a practical improvement for your community.', icon: Megaphone, to: '/report/suggestion', tone: 'bg-[#f5ebd9]' },
    ];

    return <>
        <section className="relative overflow-hidden bg-[#f3f2e9] px-5 pb-12 pt-10 dark:bg-[#102321] lg:px-8 lg:pb-16 lg:pt-14">
            <div className="pointer-events-none absolute -right-32 -top-28 h-[30rem] w-[30rem] rounded-full border border-[#d7dfd2] dark:border-[#24423b]" />
            <div className="pointer-events-none absolute -right-12 -top-8 h-[22rem] w-[22rem] rounded-full border border-[#d7dfd2] dark:border-[#24423b]" />
            <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[.92fr_1.08fr] lg:gap-14">
                <div className="py-5 lg:py-12">
                    <div className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#a66016] dark:text-[#f4b942]"><span className="h-2 w-2 rounded-full bg-[#b97918]" /> Your community, in one place</div>
                    <h1 className="max-w-2xl text-[2.85rem] font-semibold leading-[1.02] tracking-[-.055em] text-[#173c39] dark:text-white sm:text-6xl lg:text-[4.35rem]">Local services should feel <span className="text-[#b97918]">closer.</span></h1>
                    <p className="mt-6 max-w-xl text-lg leading-8 text-[#526962] dark:text-[#c1d2c8]">Report a problem, find the right local service, and stay connected with what your Municipal Assembly is doing.</p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link to="/community" className="inline-flex items-center gap-3 rounded-xl bg-[#175c4c] px-5 py-3.5 font-bold text-white shadow-lg shadow-[#175c4c]/15 hover:bg-[#10483c]">Find a service <ArrowRight size={17} /></Link>
                        <Link to="/assembly/announcements" className="inline-flex items-center gap-2 rounded-xl border border-[#c7d2c8] bg-white/70 px-5 py-3.5 font-bold text-[#173c39] hover:bg-white dark:border-[#426258] dark:bg-white/5 dark:text-white dark:hover:bg-white/10"><Megaphone size={17} /> Assembly notices</Link>
                    </div>
                    <p className="mt-7 text-sm text-[#62766f] dark:text-[#a8c0b5]">For an immediate emergency, call <a href="tel:112" className="font-bold text-[#a33d2b] underline underline-offset-4 dark:text-[#ffad94]">112</a>.</p>
                </div>
                <div className="relative min-h-[390px] overflow-hidden rounded-[2rem] bg-[#d7e4d9] shadow-[0_28px_70px_rgba(23,60,57,.18)] dark:bg-[#1d3832] sm:min-h-[490px]">
                    <img src="/assets/images/hero/community.png" alt="Residents working together to clean their community" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#112c28]/85 via-[#112c28]/10 to-transparent" />
                    <div className="absolute left-5 top-5 rounded-xl border border-white/30 bg-white/90 px-4 py-3 shadow-lg backdrop-blur dark:border-white/10 dark:bg-[#102321]/90">
                        <p className="text-xs font-bold uppercase tracking-[.14em] text-[#a66016]">A better way to connect</p>
                        <p className="mt-1 text-sm font-semibold text-[#173c39] dark:text-white">Residents â†” Assembly</p>
                    </div>
                    <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/20 bg-[#173c39]/90 p-5 text-white backdrop-blur sm:inset-x-7 sm:bottom-7 sm:p-6">
                        <p className="font-mono text-xs uppercase tracking-[.18em] text-[#f4b942]">Need help right now?</p>
                        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div><h2 className="text-2xl font-semibold">Emergency support</h2><p className="mt-1 text-sm text-[#d3e0d9]">Quick access to important local contacts.</p></div>
                            <Link to="/emergency" className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-[#f4b942] px-4 py-2.5 text-sm font-bold text-[#173c39] hover:bg-[#ffd36d] sm:self-auto">Open directory <ArrowRight size={16} /></Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section className="px-5 py-16 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#a66016]">Start with what you need</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#173c39] dark:text-white sm:text-4xl">How can we help today?</h2></div>
                    <Link to="/community" className="inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Browse all services <ArrowRight size={16} /></Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {residentTasks.map(({ title, text, icon: Icon, to, tone }, index) => <Link to={to} key={title} className="group flex min-h-40 gap-4 rounded-2xl border border-[#e3e8e2] bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#9ab6a4] hover:shadow-[0_18px_40px_rgba(23,60,57,.09)] dark:border-[#29463f] dark:bg-[#172e2a] dark:hover:border-[#527c6c] sm:p-6">
                        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone} text-[#175c4c] dark:bg-[#24483e] dark:text-[#a8d6ba]`}><Icon size={22} /></span>
                        <span className="flex min-w-0 flex-1 flex-col"><span className="flex items-center justify-between gap-2 font-semibold text-[#173c39] dark:text-white"><span>{title}</span><ArrowRight size={16} className="shrink-0 text-[#b97918] transition group-hover:translate-x-1" /></span><span className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{text}</span><span className="mt-auto pt-3 text-[11px] font-bold uppercase tracking-[.12em] text-[#a66016] dark:text-[#f4b942]">0{index + 1}</span></span>
                    </Link>)}
                </div>
            </div>
        </section>

        <section className="bg-[#173c39] px-5 py-16 text-white lg:px-8 lg:py-20">
            <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.78fr_1.22fr] lg:items-center">
                <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#f4b942]">A clear next step</p><h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight sm:text-4xl">Send a report with confidence.</h2><p className="mt-4 max-w-md leading-7 text-[#c7d8cf]">You will get a reference number after submitting. Include a clear location and description so the right team can review it.</p><Link to="/report/complaint" className="mt-6 inline-flex items-center gap-2 font-bold text-[#f4b942] hover:text-white">Start a report <ArrowRight size={16} /></Link></div>
                <div className="grid gap-3 sm:grid-cols-3">
                    {[['01', 'Tell us what happened', 'Choose a service and describe the issue in your own words.'], ['02', 'Add where it happened', 'A clear landmark or address helps the Assembly route your report.'], ['03', 'Keep your reference', 'Use the reference number if you need to follow up with the Assembly.']].map(([number, title, text]) => <article key={number} className="rounded-2xl border border-white/15 bg-white/[.06] p-5"><span className="font-mono text-sm font-bold text-[#f4b942]">{number}</span><h3 className="mt-5 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#c7d8cf]">{text}</p></article>)}
                </div>
            </div>
        </section>

        <section className="px-5 py-16 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#a66016]">Stay involved</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#173c39] dark:text-white sm:text-4xl">Your assembly, more accessible.</h2><p className="mt-3 max-w-xl text-[#62766f] dark:text-[#c1d2c8]">Find official information and ways to take part in decisions shaping your area.</p></div><Link to="/assembly" className="hidden items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad] sm:inline-flex">Explore assembly <ArrowRight size={16} /></Link></div>
                <div className="grid gap-4 md:grid-cols-3">
                    {[
                        { title: 'Public notices', text: 'Read announcements and service changes from the Assembly.', to: '/assembly/announcements', icon: Megaphone, image: '/assets/images/hero/assembly.jpg' },
                        { title: 'Development projects', text: 'See current public works, locations and progress.', to: '/assembly/projects', icon: Landmark, image: '/assets/images/projects/road.jpg' },
                        { title: 'Meetings and events', text: 'Look for public meetings and community activities.', to: '/assembly/events', icon: CalendarDays, image: '/assets/images/hero/community.png' },
                    ].map(({ title, text, to, icon: Icon, image }) => <Link to={to} key={title} className="group overflow-hidden rounded-2xl border border-[#e1e6e0] bg-white dark:border-[#29463f] dark:bg-[#172e2a]"><div className="relative h-44 overflow-hidden bg-[#dce8df]"><img src={image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-[#102b27]/65 to-transparent" /><span className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#175c4c]"><Icon size={20} /></span></div><div className="p-5"><h3 className="flex items-center justify-between gap-2 text-lg font-semibold text-[#173c39] dark:text-white">{title}<ArrowRight size={16} className="text-[#b97918] transition group-hover:translate-x-1" /></h3><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{text}</p></div></Link>)}
                </div>
            </div>
        </section>

        <section className="bg-[#f3f2e9] px-5 py-16 dark:bg-[#142a27] lg:px-8 lg:py-20">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#a66016]">From your Assembly</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#173c39] dark:text-white sm:text-4xl">Local information that matters.</h2></div><Link to="/assembly" className="inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Explore all updates <ArrowRight size={16} /></Link></div>
                <div className="grid gap-4 lg:grid-cols-3">
                    <article className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f1e8] text-[#175c4c] dark:bg-[#24483e] dark:text-[#a8d6ba]"><Megaphone size={20} /></span><h3 className="mt-5 text-xl font-semibold text-[#173c39] dark:text-white">Public notices</h3>{notices.length ? <ul className="mt-4 divide-y divide-[#edf0ee] dark:divide-[#29463f]">{notices.map((item) => <li key={item.id} className="py-3 first:pt-0"><p className="font-medium text-[#173c39] dark:text-white">{item.title}</p><p className="mt-1 line-clamp-2 text-sm text-[#62766f] dark:text-[#c1d2c8]">{String(item.summary ?? '')}</p></li>)}</ul> : <p className="mt-3 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{assemblyFallback}</p>}<Link to="/assembly/announcements" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">View notices <ArrowRight size={15} /></Link></article>
                    <article className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8edf4] text-[#175c4c] dark:bg-[#24483e] dark:text-[#a8d6ba]"><Building2 size={20} /></span><h3 className="mt-5 text-xl font-semibold text-[#173c39] dark:text-white">Public projects</h3>{currentProjects.length ? <ul className="mt-4 divide-y divide-[#edf0ee] dark:divide-[#29463f]">{currentProjects.map((item) => <li key={item.id} className="py-3 first:pt-0"><p className="font-medium text-[#173c39] dark:text-white">{item.title}</p><p className="mt-1 text-sm capitalize text-[#62766f] dark:text-[#c1d2c8]">{String(item.status ?? 'planned').replace('_', ' ')}{item.location ? `  -  ${item.location}` : ''}</p></li>)}</ul> : <p className="mt-3 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{assemblyFallback}</p>}<Link to="/assembly/projects" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Explore projects <ArrowRight size={15} /></Link></article>
                    <article className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5ebd9] text-[#a66016] dark:bg-[#3a3120] dark:text-[#f4b942]"><CalendarDays size={20} /></span><h3 className="mt-5 text-xl font-semibold text-[#173c39] dark:text-white">Upcoming events</h3>{upcomingEvents.length ? <ul className="mt-4 divide-y divide-[#edf0ee] dark:divide-[#29463f]">{upcomingEvents.map((item) => <li key={item.id} className="py-3 first:pt-0"><p className="font-medium text-[#173c39] dark:text-white">{item.title}</p><p className="mt-1 text-sm text-[#62766f] dark:text-[#c1d2c8]">{new Date(String(item.starts_at)).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}{item.venue ? `  -  ${item.venue}` : ''}</p></li>)}</ul> : <p className="mt-3 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{assemblyFallback}</p>}<Link to="/assembly/events" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">See event calendar <ArrowRight size={15} /></Link></article>
                </div>
            </div>
        </section>

        <section className="bg-[#ecefe7] px-5 py-14 dark:bg-[#142a27] lg:px-8">
            <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[.7fr_1.3fr]">
                <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#a66016]">Good to know</p><h2 className="mt-2 text-3xl font-semibold text-[#173c39] dark:text-white">A few helpful answers.</h2><p className="mt-3 leading-7 text-[#62766f] dark:text-[#c1d2c8]">Need something else? The community team can point you in the right direction.</p><Link to="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Contact the assembly <ArrowRight size={16} /></Link></div>
                <div className="divide-y divide-[#d4ddd4] rounded-2xl border border-[#d4ddd4] bg-white px-5 dark:divide-[#29463f] dark:border-[#29463f] dark:bg-[#172e2a]">
                    {[
                        ['What do I need to make a report?', 'Add your name, a clear location and a description. Phone number and email are optional.'],
                        ['Can I use the report form for an emergency?', 'No. The form is not monitored as an emergency line. Call 112 if anyone is in immediate danger.'],
                        ['How do I follow up on a report?', 'Keep your reference number and contact the Assembly through the contact page.'],
                    ].map(([question, answer]) => <details key={question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#173c39] marker:hidden dark:text-white"><span>{question}</span><span className="text-xl text-[#a66016] transition group-open:rotate-45">+</span></summary><p className="mt-3 max-w-2xl pr-8 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{answer}</p></details>)}
                </div>
            </div>
        </section>
    </>;
}
function Page({ title, eyebrow, intro, children }: { title: string; eyebrow: string; intro: string; children: React.ReactNode }) { return <section className="page-shell bg-[#f7f8f3] px-5 py-8 dark:bg-[#102321] sm:py-12 lg:px-8 lg:py-14"><div className="mx-auto max-w-7xl"><header className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#e8eee7] px-6 py-8 dark:bg-[#173c39] sm:px-10 sm:py-11"><div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 z-0 h-80 w-80 rounded-full border-[36px] border-white/35 dark:border-white/5" /><div aria-hidden="true" className="pointer-events-none absolute -right-4 -top-16 z-0 h-56 w-56 rounded-full border border-[#c7d6c9] dark:border-white/10" /><div className="relative z-10"><p className="inline-flex rounded-full bg-white/75 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.16em] text-[#a66016] dark:bg-white/10 dark:text-[#f4b942]">{eyebrow}</p><h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-[#173c39] dark:text-white md:text-5xl">{title}</h1><p className="mt-4 max-w-2xl text-base leading-7 text-[#526962] dark:text-[#c1d2c8] md:text-lg">{intro}</p></div></header><div className="pt-8 sm:pt-10">{children}</div></div></section>; }

function Community() {
    const options = [
        { title: 'Report a community issue', description: 'Tell us about a broken streetlight, drainage problem, unsafe road or public service concern.', to: '/report/complaint', icon: FileText, tint: 'bg-[#e7f1e8]' },
        { title: 'Waste and sanitation', description: 'Report missed collection, illegal dumping or a sanitation concern in your area.', to: '/report/waste', icon: Recycle, tint: 'bg-[#f3f0dc]' },
        { title: 'Share a suggestion', description: 'Put forward an idea that could improve services or daily life in your neighborhood.', to: '/report/suggestion', icon: Megaphone, tint: 'bg-[#f5ebd9]' },
        { title: 'Emergency support', description: 'Find urgent contacts, hospitals and other emergency information.', to: '/emergency', icon: CircleAlert, tint: 'bg-[#f8e8e2]' },
    ];
    return <Page title="Community services" eyebrow="Resident help desk" intro="Start with the service you need. Reports go to the Assembly for review; urgent emergencies should always be called in.">
        <div className="grid gap-4 md:grid-cols-2">{options.map(({ title, description, to, icon: Icon, tint }) => <Link to={to} key={title} className="group flex gap-5 rounded-2xl border border-[#e0e6df] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-[#29463f] dark:bg-[#172e2a]"><span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tint} text-[#175c4c] dark:bg-[#24483e] dark:text-[#a8d6ba]`}><Icon size={22} /></span><span><span className="flex items-center gap-2 text-xl font-semibold text-[#173c39] dark:text-white">{title}<ArrowRight size={16} className="text-[#b97918] transition group-hover:translate-x-1" /></span><span className="mt-2 block text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{description}</span></span></Link>)}</div>
        <div className="mt-8 grid gap-6 rounded-2xl bg-[#173c39] p-6 text-white md:grid-cols-[1fr_auto] md:items-center md:p-8"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#f4b942]">Before you submit</p><h2 className="mt-2 text-xl font-semibold">A clear location helps the team act.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#c7d8cf]">Include a nearby landmark and describe what happened. You will receive a reference number when your report is submitted.</p></div><a href="tel:112" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f4b942] px-5 py-3 font-bold text-[#173c39]">Immediate danger? Call 112 <Phone size={17} /></a></div>
        <div className="mt-10 grid gap-4 md:grid-cols-2"><Link to="/community/lost-found" className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#a66016]">Community board</p><h2 className="mt-2 text-xl font-semibold text-[#173c39] dark:text-white">Lost and found</h2><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">Get practical guidance for recovering a lost item or handing in something you found.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">See guidance <ArrowRight size={15} /></span></Link><Link to="/contact" className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#a66016]">Need a person?</p><h2 className="mt-2 text-xl font-semibold text-[#173c39] dark:text-white">Contact the Assembly</h2><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">Find which service to use and the information to include.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Contact options <ArrowRight size={15} /></span></Link></div>
    </Page>;
}

function LostFound() {
    return <Page title="Lost and found" eyebrow="Community guidance" intro="If you have lost an item or found something in a public place, these steps can help it get back to its owner.">
        <div className="grid gap-5 lg:grid-cols-2">
            <article className="rounded-2xl border border-[#dce5da] bg-white p-7 dark:border-[#29463f] dark:bg-[#172e2a]"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f3f0dc] text-[#175c4c] dark:bg-[#3a3524] dark:text-[#e7d98f]"><Search /></div><p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-[#a66016]">Looking for an item?</p><h2 className="mt-2 text-2xl font-semibold text-[#173c39] dark:text-white">Start with the place you last saw it.</h2><ol className="mt-5 space-y-3 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]"><li className="flex gap-3"><span className="font-mono font-bold text-[#b97918]">01</span>Contact the venue, transport operator or office where it may have been left.</li><li className="flex gap-3"><span className="font-mono font-bold text-[#b97918]">02</span>Share a clear description and when you last had the item.</li><li className="flex gap-3"><span className="font-mono font-bold text-[#b97918]">03</span>For identity documents or valuables, contact the police directly.</li></ol></article>
            <article className="rounded-2xl border border-[#dce5da] bg-white p-7 dark:border-[#29463f] dark:bg-[#172e2a]"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e7f1e8] text-[#175c4c] dark:bg-[#24483e] dark:text-[#a8d6ba]"><BadgeCheck /></div><p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-[#a66016]">Found an item?</p><h2 className="mt-2 text-2xl font-semibold text-[#173c39] dark:text-white">Help keep it safe.</h2><p className="mt-4 text-sm leading-7 text-[#62766f] dark:text-[#c1d2c8]">Hand it to the venue's reception, security desk or the nearest Assembly office. Avoid posting personal documents, bank cards or identifying details online.</p><Link to="/contact" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#175c4c] px-5 py-3 font-bold text-white">Find Assembly contacts <ArrowRight size={16} /></Link></article>
        </div>
        <p className="mt-6 rounded-xl bg-[#ecefe7] p-4 text-sm leading-6 text-[#526962] dark:bg-[#1b3732] dark:text-[#c1d2c8]">This portal does not yet host a public item listing board. Contact the relevant venue or Assembly office so personal belongings are handled safely.</p>
    </Page>;
}
function Field({ name, label, type = 'text', required = false }: { name: string; label: string; type?: string; required?: boolean }) { const autoComplete = name === 'name' ? 'name' : name === 'email' ? 'email' : name === 'phone' ? 'tel' : name === 'location' ? 'street-address' : undefined; return <label className="block text-sm font-bold dark:text-white">{label}<input name={name} type={type} required={required} autoComplete={autoComplete} className="mt-2 w-full rounded-xl border border-[#cddbd1] bg-[#fbfcf9] p-3 font-normal dark:border-slate-600 dark:bg-[#102321] dark:text-white" /></label>; }

function Report({ kind }: { kind: ReportKind }) {
    const [submission, setSubmission] = useState<{ reference?: string; created_at?: string } | null>(null);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const labels: Record<ReportKind, string> = { waste: 'Waste report', complaint: 'Complaint centre', suggestion: 'Suggestion box', emergency: 'Emergency report' };
    const intros: Record<ReportKind, string> = { waste: 'Tell us where the sanitation issue is and what needs attention.', complaint: 'Describe the local service issue and where it is happening.', suggestion: 'Share your idea for improving a service or your neighborhood.', emergency: 'This form is not monitored as an emergency line. Call 112 if anyone is in immediate danger.' };
    const submit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);
        const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
        const payload: ReportPayload = { kind, name: data.name, email: data.email, phone: data.phone, location: data.location, description: data.description, priority: data.priority };
        try { setSubmission(await submitReport(payload)); } catch (submissionError) { setError(submissionError instanceof Error ? submissionError.message : 'Something went wrong.'); } finally { setIsSubmitting(false); }
    };
    return <Page title={labels[kind]} eyebrow="Digital service" intro={intros[kind]}>{submission ? <div role="status" className="max-w-2xl rounded-2xl border border-[#dce5da] bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-[#1b3732]"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e6f3df] text-[#175c4c] dark:bg-[#24483e] dark:text-[#9cc9ad]"><CheckCircle2 /></div><h2 className="mt-5 text-2xl font-bold dark:text-white">Thank you. Your report is recorded.</h2><dl className="mt-5 grid gap-3 text-[#52706a] dark:text-[#c1d2c8]"><div><dt className="text-sm font-bold">Reference number</dt><dd className="font-mono text-lg font-bold text-[#175c4c] dark:text-[#f4b942]">{submission.reference ?? 'Processing reference'}</dd></div><div><dt className="text-sm font-bold">Submitted</dt><dd>{submission.created_at ? new Date(submission.created_at).toLocaleString() : 'Just now'}</dd></div></dl><p className="mt-5 text-[#52706a] dark:text-[#c1d2c8]">Your report will be reviewed and routed to the appropriate team. Keep this reference number for follow-up.</p>{kind === 'emergency' && <p className="mt-3 rounded-xl bg-[#fbe3dc] p-3 font-semibold text-[#7d3a2b]">For an immediate threat to life or safety, call 112 now.</p>}<Link to="/" className="mt-6 inline-flex rounded-full bg-[#175c4c] px-5 py-3 font-bold text-white">Return home</Link></div> : <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-2xl border border-[#dce5da] bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-[#1b3732] md:p-8">{kind === 'emergency' && <p className="rounded-xl border border-[#efc0b2] bg-[#fff1ec] p-4 text-sm font-semibold leading-6 text-[#7d3a2b] dark:border-[#854d41] dark:bg-[#492c28] dark:text-[#ffd0c5]">If anyone is in immediate danger, call <a className="underline underline-offset-2" href="tel:112">112 now</a>. This form is not monitored as an emergency line.</p>}<div className="rounded-xl bg-[#f4f7f4] p-4 dark:bg-[#203933]"><p className="font-semibold text-[#173c39] dark:text-white">Your details</p><p className="mt-1 text-sm text-[#62766f] dark:text-[#c1d2c8]">Name and location are required. Phone and email are optional.</p></div><div className="grid gap-5 md:grid-cols-2"><Field name="name" label="Full name" required /><Field name="phone" label="Phone number" type="tel" /><Field name="email" label="Email address" type="email" /><Field name="location" label="Where did this happen?" required /></div>{kind !== 'suggestion' && <label className="block text-sm font-bold dark:text-white">How urgent is it?<select name="priority" defaultValue="Medium" className="mt-2 w-full rounded-xl border border-[#cddbd1] bg-[#fbfcf9] p-3 font-normal dark:border-slate-600 dark:bg-[#102321] dark:text-white"><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></label>}<label className="block text-sm font-bold dark:text-white">{kind === 'suggestion' ? 'Your idea' : 'What happened?'}<textarea name="description" required minLength={10} rows={5} className="mt-2 w-full rounded-xl border border-[#cddbd1] bg-[#fbfcf9] p-3 font-normal dark:border-slate-600 dark:bg-[#102321] dark:text-white" placeholder={kind === 'suggestion' ? 'Describe the improvement you would like to see...' : 'Describe the issue, when you noticed it, and anything that could help the team respond...'} /></label>{error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}<button disabled={isSubmitting} className="rounded-full bg-[#175c4c] px-6 py-3 font-bold text-white hover:bg-[#0e4439] disabled:cursor-wait disabled:opacity-65">{isSubmitting ? 'Submitting...' : 'Submit report'}</button></form>}</Page>;
}

function Assembly() {
    return <Page title="Assembly updates" eyebrow="Open local government" intro="Follow announcements, public projects and events from your Municipal Assembly.">
        <div className="grid gap-5 md:grid-cols-3">
            <InfoCard icon={Megaphone} title="Announcements" text="Official notices, public meetings and service updates." to="/assembly/announcements" color="bg-[#e6f3df]" />
            <InfoCard icon={Landmark} title="Development projects" text="See where public investment is going and track progress." to="/assembly/projects" color="bg-[#fff0cf]" />
            <InfoCard icon={CalendarDays} title="Community events" text="Find upcoming forums, exercises and town hall meetings." to="/assembly/events" color="bg-[#e8e7f6]" />
        </div>
        <div className="mt-10 grid gap-6 rounded-2xl bg-[#173c39] p-7 text-white md:grid-cols-[1fr_auto] md:items-center"><div><p className="font-mono text-xs uppercase tracking-[.18em] text-[#f4b942]">Have a question?</p><h2 className="mt-3 text-2xl">Take part in local decisions.</h2><p className="mt-2 max-w-xl text-[#c1d2c8]">Read public notices for consultation windows and meeting announcements, or contact the Assembly to ask about upcoming sessions.</p></div><Link to="/contact" className="inline-flex items-center gap-2 rounded-xl bg-[#f4b942] px-5 py-3 font-bold text-[#173c39]">Contact the Assembly <ArrowRight size={16} /></Link></div>
    </Page>;
}

function InfoCard({ icon: Icon, title, text, to, color }: { icon: typeof Bell; title: string; text: string; to: string; color: string }) { const content = <><Icon className="text-[#175c4c] dark:text-[#9cc9ad]" /><h2 className="mt-12 text-2xl font-bold text-[#173c39] dark:text-white">{title}</h2><p className="mt-2 leading-7 text-[#52706a] dark:text-[#c1d2c8]">{text}</p><span className="mt-7 inline-flex items-center gap-2 font-bold text-[#175c4c] dark:text-[#9cc9ad]">{to.startsWith('tel:') ? 'Call' : 'Explore'} <ArrowRight size={17} /></span></>; const className = `${color} dark:bg-[#1b3732] rounded-2xl p-7 transition hover:-translate-y-1 hover:shadow-md`; return to.startsWith('/') ? <Link to={to} className={className}>{content}</Link> : <a href={to} className={className} target={to.startsWith('http') ? '_blank' : undefined} rel={to.startsWith('http') ? 'noreferrer' : undefined}>{content}</a>; }

function Announcements() {
    const { items, loading, error } = usePublicContent('announcements');
    const notices = items.filter((item) => item.published === true);
    return <Page title="Public notices" eyebrow="Assembly noticeboard" intro="Official announcements, service updates and opportunities to take part.">
        {loading ? <p className="text-sm text-[#62766f] dark:text-[#c1d2c8]">Loading public notices...</p> : error ? <p role="status" className="rounded-xl bg-[#f5ebd9] p-4 text-sm text-[#704f1e]">Public notices are temporarily unavailable. Please try again later.</p> : notices.length ? <div className="space-y-4">{notices.map((item) => <article key={item.id} className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#a66016]">{item.audience === 'everyone' ? 'Public notice' : 'Resident update'}</p><h2 className="mt-2 text-xl font-semibold text-[#173c39] dark:text-white">{item.title}</h2><p className="mt-3 leading-7 text-[#62766f] dark:text-[#c1d2c8]">{String(item.summary ?? '')}</p>{item.published_at && <p className="mt-4 text-xs text-[#82958d]">Published {new Date(String(item.published_at)).toLocaleDateString()}</p>}</article>)}</div> : <div className="rounded-2xl border border-dashed border-[#b8cbbb] bg-white p-8 dark:border-[#36594e] dark:bg-[#172e2a]"><Megaphone className="text-[#175c4c] dark:text-[#9cc9ad]" /><h2 className="mt-4 text-xl font-semibold text-[#173c39] dark:text-white">No notices published yet</h2><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">When the Assembly publishes updates, you will find them here.</p></div>}
    </Page>;
}

function Projects() {
    const { items, loading, error } = usePublicContent('projects');
    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
    const visibleProjects = items.filter((item) => filter === 'all' || (filter === 'completed' ? item.status === 'completed' : item.status !== 'completed'));
    return <Page title="Public projects" eyebrow="Follow local investment" intro="See the development projects the Assembly has shared with the community.">
        {loading ? <p className="text-sm text-[#62766f] dark:text-[#c1d2c8]">Loading public projects...</p> : error ? <p role="status" className="rounded-xl bg-[#f5ebd9] p-4 text-sm text-[#704f1e]">Project updates are temporarily unavailable. Please try again later.</p> : items.length ? <>
            <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter projects">{([['all', 'All projects'], ['active', 'In progress'], ['completed', 'Completed']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === value ? 'bg-[#175c4c] text-white' : 'border border-[#dce5da] bg-white text-[#52706a] hover:bg-[#edf3ea] dark:border-[#29463f] dark:bg-[#172e2a] dark:text-[#c1d2c8]'}`}>{label}<span className="ml-2 text-xs opacity-75">{value === 'all' ? items.length : items.filter((project) => value === 'completed' ? project.status === 'completed' : project.status !== 'completed').length}</span></button>)}</div>
            {visibleProjects.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{visibleProjects.map((project) => <article key={project.id} className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><div className="flex items-start justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8edf4] text-[#175c4c] dark:bg-[#24483e] dark:text-[#a8d6ba]"><Landmark size={21} /></span><span className="rounded-full bg-[#e7f1e8] px-3 py-1 text-xs font-bold capitalize text-[#175c4c] dark:bg-[#24483e] dark:text-[#a8d6ba]">{String(project.status ?? 'planned').replace('_', ' ')}</span></div><h2 className="mt-5 text-xl font-semibold text-[#173c39] dark:text-white">{project.title}</h2>{project.location && <p className="mt-2 flex items-center gap-2 text-sm text-[#62766f] dark:text-[#c1d2c8]"><MapPin size={15} />{project.location}</p>}<p className="mt-4 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{String(project.description ?? '')}</p><div className="mt-6"><div className="flex justify-between text-xs font-semibold text-[#62766f] dark:text-[#c1d2c8]"><span>Progress</span><span>{Number(project.progress ?? 0)}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e5ece5] dark:bg-[#29463f]"><div className="h-full rounded-full bg-[#b97918]" style={{ width: `${Math.min(100, Math.max(0, Number(project.progress ?? 0)))}%` }} /></div></div></article>)}</div> : <p className="rounded-xl bg-[#ecefe7] p-5 text-sm text-[#526962] dark:bg-[#1b3732] dark:text-[#c1d2c8]">No projects match this filter.</p>}
        </> : <div className="rounded-2xl border border-dashed border-[#b8cbbb] bg-white p-8 dark:border-[#36594e] dark:bg-[#172e2a]"><Landmark className="text-[#175c4c] dark:text-[#9cc9ad]" /><h2 className="mt-4 text-xl font-semibold text-[#173c39] dark:text-white">No projects published</h2><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">Project updates will appear here when the Assembly shares them.</p><Link to="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Ask the Assembly <ArrowRight size={15} /></Link></div>}
    </Page>;
}
function Events() {
    const { items, loading, error } = usePublicContent('events');
    const events = items.filter((item) => item.published === true && new Date(String(item.starts_at)).getTime() >= Date.now()).sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));
    return <Page title="Meetings and events" eyebrow="Take part locally" intro="Find upcoming public meetings and community activities shared by the Assembly.">
        {loading ? <p className="text-sm text-[#62766f] dark:text-[#c1d2c8]">Loading events...</p> : error ? <p role="status" className="rounded-xl bg-[#f5ebd9] p-4 text-sm text-[#704f1e]">Event information is temporarily unavailable. Please try again later.</p> : events.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{events.map((event) => <article key={event.id} className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#a66016]">{new Date(String(event.starts_at)).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p><h2 className="mt-3 text-xl font-semibold text-[#173c39] dark:text-white">{event.title}</h2><p className="mt-3 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{String(event.description ?? '')}</p><p className="mt-4 flex items-center gap-2 text-sm font-medium text-[#175c4c] dark:text-[#9cc9ad]"><MapPin size={16} />{String(event.venue ?? 'Venue to be announced')}</p><p className="mt-2 text-sm text-[#62766f] dark:text-[#c1d2c8]">{new Date(String(event.starts_at)).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</p>{event.registration_url && <a href={String(event.registration_url)} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Registration details <ArrowRight size={15} /></a>}</article>)}</div> : <div className="rounded-2xl border border-dashed border-[#b8cbbb] bg-white p-8 dark:border-[#36594e] dark:bg-[#172e2a]"><CalendarDays className="text-[#175c4c] dark:text-[#9cc9ad]" /><h2 className="mt-4 text-xl font-semibold text-[#173c39] dark:text-white">No upcoming events listed</h2><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">Check back for town halls, cleanups and other community activities.</p><Link to="/assembly/announcements" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Read public notices <ArrowRight size={15} /></Link></div>}
    </Page>;
}
function About() { return <Page title="About Smart Community Portal" eyebrow="Connected governance" intro="A digital front door that helps residents and local government work together."><div className="grid items-center gap-10 lg:grid-cols-2"><div><h2 className="text-3xl font-semibold text-[#173c39] dark:text-white">Technology that feels local</h2><p className="mt-5 leading-8 text-[#62766f] dark:text-[#c1d2c8]">The portal brings community reports, emergency guidance, Assembly announcements and public information into one clear place.</p><p className="mt-4 leading-8 text-[#62766f] dark:text-[#c1d2c8]">It is designed to make everyday civic tasks easier to find, easier to understand and more accessible on a phone or computer.</p><Link to="/community" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#175c4c] px-5 py-3 font-bold text-white">Explore services <ArrowRight size={16} /></Link></div><img src="/assets/images/about/about.png" alt="Residents engaging with community services" className="w-full rounded-2xl" /></div><div className="mt-12 grid gap-4 md:grid-cols-3">{[['Accessible', 'Clear service paths designed for residents using different devices.'], ['Connected', 'A shared place for community information and Assembly updates.'], ['Practical', 'Direct routes to reporting, local contacts and public notices.']].map(([title, text]) => <article key={title} className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><h2 className="text-lg font-semibold text-[#173c39] dark:text-white">{title}</h2><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{text}</p></article>)}</div></Page>; }

function Contact() {
    return <Page title="Contact the Assembly" eyebrow="Get in touch" intro="Choose the best route for your question. For a service problem, submitting a report gives the Assembly the location and details it needs to review it.">
        <div className="grid gap-4 md:grid-cols-2">
            <article className="rounded-2xl border border-[#dce5da] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7f1e8] text-[#175c4c] dark:bg-[#24483e] dark:text-[#a8d6ba]"><FileText size={21} /></span><h2 className="mt-5 text-xl font-semibold text-[#173c39] dark:text-white">For a local service issue</h2><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">File a complaint or service request with your location and a short description. Keep the reference number after submitting.</p><Link to="/report/complaint" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#175c4c] dark:text-[#9cc9ad]">Start a report <ArrowRight size={15} /></Link></article>
            <article className="rounded-2xl border border-[#ead1c9] bg-[#fff7f3] p-6 dark:border-[#70443a] dark:bg-[#382823]"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f8e8e2] text-[#8f2f26] dark:bg-[#492c28] dark:text-[#ffad94]"><Phone size={21} /></span><h2 className="mt-5 text-xl font-semibold text-[#173c39] dark:text-white">For an emergency</h2><p className="mt-2 text-sm leading-6 text-[#704b43] dark:text-[#ffd0c5]">The portal is not monitored for urgent requests. Call Ghana's national emergency line if someone needs immediate help.</p><a href="tel:112" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8f2f26] px-4 py-2.5 font-bold text-white">Call 112 <ArrowRight size={15} /></a></article>
        </div>
        <div className="mt-6 rounded-2xl border border-dashed border-[#b8cbbb] bg-white p-6 dark:border-[#36594e] dark:bg-[#172e2a]"><Landmark className="text-[#175c4c] dark:text-[#9cc9ad]" /><h2 className="mt-4 text-lg font-semibold text-[#173c39] dark:text-white">Assembly office details</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">Official phone, address and office-hour details have not been published in this portal yet. We will add them here when verified information is available.</p></div>
    </Page>;
}
function EmergencyServices() {
    return <Page title="Emergency services" eyebrow="Help when it matters" intro="If you need immediate police, fire or ambulance support in Ghana, use the national emergency line.">
        <div className="overflow-hidden rounded-[1.75rem] bg-[#8f2f26] p-7 text-white shadow-lg sm:p-10"><div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#ffe1a4]">Immediate danger?</p><h2 className="mt-2 text-4xl font-bold sm:text-5xl">Call 112</h2><p className="mt-3 max-w-xl text-[#ffe9e1]">For urgent police, fire or medical help. This community portal is not an emergency response service.</p></div><a href="tel:112" className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-6 py-4 text-lg font-bold text-[#8f2f26] shadow-sm hover:bg-[#fff3e5]"><Phone size={20} /> Call emergency line</a></div></div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{[{ title: 'Police', description: 'For crime, immediate danger or urgent public safety concerns.', icon: ShieldCheck }, { title: 'Fire and rescue', description: 'For fire, rescue and urgent hazard response.', icon: Flame }, { title: 'Medical help', description: 'For urgent medical assistance and ambulance support.', icon: HeartPulse }].map(({ title, description, icon: Icon }) => <article key={title} className="rounded-2xl border border-[#e1e6e0] bg-white p-6 dark:border-[#29463f] dark:bg-[#172e2a]"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f8e8e2] text-[#8f2f26] dark:bg-[#492c28] dark:text-[#ffad94]"><Icon size={21} /></span><h3 className="mt-5 text-lg font-semibold text-[#173c39] dark:text-white">{title}</h3><p className="mt-2 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">{description}</p><a href="tel:112" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#8f2f26] dark:text-[#ffad94]">Call 112 <ArrowRight size={15} /></a></article>)}</div>
        <p className="mt-6 text-sm leading-6 text-[#62766f] dark:text-[#c1d2c8]">For non-urgent local service questions, <Link to="/contact" className="font-bold text-[#175c4c] underline underline-offset-2 dark:text-[#9cc9ad]">contact the Assembly</Link>. Do not use the report form for emergencies.</p>
    </Page>;
}

function EmergencyDirectory({ type }: { type: 'hospitals' | 'fire-service' | 'police' }) {
    const details = { hospitals: { title: 'Medical emergencies', label: 'Ambulance and urgent medical care', icon: Hospital }, 'fire-service': { title: 'Fire and rescue', label: 'Fire, rescue and urgent hazards', icon: Flame }, police: { title: 'Police assistance', label: 'Crime, immediate danger and public safety', icon: ShieldCheck } }[type];
    const Icon = details.icon;
    return <Page title={details.title} eyebrow="Emergency help" intro={`${details.label}. For immediate help anywhere in Ghana, call the national emergency line.`}>
        <div className="max-w-2xl rounded-2xl border border-[#ead1c9] bg-[#fff7f3] p-7 dark:border-[#70443a] dark:bg-[#382823]"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f8e8e2] text-[#8f2f26] dark:bg-[#492c28] dark:text-[#ffad94]"><Icon /></span><h2 className="mt-5 text-2xl font-semibold text-[#173c39] dark:text-white">Call emergency services on 112</h2><p className="mt-2 text-sm leading-6 text-[#704b43] dark:text-[#ffd0c5]">This portal does not have a verified directory of local facilities. For urgent help, call 112; for non-urgent location information, contact the Assembly.</p><div className="mt-6 flex flex-wrap gap-3"><a href="tel:112" className="inline-flex items-center gap-2 rounded-xl bg-[#8f2f26] px-5 py-3 font-bold text-white">Call 112 <Phone size={16} /></a><Link to="/contact" className="inline-flex items-center gap-2 rounded-xl border border-[#d7b9b0] px-5 py-3 font-bold text-[#704b43] dark:border-[#80594d] dark:text-[#ffd0c5]">Contact the Assembly <ArrowRight size={16} /></Link></div></div>
    </Page>;
}
function NotFound() { return <Page title="Page not found" eyebrow="404" intro="That destination is not part of the community portal."><Link to="/" className="inline-flex items-center gap-2 rounded-full bg-[#175c4c] px-5 py-3 font-bold text-white">Return home <ArrowRight size={17} /></Link></Page>; }

function ReportRoute() { const { kind = 'complaint' } = useParams(); const validKind: ReportKind = ['waste', 'complaint', 'suggestion', 'emergency'].includes(kind) ? kind as ReportKind : 'complaint'; return <Report kind={validKind} />; }

export default function App() {
    return <Routes>
        <Route path="/admin/login" element={<SecureAdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="reports/:id" element={<AdminReportDetail />} />
            <Route path="complaints" element={<AdminPlaceholder title="Complaints" />} />
            <Route path="emergencies" element={<AdminPlaceholder title="Emergencies" />} />
            <Route path="projects" element={<AdminContent type="projects" />} />
            <Route path="events" element={<AdminContent type="events" />} />
            <Route path="announcements" element={<AdminContent type="announcements" />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="staff" element={<AdminPlaceholder title="Staff" />} />
            <Route path="departments" element={<AdminPlaceholder title="Departments" />} />
            <Route path="settings" element={<AdminPlaceholder title="Settings" />} />
        </Route>
        <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Community />} />
            <Route path="/community" element={<Community />} />
            <Route path="/community/services" element={<Community />} />
            <Route path="/community/lost-found" element={<LostFound />} />
            <Route path="/community/waste-report" element={<Report kind="waste" />} />
            <Route path="/community/complaints" element={<Report kind="complaint" />} />
            <Route path="/community/suggestions" element={<Report kind="suggestion" />} />
            <Route path="/emergency" element={<EmergencyServices />} />
            <Route path="/emergency/emergency" element={<EmergencyServices />} />
            <Route path="/emergency/hospitals" element={<EmergencyDirectory type="hospitals" />} />
            <Route path="/emergency/fire-service" element={<EmergencyDirectory type="fire-service" />} />
            <Route path="/emergency/police" element={<EmergencyDirectory type="police" />} />
            <Route path="/report/:kind" element={<ReportRoute />} />
            <Route path="/assembly" element={<Assembly />} />
            <Route path="/assembly/assembly" element={<Assembly />} />
            <Route path="/assembly/announcements" element={<Announcements />} />
            <Route path="/assembly/projects" element={<Projects />} />
            <Route path="/assembly/events" element={<Events />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
        </Route>
    </Routes>;
}
