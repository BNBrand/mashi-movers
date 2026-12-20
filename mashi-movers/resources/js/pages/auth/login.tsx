import { Head, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';
import AuthLayout from '@/layouts/auth-layout';
import { btn, ui } from '@/lib/ui';

export default function Login({ status }: { status?: string }) {
    const f = useForm({ email: '', password: '', remember: false });
    const submit = (e: FormEvent) => { e.preventDefault(); f.post('/login', { onFinish: () => f.reset('password') }); };

    return (
        <AuthLayout title="Team sign in" description="Enter your email and password to open the dashboard.">
            <Head title="Sign in" />
            {status && <p role="status" className="mb-4 font-semibold text-[#128C4A] dark:text-[#4ADE80]">{status}</p>}
            <form onSubmit={submit} className="grid gap-4">
                <label className="grid gap-1.5 font-semibold text-foreground">Email
                    <input className={ui.input} type="email" autoComplete="username" autoFocus required value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} />
                    {f.errors.email && <span role="alert" className={`text-sm font-normal ${ui.redText}`}>{f.errors.email}</span>}
                </label>
                <label className="grid gap-1.5 font-semibold text-foreground">Password
                    <input className={ui.input} type="password" autoComplete="current-password" required value={f.data.password} onChange={(e) => f.setData('password', e.target.value)} />
                    {f.errors.password && <span role="alert" className={`text-sm font-normal ${ui.redText}`}>{f.errors.password}</span>}
                </label>
                <label className="flex min-h-11 items-center gap-3 text-foreground"><input type="checkbox" className="size-5 accent-[#3D47D1]" checked={f.data.remember} onChange={(e) => f.setData('remember', e.target.checked)} />Keep me signed in on this device</label>
                <button type="submit" disabled={f.processing} className={`${btn('indigo')} w-full disabled:opacity-60`}>{f.processing ? 'Signing in…' : 'Sign in'}</button>
                <p className="text-center text-sm text-muted-foreground">Forgot your password? Ask the owner to set a new one.</p>
            </form>
        </AuthLayout>
    );
}
