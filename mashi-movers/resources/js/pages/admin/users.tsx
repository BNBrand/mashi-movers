import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import AdminLayout from '@/layouts/admin-layout';
import { ROLES, ROLE_LABELS, useAdmin } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type U = { id: number; name: string; email: string; phone: string | null; role: string | null; active: boolean };
type Mode = { kind: 'new' } | { kind: 'edit'; user: U } | { kind: 'pw'; user: U } | null;

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <label className="grid gap-1.5 font-semibold text-foreground">{label}{children}
            {error && <span role="alert" className={`text-sm font-normal ${ui.redText}`}>{error}</span>}
        </label>
    );
}
const RoleSelect = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <select className={ui.input} value={value} onChange={(e) => onChange(e.target.value)}>{ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select>
);
const Actions = ({ busy, onCancel, label }: { busy: boolean; onCancel: () => void; label: string }) => (
    <div className="flex gap-3"><button type="submit" disabled={busy} className={`${btn('indigo')} disabled:opacity-60`}>{label}</button><button type="button" onClick={onCancel} className={btn('outline')}>Cancel</button></div>
);

function NewUser({ done }: { done: () => void }) {
    const f = useForm({ name: '', email: '', phone: '', password: '', role: 'staff' });
    const submit = (e: FormEvent) => { e.preventDefault(); f.post('/admin/users', { preserveScroll: true, onSuccess: done }); };
    return (
        <form onSubmit={submit} className={`${ui.card} mb-6 grid gap-4 p-5 sm:grid-cols-2`}>
            <h2 className={`${ui.h3} sm:col-span-2`}>Add a team member</h2>
            <Field label="Full name" error={f.errors.name}><input className={ui.input} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
            <Field label="Email (used to sign in)" error={f.errors.email}><input className={ui.input} type="email" value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} /></Field>
            <Field label="Phone (optional)" error={f.errors.phone}><input className={ui.input} type="tel" value={f.data.phone} onChange={(e) => f.setData('phone', e.target.value)} /></Field>
            <Field label="Starting password" error={f.errors.password}><input className={ui.input} type="text" autoComplete="off" value={f.data.password} onChange={(e) => f.setData('password', e.target.value)} /></Field>
            <Field label="Role" error={f.errors.role}><RoleSelect value={f.data.role} onChange={(v) => f.setData('role', v)} /></Field>
            <div className="sm:col-span-2"><Actions busy={f.processing} onCancel={done} label="Add user" /></div>
        </form>
    );
}

function EditUser({ user, done }: { user: U; done: () => void }) {
    const f = useForm({ name: user.name, email: user.email, phone: user.phone ?? '', role: user.role ?? 'staff', active: user.active });
    const submit = (e: FormEvent) => { e.preventDefault(); f.put(`/admin/users/${user.id}`, { preserveScroll: true, onSuccess: done }); };
    return (
        <form onSubmit={submit} className={`${ui.card} mb-6 grid gap-4 p-5 sm:grid-cols-2`}>
            <h2 className={`${ui.h3} sm:col-span-2`}>Edit {user.name}</h2>
            <Field label="Full name" error={f.errors.name}><input className={ui.input} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
            <Field label="Email" error={f.errors.email}><input className={ui.input} type="email" value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} /></Field>
            <Field label="Phone (optional)" error={f.errors.phone}><input className={ui.input} type="tel" value={f.data.phone} onChange={(e) => f.setData('phone', e.target.value)} /></Field>
            <Field label="Role" error={f.errors.role}><RoleSelect value={f.data.role} onChange={(v) => f.setData('role', v)} /></Field>
            <label className="flex min-h-12 items-center gap-3 self-end font-semibold text-foreground">
                <input type="checkbox" className="size-5 accent-[#3D47D1]" checked={f.data.active} onChange={(e) => f.setData('active', e.target.checked)} />
                Account is active (can sign in)
            </label>
            <div className="sm:col-span-2"><Actions busy={f.processing} onCancel={done} label="Save changes" /></div>
        </form>
    );
}

function ResetPassword({ user, done }: { user: U; done: () => void }) {
    const f = useForm({ password: '', password_confirmation: '' });
    const submit = (e: FormEvent) => { e.preventDefault(); f.put(`/admin/users/${user.id}/password`, { preserveScroll: true, onSuccess: done }); };
    return (
        <form onSubmit={submit} className={`${ui.card} mb-6 grid gap-4 p-5 sm:grid-cols-2`}>
            <h2 className={`${ui.h3} sm:col-span-2`}>New password for {user.name}</h2>
            <Field label="New password (at least 8 characters)" error={f.errors.password}><input className={ui.input} type="text" autoComplete="off" value={f.data.password} onChange={(e) => f.setData('password', e.target.value)} /></Field>
            <Field label="Repeat it"><input className={ui.input} type="text" autoComplete="off" value={f.data.password_confirmation} onChange={(e) => f.setData('password_confirmation', e.target.value)} /></Field>
            <p className={`text-sm sm:col-span-2 ${ui.muted}`}>They are signed out everywhere and must use the new password. Give it to them in person or by message.</p>
            <div className="sm:col-span-2"><Actions busy={f.processing} onCancel={done} label="Set password" /></div>
        </form>
    );
}

export default function Users({ users }: { users: U[] }) {
    const { auth } = useAdmin();
    const [mode, setMode] = useState<Mode>(null);
    const close = () => setMode(null);

    return (
        <AdminLayout title="Users">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className={ui.muted}>People who can sign in to this dashboard. There is no public sign-up.</p>
                <button type="button" onClick={() => setMode({ kind: 'new' })} className={btn('indigo')}><Plus className="size-5" />Add user</button>
            </div>

            {mode?.kind === 'new' && <NewUser done={close} />}
            {mode?.kind === 'edit' && <EditUser key={mode.user.id} user={mode.user} done={close} />}
            {mode?.kind === 'pw' && <ResetPassword key={mode.user.id} user={mode.user} done={close} />}

            <ul className={`${ui.card} divide-y divide-border`}>
                {users.map((u) => (
                    <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-foreground">{u.name}{u.id === auth.user.id && <span className={`ml-2 text-sm font-normal ${ui.muted}`}>(you)</span>}</p>
                            <p className={`truncate text-sm ${ui.muted}`}>{u.email}{u.phone ? ` · ${u.phone}` : ''}</p>
                        </div>
                        <span className="rounded-full bg-[#3D47D1] px-3 py-1 text-sm font-semibold text-white">{ROLE_LABELS[u.role ?? ''] ?? 'No role'}</span>
                        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${u.active ? 'bg-[#128C4A] text-white' : 'bg-[#E0121F] text-white'}`}>{u.active ? 'Active' : 'Off'}</span>
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setMode({ kind: 'edit', user: u })} className={`${btn('outline')} !min-h-11 !px-4`}>Edit</button>
                            <button type="button" onClick={() => setMode({ kind: 'pw', user: u })} className={`${btn('outline')} !min-h-11 !px-4`}>Reset password</button>
                        </div>
                    </li>
                ))}
            </ul>
        </AdminLayout>
    );
}
