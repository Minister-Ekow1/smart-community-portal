import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { contentApi, type ContentRecord, type ContentType } from '../lib/api/content';

const config: Record<ContentType, { title: string; description: string; fields: { name: string; label: string; type?: string; required?: boolean }[] }> = {
    projects: {
        title: 'Projects', description: 'Publish and track public works across the municipality.', fields: [
            { name: 'title', label: 'Project title', required: true }, { name: 'description', label: 'Description', type: 'textarea', required: true }, { name: 'location', label: 'Location' }, { name: 'status', label: 'Status', type: 'select' }, { name: 'progress', label: 'Progress (%)', type: 'number' }, { name: 'start_date', label: 'Start date', type: 'date' }, { name: 'end_date', label: 'End date', type: 'date' },
        ]
    },
    events: {
        title: 'Events', description: 'Manage town halls, cleanups, and community gatherings.', fields: [
            { name: 'title', label: 'Event title', required: true }, { name: 'description', label: 'Description', type: 'textarea', required: true }, { name: 'venue', label: 'Venue', required: true }, { name: 'starts_at', label: 'Starts', type: 'datetime-local', required: true }, { name: 'ends_at', label: 'Ends', type: 'datetime-local' }, { name: 'registration_url', label: 'Registration URL', type: 'url' }, { name: 'published', label: 'Published', type: 'checkbox' },
        ]
    },
    announcements: {
        title: 'Announcements', description: 'Write and publish official notices for residents.', fields: [
            { name: 'title', label: 'Headline', required: true }, { name: 'summary', label: 'Announcement', type: 'textarea', required: true }, { name: 'audience', label: 'Audience', type: 'select' }, { name: 'published', label: 'Published', type: 'checkbox' },
        ]
    },
};

function initialValue(type: ContentType, name: string) {
    if (name === 'status') return 'planned';
    if (name === 'audience') return 'everyone';
    if (name === 'progress') return 0;
    if (name === 'published') return type === 'events';
    return '';
}

export function AdminContent({ type }: { type: ContentType }) {
    const page = config[type];
    const [items, setItems] = useState<ContentRecord[]>([]);
    const [editing, setEditing] = useState<ContentRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const load = useCallback(async () => {
        setLoading(true); setError('');
        try { setItems(await contentApi.list(type)); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to load records.'); } finally { setLoading(false); }
    }, [type]);
    useEffect(() => { void load(); }, [load]);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const payload: Record<string, unknown> = {};
        page.fields.forEach((field) => { payload[field.name] = field.type === 'checkbox' ? data.get(field.name) === 'on' : data.get(field.name) ?? ''; });
        setSaving(true); setError(''); setNotice('');
        try {
            const saved = editing ? await contentApi.update(type, editing.id, payload) : await contentApi.create(type, payload);
            setItems((current) => editing ? current.map((item) => item.id === saved.id ? saved : item) : [saved, ...current]);
            setEditing(null); setNotice(`${page.title.slice(0, -1)} ${editing ? 'updated' : 'created'} successfully.`);
        } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to save this record.'); } finally { setSaving(false); }
    };
    const remove = async (item: ContentRecord) => {
        if (!window.confirm(`Delete “${item.title}”?`)) return;
        try { await contentApi.remove(type, item.id); setItems((current) => current.filter((entry) => entry.id !== item.id)); setNotice('Record deleted.'); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to delete this record.'); }
    };

    return <section className="max-w-6xl"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><div><p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#b97918]">Management</p><h1 className="mt-2 text-3xl font-bold">{page.title}</h1><p className="mt-2 text-[#52706a]">{page.description}</p></div><button onClick={() => setEditing(null)} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#175c4c] px-5 py-3 font-bold text-white"><Plus size={18} /> New {page.title.slice(0, -1)}</button></div>
        {notice && <p className="mt-6 rounded-xl bg-[#e6f3df] p-3 font-medium text-[#175c4c]" role="status">{notice}</p>}{error && <p className="mt-6 rounded-xl bg-[#fbe3dc] p-3 font-medium text-[#7d3a2b]" role="alert">{error}</p>}
        <div className="mt-8 grid gap-6 xl:grid-cols-[.8fr_1.2fr]"><form onSubmit={submit} className="rounded-2xl border border-[#dce5da] bg-white p-6"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">{editing ? 'Edit record' : 'Create record'}</h2>{editing && <button type="button" onClick={() => setEditing(null)} aria-label="Cancel editing"><X size={18} /></button>}</div><div className="mt-5 space-y-4">{page.fields.map((field) => <label key={field.name} className={`block text-sm font-bold ${field.type === 'checkbox' ? 'flex items-center gap-3' : ''}`}>{field.type === 'checkbox' ? <><input name={field.name} type="checkbox" defaultChecked={Boolean(editing?.[field.name] ?? initialValue(type, field.name))} className="h-4 w-4" />{field.label}</> : <>{field.label}{field.type === 'textarea' ? <textarea required={field.required} name={field.name} defaultValue={String(editing?.[field.name] ?? initialValue(type, field.name))} rows={4} className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" /> : field.type === 'select' ? <select name={field.name} defaultValue={String(editing?.[field.name] ?? initialValue(type, field.name))} className="mt-2 w-full rounded-xl border border-[#cddbd1] bg-white p-3 font-normal"><option value={type === 'projects' ? 'planned' : type === 'events' ? 'true' : 'everyone'}>{type === 'projects' ? 'Planned' : type === 'events' ? 'Published' : 'Everyone'}</option>{type === 'projects' && <><option value="in_progress">In progress</option><option value="completed">Completed</option></>}{type === 'announcements' && <><option value="residents">Residents</option><option value="staff">Staff</option></>}</select> : <input required={field.required} name={field.name} type={field.type ?? 'text'} defaultValue={String(editing?.[field.name] ?? initialValue(type, field.name))} className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" />}</>}</label>)}</div><button disabled={saving} className="mt-6 w-full rounded-full bg-[#175c4c] px-4 py-3 font-bold text-white disabled:opacity-60">{saving ? 'Saving…' : editing ? 'Save changes' : 'Create record'}</button></form>
            <div className="space-y-3">{loading ? <p className="text-[#52706a]">Loading records…</p> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-[#b8cbbb] bg-white p-8 text-[#52706a]">No records yet. Create the first one.</div> : items.map((item) => <article key={item.id} className="flex items-start justify-between gap-4 rounded-2xl border border-[#dce5da] bg-white p-5"><div><h2 className="font-bold">{item.title}</h2><p className="mt-2 line-clamp-2 text-sm text-[#52706a]">{String(item.description ?? item.summary ?? item.venue ?? '')}</p></div><div className="flex shrink-0 gap-1"><button onClick={() => setEditing(item)} className="rounded-lg p-2 text-[#175c4c] hover:bg-[#edf3ea]" aria-label={`Edit ${item.title}`}><Pencil size={17} /></button><button onClick={() => void remove(item)} className="rounded-lg p-2 text-[#7d3a2b] hover:bg-[#fbe3dc]" aria-label={`Delete ${item.title}`}><Trash2 size={17} /></button></div></article>)}</div></div>
    </section>;
}
