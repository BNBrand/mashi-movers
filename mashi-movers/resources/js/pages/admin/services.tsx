import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge, Card, DeleteButton, Field, FileInput, MoveButtons, Toggle } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { thumb } from '@/lib/site';
import { btn, ui } from '@/lib/ui';

type Svc = { id: number; name: string; short: string; description: string | null; includes: string; image: string | null; icon: string; move_type: string; active: boolean };
const ICON_NAMES: Record<string, string> = { truck: 'Truck (moves)', route: 'Road (long distance)', zap: 'Lightning (express)', package: 'Box (packing)', hammer: 'Hammer (assembly)', bath: 'Hot tub', tv: 'TV', trash: 'Trash can' };

function ServiceForm({ svc, moveTypes, icons, done }: { svc?: Svc; moveTypes: string[]; icons: string[]; done: () => void }) {
    const f = useForm({
        name: svc?.name ?? '', short: svc?.short ?? '', description: svc?.description ?? '', includes: svc?.includes ?? '', icon: svc?.icon ?? 'truck',
        move_type: svc?.move_type ?? moveTypes[0], active: svc?.active ?? true, image: null as File | null,
    });
    const submit = (e: FormEvent) => { e.preventDefault(); f.post(svc ? `/admin/services/${svc.id}` : '/admin/services', { forceFormData: true, preserveScroll: true, onSuccess: done }); };
    return (
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <Field label="Service name" error={f.errors.name}><input className={ui.input} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
            <Field label="Quote form job type" error={f.errors.move_type} hint="What gets pre-selected when someone taps Get a quote on this card.">
                <select className={ui.input} value={f.data.move_type} onChange={(e) => f.setData('move_type', e.target.value)}>{moveTypes.map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field className="sm:col-span-2" label="One-line summary" error={f.errors.short}><input className={ui.input} value={f.data.short} onChange={(e) => f.setData('short', e.target.value)} /></Field>
            <Field className="sm:col-span-2" label="Longer description (optional)" error={f.errors.description}><textarea className={`${ui.input} py-2`} rows={3} value={f.data.description} onChange={(e) => f.setData('description', e.target.value)} /></Field>
            <Field className="sm:col-span-2" label="What is included" error={f.errors.includes} hint="One item per line. The first three show on the card."><textarea className={`${ui.input} py-2`} rows={4} value={f.data.includes} onChange={(e) => f.setData('includes', e.target.value)} /></Field>
            <Field label="Icon" error={f.errors.icon}><select className={ui.input} value={f.data.icon} onChange={(e) => f.setData('icon', e.target.value)}>{icons.map((i) => <option key={i} value={i}>{ICON_NAMES[i] ?? i}</option>)}</select></Field>
            <FileInput label={svc?.image ? 'Replace photo' : 'Photo'} current={svc?.image ? thumb(svc.image) : null} error={f.errors.image} onChange={(fs) => f.setData('image', fs[0] ?? null)} />
            <div className="sm:col-span-2"><Toggle label="Show this service on the website" checked={f.data.active} onChange={(v) => f.setData('active', v)} /></div>
            <div className="flex gap-3 sm:col-span-2">
                <button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{f.processing ? 'Saving…' : svc ? 'Save changes' : 'Add service'}</button>
                <button type="button" onClick={done} className={btn('outline')}>Cancel</button>
            </div>
        </form>
    );
}

export default function Services({ services, moveTypes, icons }: { services: Svc[]; moveTypes: string[]; icons: string[] }) {
    const [editing, setEditing] = useState<number | 'new' | null>(null);
    const close = () => setEditing(null);
    return (
        <AdminLayout title="Services">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className={ui.muted}>These are the service cards on your home page. Use the arrows to change their order.</p>
                <button type="button" onClick={() => setEditing('new')} className={btn('indigo')}><Plus className="size-5" />Add service</button>
            </div>
            {editing === 'new' && <Card title="New service" className="mb-6"><ServiceForm moveTypes={moveTypes} icons={icons} done={close} /></Card>}
            <ul className={`${ui.card} divide-y divide-border`}>
                {services.map((s) => (
                    <li key={s.id} className="p-4">
                        <div className="flex flex-wrap items-center gap-3">
                            {s.image ? <img src={thumb(s.image)} alt="" className="size-16 rounded-lg object-cover" /> : <div className="size-16 rounded-lg bg-[#3D47D1]/15" />}
                            <div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{s.name}</p><p className={`truncate text-sm ${ui.muted}`}>{s.short}</p></div>
                            {!s.active && <Badge tone="gray">Hidden</Badge>}
                            <MoveButtons url={`/admin/services/${s.id}/move`} />
                            <button type="button" onClick={() => setEditing(editing === s.id ? null : s.id)} className={`${btn('outline')} !min-h-10 !px-4`}>{editing === s.id ? 'Close' : 'Edit'}</button>
                            <DeleteButton url={`/admin/services/${s.id}`} what={s.name} />
                        </div>
                        {editing === s.id && <div className="mt-4 border-t border-border pt-4"><ServiceForm svc={s} moveTypes={moveTypes} icons={icons} done={close} /></div>}
                    </li>
                ))}
                {services.length === 0 && <li className={`p-6 ${ui.muted}`}>No services yet. Add your first one.</li>}
            </ul>
        </AdminLayout>
    );
}
