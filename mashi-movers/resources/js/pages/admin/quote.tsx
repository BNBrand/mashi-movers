import { router, useForm } from '@inertiajs/react';
import { Copy, Download, ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Card, Field, MessageButtons, Row, StatusBadge } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { formatPhone, money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Item = { description: string; quantity: string; unit_price: string };
type Quote = {
    id: number; number: string; status: string; type: 'flat' | 'hourly'; items: { description: string; quantity: number; unit_price: number }[]; total: number;
    notes: string | null; valid_until: string | null; public_url: string; sent_at: string | null; accepted_at: string | null; accepted_name: string | null; job_id: number | null;
};
type Lead = {
    id: number; reference: string; move_type: string; is_urgent: boolean; move_date: string | null; pickup: string | null; dropoff: string | null; home_size: string | null; extras: string[];
    customer: { id: number; name: string; phone: string; email: string | null };
};
type Props = { quote: Quote | null; lead: Lead; presets: { id: number; label: string; value: number; unit: string | null }[]; message?: string; subject?: string };

const blank = (): Item => ({ description: '', quantity: '1', unit_price: '' });

export default function QuotePage({ quote, lead, presets, message, subject }: Props) {
    const locked = quote?.status === 'accepted';
    const [copied, setCopied] = useState(false);
    const f = useForm({
        lead_id: lead.id,
        type: (quote?.type ?? 'flat') as 'flat' | 'hourly',
        items: quote ? quote.items.map((i) => ({ description: i.description, quantity: String(i.quantity), unit_price: String(i.unit_price) })) : [blank()],
        notes: quote?.notes ?? '',
        valid_until: quote?.valid_until ?? '',
    });
    const err = (k: string) => (f.errors as Record<string, string>)[k];
    const lineTotal = (i: Item) => (Number(i.quantity) || 0) * (Number(i.unit_price) || 0);
    const total = f.data.items.reduce((s, i) => s + lineTotal(i), 0);
    const hourly = f.data.type === 'hourly';

    const setItem = (n: number, k: keyof Item, v: string) => f.setData('items', f.data.items.map((i, j) => (j === n ? { ...i, [k]: v } : i)));
    const addPreset = (id: string) => {
        const p = presets.find((x) => String(x.id) === id);
        if (p) f.setData('items', [...f.data.items.filter((i) => i.description || i.unit_price), { description: p.label, quantity: '1', unit_price: String(p.value) }]);
    };
    const save = (e: FormEvent) => { e.preventDefault(); if (quote) f.put(`/admin/quotes/${quote.id}`, { preserveScroll: true }); else f.post('/admin/quotes', { preserveScroll: true }); };
    const act = (action: string) => router.post(`/admin/quotes/${quote!.id}/status`, { action }, { preserveScroll: true });
    const copy = async () => { try { await navigator.clipboard.writeText(quote!.public_url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.prompt('Copy this link', quote!.public_url); } };
    const small = `${btn('outline')} !min-h-11 !px-4`;

    return (
        <AdminLayout title={quote ? `Quote ${quote.number}` : 'New quote'}>
            <a href={`/admin/leads/${lead.id}`} className={`${ui.link} mb-4 inline-block`}>Back to lead {lead.reference}</a>
            {quote && <div className="mb-5 flex flex-wrap items-center gap-3"><StatusBadge status={quote.status} />
                {quote.sent_at && <span className={`text-sm ${ui.muted}`}>Sent {quote.sent_at}</span>}
                {quote.accepted_at && <span className={`text-sm font-semibold text-[#128C4A] dark:text-[#4ADE80]`}>Accepted by {quote.accepted_name} on {quote.accepted_at}</span>}</div>}
            {locked && <p className="mb-5 rounded-xl border border-border bg-card p-4 text-foreground">This quote was accepted, so it can no longer be edited. If the job changes, write a new quote.</p>}

            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                <form onSubmit={save} className="grid content-start gap-6">
                    <Card title="Price">
                        <div className="mb-4 grid gap-4 sm:grid-cols-2">
                            <Field label="Type" error={err('type')}>
                                <select className={ui.input} disabled={locked} value={f.data.type} onChange={(e) => f.setData('type', e.target.value as 'flat' | 'hourly')}>
                                    <option value="flat">Flat rate (lines are fixed prices)</option><option value="hourly">Hourly (hours × rate)</option>
                                </select>
                            </Field>
                            {presets.length > 0 && !locked && (
                                <Field label="Add from your price list">
                                    <select className={ui.input} value="" onChange={(e) => addPreset(e.target.value)}>
                                        <option value="">Choose…</option>
                                        {presets.map((p) => <option key={p.id} value={p.id}>{p.label} · {money(p.value)}{p.unit ? ` ${p.unit}` : ''}</option>)}
                                    </select>
                                </Field>
                            )}
                        </div>

                        <div className="grid gap-3">
                            {f.data.items.map((i, n) => (
                                <div key={n} className="grid grid-cols-[1fr_5rem_6.5rem_auto] items-end gap-2 max-sm:grid-cols-2">
                                    <Field className="max-sm:col-span-2" label={n === 0 ? 'Description' : ''} error={err(`items.${n}.description`)}>
                                        <input className={ui.input} aria-label="Description" disabled={locked} value={i.description} onChange={(e) => setItem(n, 'description', e.target.value)} placeholder="Labor, 2 movers" />
                                    </Field>
                                    <Field label={n === 0 ? (hourly ? 'Hours' : 'Qty') : ''} error={err(`items.${n}.quantity`)}>
                                        <input className={ui.input} aria-label="Quantity" inputMode="decimal" disabled={locked} value={i.quantity} onChange={(e) => setItem(n, 'quantity', e.target.value)} />
                                    </Field>
                                    <Field label={n === 0 ? (hourly ? 'Rate $' : 'Price $') : ''} error={err(`items.${n}.unit_price`)}>
                                        <input className={ui.input} aria-label="Price" inputMode="decimal" disabled={locked} value={i.unit_price} onChange={(e) => setItem(n, 'unit_price', e.target.value)} placeholder="0.00" />
                                    </Field>
                                    <div className="flex items-center gap-2 pb-1">
                                        <span className="min-w-20 text-right font-semibold text-foreground">{money(lineTotal(i))}</span>
                                        {!locked && f.data.items.length > 1 && <button type="button" aria-label="Remove this line" onClick={() => f.setData('items', f.data.items.filter((_, j) => j !== n))} className="grid size-10 place-items-center rounded-lg border border-border text-foreground hover:bg-accent"><X className="size-5" /></button>}
                                    </div>
                                </div>
                            ))}
                            {err('items') && <p role="alert" className={`text-sm font-semibold ${ui.redText}`}>{err('items')}</p>}
                            {!locked && <div><button type="button" className={small} onClick={() => f.setData('items', [...f.data.items, blank()])}><Plus className="size-5" />Add a line</button></div>}
                        </div>

                        <p className={`${ui.display} mt-5 border-t border-border pt-4 text-right text-4xl text-foreground`}>Total {money(total)}</p>
                    </Card>

                    <Card title="Notes and validity">
                        <div className="grid gap-4">
                            <Field label="Notes and terms shown to the customer" error={err('notes')} hint="For example the deposit, what is not included, stairs or fuel charges.">
                                <textarea className={`${ui.input} py-2`} rows={4} disabled={locked} value={f.data.notes} onChange={(e) => f.setData('notes', e.target.value)} />
                            </Field>
                            <Field label="Valid until (optional)" error={err('valid_until')}><input className={ui.input} type="date" disabled={locked} value={f.data.valid_until} onChange={(e) => f.setData('valid_until', e.target.value)} /></Field>
                        </div>
                    </Card>

                    {!locked && (
                        <div className="flex flex-wrap gap-3">
                            <button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{f.processing ? 'Saving…' : quote ? 'Save changes' : 'Save quote'}</button>
                            {quote?.status === 'draft' && <button type="button" onClick={() => { if (window.confirm('Delete this draft quote?')) router.delete(`/admin/quotes/${quote.id}`); }} className={`${btn('outline')} !border-[#E0121F] !text-[#C4121C] dark:!text-[#FF8A90]`}><Trash2 className="size-5" />Delete draft</button>}
                        </div>
                    )}
                </form>

                <div className="grid content-start gap-6">
                    <Card title="Customer and job">
                        <dl className="grid gap-3">
                            <Row label="Customer"><a className={ui.link} href={`/admin/customers/${lead.customer.id}`}>{lead.customer.name}</a></Row>
                            <Row label="Phone">{formatPhone(lead.customer.phone)}</Row>
                            <Row label="Job">{lead.move_type}{lead.is_urgent ? ' (urgent)' : ''}</Row>
                            <Row label="Date">{lead.move_date ?? 'Flexible'}</Row>
                            {lead.pickup && <Row label="From">{lead.pickup}</Row>}
                            {lead.dropoff && <Row label="To">{lead.dropoff}</Row>}
                            {lead.home_size && <Row label="Size">{lead.home_size}</Row>}
                            {lead.extras.length > 0 && <Row label="Extras">{lead.extras.join(', ')}</Row>}
                        </dl>
                    </Card>

                    {quote && (
                        <Card title="Send it to the customer">
                            {quote.status === 'draft' && <p className={`mb-3 ${ui.muted}`}>Save your changes first. Then send the link, then tap “Mark as sent”.</p>}
                            <MessageButtons phone={lead.customer.phone} email={lead.customer.email} text={message ?? ''} subject={subject} />
                            <div className="mt-3 flex flex-wrap gap-2">
                                <button type="button" onClick={copy} className={small}><Copy className="size-5" />{copied ? 'Copied' : 'Copy link'}</button>
                                <a className={small} href={quote.public_url} target="_blank" rel="noopener"><ExternalLink className="size-5" />Customer view</a>
                                <a className={small} href={`/admin/quotes/${quote.id}/pdf`} target="_blank" rel="noopener"><Download className="size-5" />PDF</a>
                            </div>
                            <div className="mt-5 grid gap-2 border-t border-border pt-4">
                                <p className="font-semibold text-foreground">Status</p>
                                <div className="flex flex-wrap gap-2">
                                    {quote.status !== 'sent' && !locked && <button type="button" className={`${btn('indigo')} !min-h-11 !px-4`} onClick={() => act('sent')}>Mark as sent</button>}
                                    {!locked && <button type="button" className={`${btn('red')} !min-h-11 !px-4`} onClick={() => { if (window.confirm('Mark as accepted? Use this when the customer agreed by phone or message.')) act('accepted'); }}>Accepted (by phone)</button>}
                                    {quote.status !== 'declined' && !locked && <button type="button" className={small} onClick={() => act('declined')}>Declined</button>}
                                    {quote.status !== 'draft' && !locked && <button type="button" className={small} onClick={() => act('draft')}>Back to draft</button>}
                                </div>
                                {locked && !quote.job_id && <a href={`/admin/jobs/create?quote=${quote.id}`} className={`${btn('red')} mt-2`}>Schedule the job</a>}
                                {quote.job_id && <a href={`/admin/jobs/${quote.job_id}`} className={`${btn('outline')} mt-2`}>Open the job</a>}
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
