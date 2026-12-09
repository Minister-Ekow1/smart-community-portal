import { FormEvent, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../lib/api/auth';

export function AdminLogin() {
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await authApi.login(email, password);
            const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/admin';
            navigate(destination, { replace: true });
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'Unable to sign in.');
        } finally {
            setSubmitting(false);
        }
    };

    return <main className="grid min-h-screen place-items-center bg-[#f7f8f3] px-5 py-10">
        <section className="w-full max-w-md rounded-[2rem] border border-[#dce5da] bg-white p-7 shadow-xl shadow-[#173c39]/10 md:p-9">
            <p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#b97918]">Smart Community Portal</p>
            <h1 className="mt-3 text-3xl font-bold text-[#173c39]">Municipal operations</h1>
            <p className="mt-3 text-[#52706a]">Sign in with your staff account to access the administration portal.</p>
            <form className="mt-8 space-y-5" onSubmit={submit}>
                <label className="block text-sm font-bold text-[#173c39]">Email address
                    <input required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="mt-2 w-full rounded-xl border border-[#cddbd1] bg-[#fbfcf9] p-3 font-normal" />
                </label>
                <label className="block text-sm font-bold text-[#173c39]">Password
                    <input required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" className="mt-2 w-full rounded-xl border border-[#cddbd1] bg-[#fbfcf9] p-3 font-normal" />
                </label>
                {error && <p className="rounded-xl bg-[#fbe3dc] p-3 text-sm font-medium text-[#7d3a2b]" role="alert">{error}</p>}
                <button disabled={submitting} className="w-full rounded-full bg-[#175c4c] px-6 py-3 font-bold text-white disabled:cursor-wait disabled:opacity-70">{submitting ? 'Signing in…' : 'Sign in securely'}</button>
            </form>
        </section>
    </main>;
}
