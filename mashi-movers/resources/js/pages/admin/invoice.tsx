import { router, useForm } from '@inertiajs/react';
import { Copy, Download, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Card, DeleteButton, Field, MessageButtons, StatusBadge } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Inv = {
    id: number; number: string; amount: number; status: string; issued_on: string | null; notes: string | null; paid: number; balance: number; public_url: string; job_id: number; quote_number: string;
    customer: { id: number; name: string; phone: string; email: string | null };
};
type Props = { invoice: Inv; payments: { id: number; amount: number; method: string; paid_at: string; note: string | null }[]; methods: string[]; today: string; messages: { invoice: string; review: string } };

export default function Invoice({ invoice, payments, methods, today, messages }: Props) {
    const [copied, setCopied] = useState(false);
    const e = useForm({ amount: String(invoice.amount), issued_on: invoice.issued_on ?? today, notes: invoice.notes ?? '' });
    const p = useForm({ amount: invoice.balance > 0 ? String(invoice.balance) : '', method: methods[0], paid_at: today, note: '' });
    const saveInvoice = (ev: FormEvent) => { ev.preventDefault(); e.put(`/admin/invoices/${invoice.id}`, { preserveScroll: true }); };
    const addPayment = (ev: FormEvent) => { ev.preventDefault(); p.post(`/admin/invoices/${invoice.id}/payments`, { preserveScroll: true, onSuccess: () => p.setData('note', '') }); };
    const copy = async () => { try { await navigator.clipboard.writeText(invoice.public_url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.prompt('Copy this link', invoice.public_url); } };
    const small = `${btn('outline')} !min-h-11 !px-4`;
    const c = invoice.customer;

    return (
        <AdminLayout title={invoice.number}>
            <a href="/admin/invoices" className={`${ui.link} mb-4 inline-block`}>All invoices</a>
            <div className="mb-5 flex flex-wrap items-center gap-3">
                <h2 className={`${ui.display} text-3xl text-foreground`}>{c.name}</h2><StatusBadge status={invoice.status} />
                <span className={ui.muted}>{money(invoice.paid)} paid · {money(invoice.balance)} due</span>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
                <div className="grid content-start gap-6">
                    <Card title="Payments">
                        <ul className="mb-5 divide-y divide-border">
                            {payments.map((x) => (
                                <li key={x.id} className="flex flex-wrap items-center gap-3 py-3">
                                    <div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{money(x.amount)} · {x.method}</p><p className={`text-sm ${ui.muted}`}>{x.paid_at}{x.note ? ` · ${x.note}` : ''}</p></div>
                                    <DeleteButton url={`/admin/invoices/${invoice.id}/payments/${x.id}`} what="this payment" />
                                </li>
                            ))}
                            {payments.length === 0 && <li className={`py-3 ${ui.muted}`}>No payments recorded yet.</li>}
                        </ul>
                        <form onSubmit={addPayment} className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                            <h3 className={`${ui.h3} sm:col-span-2`}>Record a payment</h3>
                            <Field label="Amount ($)" error={p.errors.amount}><input className={ui.input} inputMode="decimal" value={p.data.amount} onChange={(ev) => p.setData('amount', ev.target.value)} /></Field>
                            <Field label="How they paid" error={p.errors.method}><select className={ui.input} value={p.data.method} onChange={(ev) => p.setData('method', ev.target.value)}>{methods.map((m) => <option key={m} value={m}>{m[0].toUpperCase() + m.slice(1)}</option>)}</select></Field>
                            <Field label="Date received" error={p.errors.paid_at}><input className={ui.input} type="date" value={p.data.paid_at} onChange={(ev) => p.setData('paid_at', ev.target.value)} /></Field>
                            <Field label="Note (optional)" error={p.errors.note}><input className={ui.input} value={p.data.note} onChange={(ev) => p.setData('note', ev.target.value)} placeholder="Deposit, Zelle confirmation…" /></Field>
                            <div className="sm:col-span-2"><button type="submit" disabled={p.processing} className={`${btn('indigo')} disabled:opacity-60`}>Record payment</button></div>
                        </form>
                    </Card>

                    <Card title="Invoice details">
                        <form onSubmit={saveInvoice} className="grid gap-4 sm:grid-cols-2">
                            <Field label="Amount ($)" error={e.errors.amount}><input className={ui.input} inputMode="decimal" value={e.data.amount} onChange={(ev) => e.setData('amount', ev.target.value)} /></Field>
                            <Field label="Issue date" error={e.errors.issued_on}><input className={ui.input} type="date" value={e.data.issued_on} onChange={(ev) => e.setData('issued_on', ev.target.value)} /></Field>
                            <Field className="sm:col-span-2" label="Notes shown on the invoice" error={e.errors.notes}><textarea className={`${ui.input} py-2`} rows={3} value={e.data.notes} onChange={(ev) => e.setData('notes', ev.target.value)} /></Field>
                            <div className="flex flex-wrap gap-3 sm:col-span-2">
                                <button type="submit" disabled={e.processing} className={`${btn('indigo')} disabled:opacity-60`}>Save</button>
                                {payments.length === 0 && <button type="button" onClick={() => { if (window.confirm('Delete this invoice?')) router.delete(`/admin/invoices/${invoice.id}`); }} className={`${btn('outline')} !border-[#E0121F] !text-[#C4121C] dark:!text-[#FF8A90]`}><Trash2 className="size-5" />Delete invoice</button>}
                            </div>
                        </form>
                    </Card>
                </div>

                <div className="grid content-start gap-6">
                    <Card title="Send the invoice">
                        <MessageButtons phone={c.phone} email={c.email} text={messages.invoice} subject={`Invoice ${invoice.number}`} />
                        <div className="mt-3 flex flex-wrap gap-2">
                            <button type="button" onClick={copy} className={small}><Copy className="size-5" />{copied ? 'Copied' : 'Copy PDF link'}</button>
                            <a className={small} href={`/admin/invoices/${invoice.id}/pdf`} target="_blank" rel="noopener"><Download className="size-5" />PDF</a>
                        </div>
                        <p className={`mt-3 text-sm ${ui.muted}`}>The link opens a PDF of the invoice. Only people with the link can see it.</p>
                    </Card>
                    {invoice.status === 'paid' && (
                        <Card title="Paid in full. Ask for a review?"><MessageButtons phone={c.phone} email={c.email} text={messages.review} subject="Thank you" /></Card>
                    )}
                    <Card title="Related">
                        <div className="grid gap-2"><a className={ui.link} href={`/admin/jobs/${invoice.job_id}`}>The job</a><a className={ui.link} href={`/admin/customers/${c.id}`}>{c.name}’s customer record</a></div>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
