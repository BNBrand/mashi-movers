import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge, Card, DeleteButton, Field, MessageButtons, Toggle } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { formatPhone } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Truck = { id: number; name: string; plate: string | null; capacity: string | null; active: boolean; upcoming: number };
type Crew = { id: number; name: string; phone: string | null; email: string; active: boolean; upcoming: number };

function TruckForm({ t, done }: { t?: Truck; done: () => void }) {
    const f = useForm({ name: t?.name ?? '', plate: t?.plate ?? '', capacity: t?.capacity ?? '', active: t?.active ?? true });
    const submit = (e: FormEvent) => { e.preventDefault(); const o = { preserveScroll: true, onSuccess: done }; if (t) f.put(`/admin/trucks/${t.id}`, o); else f.post('/admin/trucks', o); };
    return (
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
            <Field label="Truck name" error={f.errors.name}><input className={ui.input} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} placeholder="26 ft box truck" /></Field>
            <Field label="Plate (optional)" error={f.errors.plate}><input className={ui.input} value={f.data.plate} onChange={(e) => f.setData('plate', e.target.value)} /></Field>
            <Field label="Size or capacity (optional)" error={f.errors.capacity}><input className={ui.input} value={f.data.capacity} onChange={(e) => f.setData('capacity', e.target.value)} placeholder="Fits a 3 bedroom home" /></Field>
            <div className="sm:col-span-3"><Toggle label="In service (can be booked)" checked={f.data.active} onChange={(v) => f.setData('active', v)} /></div>
            <div className="flex gap-3 sm:col-span-3"><button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{t ? 'Save truck' : 'Add truck'}</button><button type="button" onClick={done} className={btn('outline')}>Cancel</button></div>
        </form>
    );
}

export default function Fleet({ trucks, crew }: { trucks: Truck[]; crew: Crew[] }) {
    const [editing, setEditing] = useState<number | 'new' | null>(null);
    const close = () => setEditing(null);
    return (
        <AdminLayout title="Crew and trucks">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className={`${ui.display} text-3xl text-foreground`}>Trucks</h2>
                <button type="button" onClick={() => setEditing('new')} className={btn('indigo')}><Plus className="size-5" />Add truck</button>
            </div>
            {editing === 'new' && <Card title="New truck" className="mb-4"><TruckForm done={close} /></Card>}
            <ul className={`${ui.card} mb-10 divide-y divide-border`}>
                {trucks.map((t) => (
                    <li key={t.id} className="p-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{t.name}{t.plate ? ` · ${t.plate}` : ''}</p><p className={`text-sm ${ui.muted}`}>{t.capacity ?? 'No size noted'} · {t.upcoming} upcoming job{t.upcoming === 1 ? '' : 's'}</p></div>
                            {!t.active && <Badge tone="gray">Out of service</Badge>}
                            <button type="button" onClick={() => setEditing(editing === t.id ? null : t.id)} className={`${btn('outline')} !min-h-10 !px-4`}>{editing === t.id ? 'Close' : 'Edit'}</button>
                            <DeleteButton url={`/admin/trucks/${t.id}`} what={t.name} />
                        </div>
                        {editing === t.id && <div className="mt-4 border-t border-border pt-4"><TruckForm t={t} done={close} /></div>}
                    </li>
                ))}
                {trucks.length === 0 && <li className={`p-6 ${ui.muted}`}>No trucks yet. Add your trucks so jobs can be booked on them.</li>}
            </ul>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className={`${ui.display} text-3xl text-foreground`}>Crew</h2>
                <a href="/admin/users" className={`${btn('outline')} !min-h-11`}>Add or edit crew in Users</a>
            </div>
            <ul className={`${ui.card} divide-y divide-border`}>
                {crew.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center gap-3 p-4">
                        <div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{c.name}</p><p className={`text-sm ${ui.muted}`}>{c.phone ? formatPhone(c.phone.replace(/\D/g, '')) : 'No phone saved'} · {c.upcoming} upcoming job{c.upcoming === 1 ? '' : 's'}</p></div>
                        {!c.active && <Badge tone="gray">Off</Badge>}
                        {c.phone && <MessageButtons phone={c.phone.replace(/\D/g, '').slice(-10)} text="" />}
                    </li>
                ))}
                {crew.length === 0 && <li className={`p-6 ${ui.muted}`}>No crew members yet. Create accounts with the Crew role in Users.</li>}
            </ul>
        </AdminLayout>
    );
}
