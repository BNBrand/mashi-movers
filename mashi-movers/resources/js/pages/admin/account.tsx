import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';
import AdminLayout from '@/layouts/admin-layout';
import { ROLE_LABELS, useAdmin } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

export default function Account() {
    const { admin, auth } = useAdmin();
    const f = useForm({ current_password: '', password: '', password_confirmation: '' });
    const submit = (e: FormEvent) => { e.preventDefault(); f.put('/admin/account/password', { preserveScroll: true, onSuccess: () => f.reset() }); };
    const field = (label: string, key: 'current_password' | 'password' | 'password_confirmation', auto: string) => (
        <label className="grid gap-1.5 font-semibold text-foreground">{label}
            <input className={ui.input} type="password" autoComplete={auto} value={f.data[key]} onChange={(e) => f.setData(key, e.target.value)} />
            {f.errors[key] && <span role="alert" className={`text-sm font-normal ${ui.redText}`}>{f.errors[key]}</span>}
        </label>
    );
    return (
        <AdminLayout title="My account">
            <div className={`${ui.card} mb-6 max-w-xl p-5`}>
                <p className="font-semibold text-foreground">{auth.user.name}</p>
                <p className={ui.muted}>{auth.user.email} · {ROLE_LABELS[admin.role ?? ''] ?? 'Team member'}</p>
            </div>
            <form onSubmit={submit} className={`${ui.card} grid max-w-xl gap-4 p-5`}>
                <h2 className={ui.h3}>Change my password</h2>
                {field('Current password', 'current_password', 'current-password')}
                {field('New password (at least 8 characters)', 'password', 'new-password')}
                {field('Repeat new password', 'password_confirmation', 'new-password')}
                <div><button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>Save new password</button></div>
            </form>
        </AdminLayout>
    );
}
