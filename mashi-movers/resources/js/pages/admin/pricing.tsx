import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Card, DeleteButton, Field } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Rule = { id: number; label: string; value: number; unit: string | null };

function RuleForm({ r, done }: { r?: Rule; done: () => void }) {
    const f = useForm({ label: r?.label ?? '', value: r ? String(r.value) : '', unit: r?.unit ?? '' });
    const submit = (e: FormEvent) => { e.preventDefault(); const o = { preserveScroll: true, onSuccess: () => { f.reset(); done(); } }; if (r) f.put(`/admin/pricing/rules/${r.id}`, o); else f.post('/admin/pricing/rules', o); };
    return (
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
            <Field label="What it is" error={f.errors.label}><input className={ui.input} value={f.data.label} onChange={(e) => f.setData('label', e.target.value)} placeholder="2 movers and a truck" /></Field>
            <Field label="Price ($)" error={f.errors.value}><input className={ui.input} inputMode="decimal" value={f.data.value} onChange={(e) => f.setData('value', e.target.value)} /></Field>
            <Field label="Per (optional)" error={f.errors.unit}><input className={ui.input} value={f.data.unit} onChange={(e) => f.setData('unit', e.target.value)} placeholder="hour, mile, item" /></Field>
            <div className="flex gap-3 sm:col-span-3"><button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{r ? 'Save' : 'Add price'}</button><button type="button" onClick={done} className={btn('outline')}>Cancel</button></div>
        </form>
    );
}

const NAMES: Record<string, string> = { tpl_quote_ready: 'Quote ready', tpl_booking_confirmed: 'Booking confirmed', tpl_reminder: 'Reminder (day before)', tpl_review_request: 'Review request' };
const HINTS: Record<string, string> = {
    tpl_quote_ready: '{name} {number} {link} {total} {business}', tpl_booking_confirmed: '{name} {date} {time} {address} {business}',
    tpl_reminder: '{name} {date} {time} {address} {business}', tpl_review_request: '{name} {review_link} {business}',
};

export default function Pricing({ rules, templates }: { rules: Rule[]; templates: Record<string, string> }) {
    const [editing, setEditing] = useState<number | 'new' | null>(null);
    const close = () => setEditing(null);
    const t = useForm({ ...templates });
    const saveTemplates = (e: FormEvent) => { e.preventDefault(); t.post('/admin/pricing/templates', { preserveScroll: true }); };

    return (
        <AdminLayout title="Pricing and messages">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className={`${ui.display} text-3xl text-foreground`}>Price list</h2>
                <button type="button" onClick={() => setEditing('new')} className={btn('indigo')}><Plus className="size-5" />Add price</button>
            </div>
            <p className={`mb-4 ${ui.muted}`}>These show up in the quote builder as quick “Add from your price list” choices.</p>
            {editing === 'new' && <Card title="New price" className="mb-4"><RuleForm done={close} /></Card>}
            <ul className={`${ui.card} mb-10 divide-y divide-border`}>
                {rules.map((r) => (
                    <li key={r.id} className="p-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <p className="min-w-0 flex-1 font-semibold text-foreground">{r.label}</p>
                            <span className="font-semibold text-foreground">{money(r.value)}{r.unit ? ` / ${r.unit}` : ''}</span>
                            <button type="button" onClick={() => setEditing(editing === r.id ? null : r.id)} className={`${btn('outline')} !min-h-10 !px-4`}>{editing === r.id ? 'Close' : 'Edit'}</button>
                            <DeleteButton url={`/admin/pricing/rules/${r.id}`} what={r.label} />
                        </div>
                        {editing === r.id && <div className="mt-4 border-t border-border pt-4"><RuleForm r={r} done={close} /></div>}
                    </li>
                ))}
                {rules.length === 0 && <li className={`p-6 ${ui.muted}`}>No prices yet. Add things like your hourly rate, a fuel fee, or packing materials.</li>}
            </ul>

            <h2 className={`${ui.display} mb-1 text-3xl text-foreground`}>Message templates</h2>
            <p className={`mb-4 ${ui.muted}`}>The words that fill the WhatsApp, text and email buttons. Words in {'{curly brackets}'} are replaced with the real details.</p>
            <form onSubmit={saveTemplates} className="grid gap-5">
                {Object.keys(NAMES).map((k) => (
                    <Card key={k} title={NAMES[k]}>
                        <Field label="Message" hint={`You can use: ${HINTS[k]}`} error={(t.errors as Record<string, string>)[k]}>
                            <textarea className={`${ui.input} py-2`} rows={4} value={(t.data as Record<string, string>)[k]} onChange={(e) => t.setData(k as never, e.target.value as never)} />
                        </Field>
                    </Card>
                ))}
                <div><button type="submit" disabled={t.processing} className={`${btn('indigo')} disabled:opacity-60`}>Save messages</button></div>
            </form>
        </AdminLayout>
    );
}
