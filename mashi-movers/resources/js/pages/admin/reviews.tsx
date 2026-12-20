import { useForm } from '@inertiajs/react';
import { Plus, Star } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge, Card, DeleteButton, Field, MoveButtons, Toggle } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { btn, ui } from '@/lib/ui';

type R = { id: number; author: string; place: string | null; rating: number; body: string; source: string; visible: boolean };

function ReviewForm({ r, sources, done }: { r?: R; sources: string[]; done: () => void }) {
    const f = useForm({ author: r?.author ?? '', place: r?.place ?? '', rating: r?.rating ?? 5, body: r?.body ?? '', source: r?.source ?? 'manual', visible: r?.visible ?? true });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: done };
        if (r) f.put(`/admin/reviews/${r.id}`, opts); else f.post('/admin/reviews', opts);
    };
    return (
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <Field label="Customer name" error={f.errors.author}><input className={ui.input} value={f.data.author} onChange={(e) => f.setData('author', e.target.value)} /></Field>
            <Field label="Town (optional)" error={f.errors.place}><input className={ui.input} value={f.data.place} onChange={(e) => f.setData('place', e.target.value)} /></Field>
            <Field label="Stars" error={f.errors.rating}><select className={ui.input} value={f.data.rating} onChange={(e) => f.setData('rating', Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}</select></Field>
            <Field label="Where it came from" error={f.errors.source}><select className={ui.input} value={f.data.source} onChange={(e) => f.setData('source', e.target.value)}>{sources.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></Field>
            <Field className="sm:col-span-2" label="Review" error={f.errors.body} hint="Only add reviews you have permission to use."><textarea className={`${ui.input} py-2`} rows={4} value={f.data.body} onChange={(e) => f.setData('body', e.target.value)} /></Field>
            <div className="sm:col-span-2"><Toggle label="Show on the website" checked={f.data.visible} onChange={(v) => f.setData('visible', v)} /></div>
            <div className="flex gap-3 sm:col-span-2"><button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{r ? 'Save changes' : 'Add review'}</button><button type="button" onClick={done} className={btn('outline')}>Cancel</button></div>
        </form>
    );
}

export default function Reviews({ reviews, sources }: { reviews: R[]; sources: string[] }) {
    const [editing, setEditing] = useState<number | 'new' | null>(null);
    const close = () => setEditing(null);
    return (
        <AdminLayout title="Reviews">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className={ui.muted}>Add, edit, hide or reorder the reviews on your home page.</p>
                <button type="button" onClick={() => setEditing('new')} className={btn('indigo')}><Plus className="size-5" />Add review</button>
            </div>
            {editing === 'new' && <Card title="New review" className="mb-6"><ReviewForm sources={sources} done={close} /></Card>}
            <ul className={`${ui.card} divide-y divide-border`}>
                {reviews.map((r) => (
                    <li key={r.id} className="p-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="min-w-0 flex-1">
                                <p className="flex flex-wrap items-center gap-2 font-semibold text-foreground">{r.author}{r.place && <span className={`font-normal ${ui.muted}`}>· {r.place}</span>}
                                    <span className="inline-flex items-center gap-0.5 text-[#F2A900]"><Star className="size-4 fill-current" /><span className="text-foreground">{r.rating}</span></span></p>
                                <p className={`line-clamp-2 text-sm ${ui.muted}`}>{r.body}</p>
                            </div>
                            <Badge tone="gray">{r.source}</Badge>
                            {!r.visible && <Badge tone="red">Hidden</Badge>}
                            <MoveButtons url={`/admin/reviews/${r.id}/move`} />
                            <button type="button" onClick={() => setEditing(editing === r.id ? null : r.id)} className={`${btn('outline')} !min-h-10 !px-4`}>{editing === r.id ? 'Close' : 'Edit'}</button>
                            <DeleteButton url={`/admin/reviews/${r.id}`} what={`the review from ${r.author}`} />
                        </div>
                        {editing === r.id && <div className="mt-4 border-t border-border pt-4"><ReviewForm r={r} sources={sources} done={close} /></div>}
                    </li>
                ))}
                {reviews.length === 0 && <li className={`p-6 ${ui.muted}`}>No reviews yet.</li>}
            </ul>
        </AdminLayout>
    );
}
