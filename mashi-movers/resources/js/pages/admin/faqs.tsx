import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge, Card, DeleteButton, Field, MoveButtons, Toggle } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { btn, ui } from '@/lib/ui';

type Q = { id: number; question: string; answer: string; visible: boolean };

function FaqForm({ q, done }: { q?: Q; done: () => void }) {
    const f = useForm({ question: q?.question ?? '', answer: q?.answer ?? '', visible: q?.visible ?? true });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: done };
        if (q) f.put(`/admin/faqs/${q.id}`, opts); else f.post('/admin/faqs', opts);
    };
    return (
        <form onSubmit={submit} className="grid gap-4">
            <Field label="Question" error={f.errors.question}><input className={ui.input} value={f.data.question} onChange={(e) => f.setData('question', e.target.value)} /></Field>
            <Field label="Answer" error={f.errors.answer}><textarea className={`${ui.input} py-2`} rows={4} value={f.data.answer} onChange={(e) => f.setData('answer', e.target.value)} /></Field>
            <Toggle label="Show on the website" checked={f.data.visible} onChange={(v) => f.setData('visible', v)} />
            <div className="flex gap-3"><button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{q ? 'Save changes' : 'Add question'}</button><button type="button" onClick={done} className={btn('outline')}>Cancel</button></div>
        </form>
    );
}

export default function Faqs({ faqs }: { faqs: Q[] }) {
    const [editing, setEditing] = useState<number | 'new' | null>(null);
    const close = () => setEditing(null);
    return (
        <AdminLayout title="FAQ">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className={ui.muted}>Questions marked [Owner: …] still need your real answer.</p>
                <button type="button" onClick={() => setEditing('new')} className={btn('indigo')}><Plus className="size-5" />Add question</button>
            </div>
            {editing === 'new' && <Card title="New question" className="mb-6"><FaqForm done={close} /></Card>}
            <ul className={`${ui.card} divide-y divide-border`}>
                {faqs.map((q) => (
                    <li key={q.id} className="p-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{q.question}</p><p className={`line-clamp-1 text-sm ${ui.muted}`}>{q.answer}</p></div>
                            {q.answer.includes('[Owner') && <Badge tone="amber">Needs answer</Badge>}
                            {!q.visible && <Badge tone="gray">Hidden</Badge>}
                            <MoveButtons url={`/admin/faqs/${q.id}/move`} />
                            <button type="button" onClick={() => setEditing(editing === q.id ? null : q.id)} className={`${btn('outline')} !min-h-10 !px-4`}>{editing === q.id ? 'Close' : 'Edit'}</button>
                            <DeleteButton url={`/admin/faqs/${q.id}`} what="this question" />
                        </div>
                        {editing === q.id && <div className="mt-4 border-t border-border pt-4"><FaqForm q={q} done={close} /></div>}
                    </li>
                ))}
                {faqs.length === 0 && <li className={`p-6 ${ui.muted}`}>No questions yet.</li>}
            </ul>
        </AdminLayout>
    );
}
