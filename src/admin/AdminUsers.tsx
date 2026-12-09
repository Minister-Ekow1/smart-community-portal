import { FormEvent, useCallback, useEffect, useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import type { CurrentUser, UserRole } from '../lib/api/auth';
import { usersApi } from '../lib/api/users';

export function AdminUsers() {
    const { user } = useOutletContext<{ user: CurrentUser }>();
    const [users, setUsers] = useState<CurrentUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [creating, setCreating] = useState(false);

    const load = useCallback(async () => {
        setLoading(true); setError('');
        try { setUsers(await usersApi.list()); } catch (reason) { setError(reason instanceof Error ? reason.message : 'We couldn’t load users.'); } finally { setLoading(false); }
    }, []);
    useEffect(() => { if (user.role === 'administrator') void load(); else setLoading(false); }, [load, user.role]);

    const createUser = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        setCreating(true); setError(''); setNotice('');
        try {
            const created = await usersApi.create({
                name: String(data.get('name')), email: String(data.get('email')), password: String(data.get('password')),
                role: String(data.get('role')) as UserRole, department: String(data.get('department') || ''),
            });
            setUsers((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
            form.reset();
            setNotice(`${created.name} can now sign in with the account details you provided.`);
        } catch (reason) { setError(reason instanceof Error ? reason.message : 'We couldn’t create the user.'); } finally { setCreating(false); }
    };

    if (user.role !== 'administrator') return <section><h1 className="text-3xl font-bold">Users</h1><div className="mt-6 rounded-2xl bg-[#fdf0ec] p-6 text-[#7d3a2b]">Only administrators can manage municipal user accounts.</div></section>;

    return <section className="max-w-6xl"><p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#b97918]">Management</p><h1 className="mt-2 text-3xl font-bold">Users</h1><p className="mt-2 text-[#52706a]">Create and review municipal portal accounts.</p>
        <div className="mt-8 grid gap-6 xl:grid-cols-[.8fr_1.2fr]"><form onSubmit={createUser} className="rounded-2xl border border-[#dce5da] bg-white p-6"><div className="flex items-center gap-2"><UserPlus className="text-[#175c4c]" /><h2 className="text-xl font-bold">Create user</h2></div><div className="mt-5 space-y-4"><label className="block text-sm font-bold">Full name<input required name="name" className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" /></label><label className="block text-sm font-bold">Email address<input required name="email" type="email" autoComplete="email" className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" /></label><label className="block text-sm font-bold">Temporary password<input required name="password" type="password" minLength={12} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" /><span className="mt-1 block text-xs font-normal text-[#52706a]">At least 12 characters; share it securely.</span></label><label className="block text-sm font-bold">Role<select name="role" defaultValue="staff" className="mt-2 w-full rounded-xl border border-[#cddbd1] bg-white p-3 font-normal"><option value="administrator">Administrator</option><option value="staff">Staff</option><option value="viewer">Viewer</option></select></label><label className="block text-sm font-bold">Department <span className="font-normal">(optional)</span><input name="department" className="mt-2 w-full rounded-xl border border-[#cddbd1] p-3 font-normal" /></label></div><button disabled={creating} className="mt-6 w-full rounded-full bg-[#175c4c] px-4 py-3 font-bold text-white disabled:opacity-60">{creating ? 'Creating user…' : 'Create user'}</button></form><div><div className="flex items-center gap-2"><Users className="text-[#175c4c]" /><h2 className="text-xl font-bold">Portal users</h2></div>{notice && <p className="mt-4 rounded-xl bg-[#e6f3df] p-3 text-sm font-medium text-[#175c4c]" role="status">{notice}</p>}{error && <div className="mt-4 rounded-xl bg-[#fbe3dc] p-4 text-[#7d3a2b]" role="alert"><p>{error}</p><button onClick={() => void load()} className="mt-2 text-sm font-bold underline">Try again</button></div>}{loading ? <p className="mt-5 text-[#52706a]">Loading users…</p> : <div className="mt-5 overflow-hidden rounded-2xl border border-[#dce5da] bg-white"><table className="min-w-full text-left text-sm"><thead className="bg-[#edf6f0] text-[#175c4c]"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Department</th></tr></thead><tbody>{users.length ? users.map((member) => <tr key={member.id} className="border-t border-[#edf0ee]"><td className="px-4 py-3"><p className="font-bold">{member.name}</p><p className="text-[#52706a]">{member.email}</p></td><td className="px-4 py-3 capitalize">{member.role}</td><td className="px-4 py-3">{member.department ?? '—'}</td></tr>) : <tr><td className="px-4 py-6 text-[#52706a]" colSpan={3}>No users found.</td></tr>}</tbody></table></div>}</div></div>
    </section>;
}
