import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';
import { Card, Field, MessageButtons, StatusBadge } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { formatPhone, money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Quote = { id: number; number: string; total: number; status: string; job: { id: number; status: string; start: string } | null; invoice: { id: number; number: string; status: string } | null };
type Lead = { id: number; reference: string; move_type: string; status: string; created: string; quotes: Quote[] };
type Props = { customer: { id: number; name: string; phone: string; email: string | null; notes: string | null }; history: Lead[]; money: { billed: number; paid: number; balance: number } };

export default function Customer({ customer, history, money: m }: Props) {
    const f = useForm({ name: customer.name, phone: customer.phone, email: customer.email ?? '', notes: customer.notes ?? '' });
    const save = (e: FormEvent) => { e.preventDefault(); f.put(`/admin/customers/${customer.id}`, { preserveScroll: true }); };
    return (
        <AdminLayout title={customer.name}>
            <a href="/admin/customers" className={`${ui.link} mb-4 inline-block`}>All customers</a>
            <div className="mb-6"><MessageButtons phone={customer.phone} email={customer.email} text={`Hi ${customer.name.split(' ')[0]}, `} subject="From us" /></div>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
                <div className="grid content-start gap-6">
                    <Card title="Details">
                        <form onSubmit={save} className="grid gap-4">
                            <Field label="Name" error={f.errors.name}><input className={ui.input} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
                            <Field label="Phone" error={f.errors.phone}><input className={ui.input} type="tel" value={f.data.phone} onChange={(e) => f.setData('phone', e.target.value)} /></Field>
                            <Field label="Email" error={f.errors.email}><input className={ui.input} type="email" value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} /></Field>
                            <Field label="Private notes" error={f.errors.notes}><textarea className={`${ui.input} py-2`} rows={4} value={f.data.notes} onChange={(e) => f.setData('notes', e.target.value)} /></Field>
                            <div><button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>Save</button></div>
                        </form>
                    </Card>
                    <Card title="Money">
                        <dl className="grid gap-2 text-foreground">
                            <div className="flex justify-between"><dt className={ui.muted}>Invoiced</dt><dd className="font-semibold">{money(m.billed)}</dd></div>
                            <div className="flex justify-between"><dt className={ui.muted}>Paid</dt><dd className="font-semibold">{money(m.paid)}</dd></div>
                            <div className="flex justify-between border-t border-border pt-2"><dt className="font-semibold">Balance</dt><dd className="font-semibold">{money(m.balance)}</dd></div>
                        </dl>
                    </Card>
                </div>
                <Card title="Move history">
                    <p className={`mb-3 text-sm ${ui.muted}`}>Phone {formatPhone(customer.phone)}</p>
                    <ul className="grid gap-4">
                        {history.map((l) => (
                            <li key={l.id} className="rounded-xl border border-border p-4">
                                <div className="flex flex-wrap items-center gap-2"><a className={`${ui.link}`} href={`/admin/leads/${l.id}`}>{l.reference}</a><span className="text-foreground">{l.move_type}</span><StatusBadge status={l.status} /><span className={`text-sm ${ui.muted}`}>{l.created}</span></div>
                                {l.quotes.map((z) => (
                                    <div key={z.id} className="mt-2 flex flex-wrap items-center gap-2 text-sm text-foreground">
                                        <a className={ui.link} href={`/admin/quotes/${z.id}`}>{z.number}</a>{money(z.total)}<StatusBadge status={z.status} />
                                        {z.job && <a className={ui.link} href={`/admin/jobs/${z.job.id}`}>Job {z.job.start}</a>}
                                        {z.invoice && <a className={ui.link} href={`/admin/invoices/${z.invoice.id}`}>{z.invoice.number}</a>}
                                    </div>
                                ))}
                            </li>
                        ))}
                        {history.length === 0 && <li className={ui.muted}>No requests yet.</li>}
                    </ul>
                </Card>
            </div>
        </AdminLayout>
    );
}
