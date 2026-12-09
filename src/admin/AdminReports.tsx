import { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Eye, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getReports, type AdminReport, type ReportFilters } from '../lib/api/reports';

const pageSize = 20;

const statusLabels: Record<AdminReport['status'], string> = {
    pending: 'Pending', assigned: 'Assigned', in_progress: 'In progress', escalated: 'Escalated', resolved: 'Resolved', closed: 'Closed',
};

const priorityLabels: Record<AdminReport['priority'], string> = {
    low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent',
};

function Badge({ value, type }: { value: string; type: 'status' | 'priority' }) {
    const urgent = value === 'urgent' || value === 'escalated';
    const complete = value === 'resolved' || value === 'closed';
    const tone = urgent ? 'bg-[#fbe3dc] text-[#7d3a2b]' : complete ? 'bg-[#e6f3df] text-[#175c4c]' : type === 'priority' && value === 'high' ? 'bg-[#fff0cf] text-[#8a5a11]' : 'bg-[#edf3ea] text-[#42675d]';
    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{type === 'status' ? statusLabels[value as AdminReport['status']] : priorityLabels[value as AdminReport['priority']]}</span>;
}

export function AdminReports() {
    const [filters, setFilters] = useState<ReportFilters>({ ordering: '-updated_at', page: 1 });
    const [reports, setReports] = useState<AdminReport[]>([]);
    const [count, setCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getReports(filters);
            setReports(response.results);
            setCount(response.count);
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'We couldn’t load the reports.');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { void load(); }, [load]);

    const update = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = event.target;
        setFilters((current) => ({ ...current, [name]: value, page: 1 }));
    };
    const page = filters.page ?? 1;
    const totalPages = Math.max(1, Math.ceil(count / pageSize));

    return <section>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div><p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#b97918]">Operations</p><h1 className="mt-2 text-3xl font-bold">Reports</h1><p className="mt-2 text-[#52706a]">Review, prioritize and route resident service requests.</p></div>
            <p className="text-sm font-semibold text-[#52706a]">{loading ? 'Loading reports…' : `${count} report${count === 1 ? '' : 's'} found`}</p>
        </div>

        <div className="mt-8 grid gap-3 rounded-2xl border border-[#dce5da] bg-white p-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="relative xl:col-span-2"><span className="sr-only">Search reports</span><Search className="pointer-events-none absolute left-3 top-3.5 text-[#52706a]" size={18} /><input name="search" value={filters.search ?? ''} onChange={update} placeholder="Search title, reference or location" className="w-full rounded-xl border border-[#cddbd1] py-3 pl-10 pr-3" /></label>
            <label><span className="sr-only">Status</span><select name="status" value={filters.status ?? ''} onChange={update} className="w-full rounded-xl border border-[#cddbd1] bg-white p-3"><option value="">All statuses</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label><span className="sr-only">Priority</span><select name="priority" value={filters.priority ?? ''} onChange={update} className="w-full rounded-xl border border-[#cddbd1] bg-white p-3"><option value="">All priorities</option>{Object.entries(priorityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label><span className="sr-only">Category</span><select name="kind" value={filters.kind ?? ''} onChange={update} className="w-full rounded-xl border border-[#cddbd1] bg-white p-3"><option value="">All categories</option><option value="waste">Waste</option><option value="complaint">Complaint</option><option value="suggestion">Suggestion</option><option value="emergency">Emergency</option></select></label>
            <label><span className="sr-only">Ward or location</span><input name="ward" value={filters.ward ?? ''} onChange={update} placeholder="Ward / location" className="w-full rounded-xl border border-[#cddbd1] p-3" /></label>
            <label className="relative"><span className="sr-only">Sort reports</span><ArrowUpDown className="pointer-events-none absolute left-3 top-3.5 text-[#52706a]" size={17} /><select name="ordering" value={filters.ordering ?? '-updated_at'} onChange={update} className="w-full rounded-xl border border-[#cddbd1] bg-white py-3 pl-9 pr-3"><option value="-updated_at">Recently updated</option><option value="-created_at">Newest first</option><option value="created_at">Oldest first</option><option value="priority">Priority</option></select></label>
        </div>

        {error ? <div className="mt-6 rounded-2xl border border-[#efd0c8] bg-[#fdf0ec] p-6"><h2 className="font-bold text-[#7d3a2b]">We couldn’t load the reports.</h2><p className="mt-2 text-[#7d3a2b]">{error}</p><button onClick={() => void load()} className="mt-4 rounded-full bg-[#175c4c] px-4 py-2 text-sm font-bold text-white">Try again</button></div> : loading ? <div className="mt-6 rounded-2xl border border-[#dce5da] bg-white p-8 text-[#52706a]">Loading reports…</div> : reports.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-[#b8cbbb] bg-white p-8"><h2 className="text-xl font-bold">No reports found.</h2><p className="mt-2 text-[#52706a]">Try changing your filters or search terms.</p></div> : <>
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#dce5da] bg-white"><table className="hidden min-w-full text-left text-sm lg:table"><thead className="bg-[#edf6f0] text-[#175c4c]"><tr>{['ID', 'Title', 'Category', 'Location', 'Priority', 'Status', 'Assigned team', 'Created', 'Updated', 'Actions'].map((heading) => <th key={heading} className="px-4 py-3 font-bold">{heading}</th>)}</tr></thead><tbody>{reports.map((report) => <tr key={report.id} className="border-t border-[#edf0ee]"><td className="px-4 py-4 font-mono text-xs font-bold text-[#b97918]">{report.reference}</td><td className="max-w-52 px-4 py-4 font-bold">{report.title}</td><td className="px-4 py-4 capitalize">{report.kind}</td><td className="px-4 py-4">{report.ward ?? report.location}</td><td className="px-4 py-4"><Badge value={report.priority} type="priority" /></td><td className="px-4 py-4"><Badge value={report.status} type="status" /></td><td className="px-4 py-4">{report.assigned_team ?? 'Unassigned'}</td><td className="px-4 py-4 whitespace-nowrap">{new Date(report.created_at).toLocaleDateString()}</td><td className="px-4 py-4 whitespace-nowrap">{new Date(report.updated_at).toLocaleDateString()}</td><td className="px-4 py-4"><Link to={`/admin/reports/${report.id}`} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-bold text-[#175c4c] hover:bg-[#edf3ea]"><Eye size={16} /> View</Link></td></tr>)}</tbody></table><div className="grid gap-3 p-4 lg:hidden">{reports.map((report) => <article key={report.id} className="rounded-xl border border-[#dce5da] p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-mono text-xs font-bold text-[#b97918]">{report.reference}</p><h2 className="mt-1 font-bold">{report.title}</h2></div><Badge value={report.priority} type="priority" /></div><p className="mt-3 text-sm text-[#52706a]">{report.kind} · {report.ward ?? report.location}</p><div className="mt-3 flex items-center justify-between"><Badge value={report.status} type="status" /><Link to={`/admin/reports/${report.id}`} className="font-bold text-[#175c4c]">View report</Link></div></article>)}</div></div>
            <nav className="mt-5 flex items-center justify-between" aria-label="Reports pagination"><p className="text-sm text-[#52706a]">Page {page} of {totalPages}</p><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setFilters((current) => ({ ...current, page: page - 1 }))} className="rounded-xl border border-[#cddbd1] p-2 disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={18} /></button><button disabled={page >= totalPages} onClick={() => setFilters((current) => ({ ...current, page: page + 1 }))} className="rounded-xl border border-[#cddbd1] p-2 disabled:opacity-40" aria-label="Next page"><ChevronRight size={18} /></button></div></nav>
        </>}
    </section>;
}
