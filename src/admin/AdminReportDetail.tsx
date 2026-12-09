import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, CircleAlert, Clock3 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { reportApi, type ReportDetail, type ReportStatus } from '../lib/api/reports';

const statuses: { value: ReportStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' }, { value: 'assigned', label: 'Assigned' }, { value: 'in_progress', label: 'In progress' }, { value: 'escalated', label: 'Escalated' }, { value: 'resolved', label: 'Resolved' }, { value: 'closed', label: 'Closed' },
];

function DetailItem({ label, children }: { label: string; children: React.ReactNode }) {
    return <div><dt className="text-xs font-bold uppercase tracking-[.12em] text-[#52706a]">{label}</dt><dd className="mt-1 font-medium text-[#173c39]">{children}</dd></div>;
}

export function AdminReportDetail() {
    const { id } = useParams();
    const [report, setReport] = useState<ReportDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        if (!id) return;
        setLoading(true); setError('');
        try { setReport(await reportApi.get(id)); } catch (reason) { setError(reason instanceof Error ? reason.message : 'We couldn’t load this report.'); } finally { setLoading(false); }
    }, [id]);
    useEffect(() => { void load(); }, [load]);

    const perform = async (action: () => Promise<ReportDetail>, confirmation: string) => {
        setBusy(true); setError(''); setNotice('');
        try { setReport(await action()); setNotice(confirmation); } catch (reason) { setError(reason instanceof Error ? reason.message : 'We couldn’t update this report.'); } finally { setBusy(false); }
    };
    const changeStatus = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (id) void perform(() => reportApi.updateStatus(id, String(data.get('status')) as ReportStatus, String(data.get('note') || '')), 'Status updated and added to the activity history.');
    };
    const assign = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (id) void perform(() => reportApi.assign(id, { department: String(data.get('department') || ''), team: String(data.get('team') || ''), staff: String(data.get('staff') || '') }), 'Assignment saved and added to the activity history.');
    };

    if (loading) return <p className="text-[#52706a]">Loading report…</p>;
    if (error && !report) return <div className="rounded-2xl bg-[#fdf0ec] p-6"><h1 className="text-xl font-bold text-[#7d3a2b]">We couldn’t load this report.</h1><p className="mt-2 text-[#7d3a2b]">{error}</p><button onClick={() => void load()} className="mt-4 rounded-full bg-[#175c4c] px-4 py-2 font-bold text-white">Try again</button></div>;
    if (!report) return null;

    return <section className="max-w-6xl"><Link to="/admin/reports" className="inline-flex items-center gap-2 text-sm font-bold text-[#175c4c]"><ArrowLeft size={17} /> Back to reports</Link><div className="mt-5 flex flex-col gap-4 border-b border-[#dce5da] pb-6 lg:flex-row lg:items-start lg:justify-between"><div><p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#b97918]">{report.reference}</p><h1 className="mt-2 text-3xl font-bold">{report.title}</h1><p className="mt-2 capitalize text-[#52706a]">{report.kind} report · Submitted {new Date(report.created_at).toLocaleString()}</p></div><span className="rounded-full bg-[#edf3ea] px-3 py-2 text-sm font-bold capitalize text-[#175c4c]">{report.status.replace('_', ' ')}</span></div>
        {notice && <p className="mt-6 rounded-xl bg-[#e6f3df] p-3 font-medium text-[#175c4c]" role="status">{notice}</p>}{error && <p className="mt-6 rounded-xl bg-[#fbe3dc] p-3 font-medium text-[#7d3a2b]" role="alert">{error}</p>}
        <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_.8fr]"><div className="space-y-6"><article className="rounded-2xl border border-[#dce5da] bg-white p-6"><h2 className="text-xl font-bold">Report information</h2><p className="mt-5 whitespace-pre-wrap leading-7 text-[#52706a]">{report.description}</p><dl className="mt-6 grid gap-5 sm:grid-cols-2"><DetailItem label="Category">{report.kind}</DetailItem><DetailItem label="Location">{report.location}</DetailItem><DetailItem label="Priority">{report.priority}</DetailItem><DetailItem label="Current status">{report.status.replace('_', ' ')}</DetailItem></dl></article><article className="rounded-2xl border border-[#dce5da] bg-white p-6"><h2 className="text-xl font-bold">Reporter</h2><dl className="mt-5 grid gap-5 sm:grid-cols-2"><DetailItem label="Name">{report.reporter_name}</DetailItem><DetailItem label="Email">{report.reporter_email || 'Not provided'}</DetailItem><DetailItem label="Phone">{report.reporter_phone || 'Not provided'}</DetailItem></dl></article><article className="rounded-2xl border border-[#dce5da] bg-white p-6"><div className="flex items-center gap-2"><Clock3 size={20} className="text-[#175c4c]" /><h2 className="text-xl font-bold">Activity history</h2></div><ol className="mt-6 space-y-5 border-l-2 border-[#dce5da] pl-5">{report.activities.length ? report.activities.map((activity) => <li key={activity.id} className="relative"><span className="absolute -left-[1.78rem] top-1 h-3 w-3 rounded-full bg-[#b97918]" /><p className="font-bold">{activity.action}</p><p className="mt-1 text-sm text-[#52706a]">{activity.description}</p><p className="mt-1 text-xs text-[#52706a]">{new Date(activity.created_at).toLocaleString()}{activity.user_name ? ` · ${activity.user_name}` : ''}</p></li>) : <li className="text-[#52706a]">No activity has been recorded yet.</li>}</ol></article></div><aside className="space-y-6"><form onSubmit={assign} className="rounded-2xl border border-[#dce5da] bg-white p-6"><h2 className="text-xl font-bold">Assignment</h2><div className="mt-5 space-y-4"><label className="block text-sm font-bold">Department<input name="department" defaultValue={report.assigned_department ?? ''} className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" /></label><label className="block text-sm font-bold">Team<input name="team" defaultValue={report.assigned_team ?? ''} className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" /></label><label className="block text-sm font-bold">Staff member<input name="staff" defaultValue={report.assigned_staff ?? ''} className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" /></label></div><button disabled={busy} className="mt-5 w-full rounded-full bg-[#175c4c] px-4 py-3 font-bold text-white disabled:opacity-60">Save assignment</button></form><form onSubmit={changeStatus} className="rounded-2xl border border-[#dce5da] bg-white p-6"><h2 className="text-xl font-bold">Status workflow</h2><label className="mt-5 block text-sm font-bold">New status<select name="status" defaultValue={report.status} className="mt-2 w-full rounded-xl border border-[#cddbd1] bg-white p-3 font-normal">{statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select></label><label className="mt-4 block text-sm font-bold">Activity note<textarea name="note" rows={3} className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" placeholder="Explain this update" /></label><button disabled={busy} className="mt-5 w-full rounded-full bg-[#175c4c] px-4 py-3 font-bold text-white disabled:opacity-60">Update status</button></form><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1"><button disabled={busy} onClick={() => id && void perform(() => reportApi.escalate(id), 'Report escalated and added to the activity history.')} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e7b7aa] bg-[#fdf0ec] px-4 py-3 font-bold text-[#7d3a2b] disabled:opacity-60"><CircleAlert size={18} /> Escalate</button><button disabled={busy} onClick={() => id && void perform(() => reportApi.resolve(id), 'Report resolved and added to the activity history.')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e6f3df] px-4 py-3 font-bold text-[#175c4c] disabled:opacity-60"><CheckCircle2 size={18} /> Resolve</button></div></aside></div>
    </section>;
}
