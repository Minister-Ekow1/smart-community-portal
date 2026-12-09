import { useOutletContext } from 'react-router-dom';
import type { CurrentUser } from '../lib/api/auth';

const metrics = ['Open Reports', 'Pending Reports', 'Urgent Cases', 'Resolved Today', 'Average Response Time', 'Active Field Teams'];

export function AdminDashboard() {
    const { user } = useOutletContext<{ user: CurrentUser }>();
    return <section><p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#b97918]">Overview</p><h1 className="mt-2 text-3xl font-bold">Good morning, {user.name.split(' ')[0]}.</h1><p className="mt-2 text-[#52706a]">Here’s what’s happening across the municipality today.</p><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{metrics.map((label) => <article key={label} className="rounded-2xl border border-[#dce5da] bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-[#52706a]">{label}</p><p className="mt-4 text-sm text-[#52706a]">Live service data will appear here when the reports API is connected.</p></article>)}</div></section>;
}

export function AdminPlaceholder({ title }: { title: string }) {
    return <section><p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#b97918]">Administration</p><h1 className="mt-2 text-3xl font-bold">{title}</h1><div className="mt-8 rounded-2xl border border-dashed border-[#b8cbbb] bg-white p-8 text-[#52706a]">This workspace is ready for its API-backed management tools.</div></section>;
}
