import { router, useForm } from '@inertiajs/react';
import { Download, TriangleAlert } from 'lucide-react';
import { type FormEvent } from 'react';
import { Card, Field, MessageButtons, Row, StatusBadge } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { ROLE_LABELS, formatPhone, money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Person = { id: number; name: string; role: string | null };
type Job = {
    id: number; status: string; start: string; end: string | null; notes: string | null; truck_id: number | null; crew: number[]; pretty_start: string;
    invoice: { id: number; number: string; status: string } | null; conflicts: string[]; messages: { confirmed: string; reminder: string; review: string };
};
type Quote = {
    id: number; number: string; total: number; items: { description: string; quantity: number; unit_price: number; total: number }[]; move_type: string;
    pickup: string | null; dropoff: string | null; extras: string[]; customer: { id: number; name: string; phone: string; email: string | null };
};
type Props = { job: Job | null; quote: Quote; defaults?: { start: string }; trucks: { id: number; name: string; plate: string | null }[]; people: Person[] };

const STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'];
const label = (s: string) => s.replace('_', ' ').replace(/^./, (c) => c.toUpperCase());

export default function JobPage({ job, quote, defaults, trucks, people }: Props) {
    const f = useForm({
        quote_id: quote.id,
        scheduled_start: job?.start ?? defaults?.start ?? '',
        scheduled_end: job?.end ?? '',
        truck_id: job?.truck_id ? String(job.truck_id) : '',
        crew: job?.crew ?? ([] as number[]),
        status: job?.status ?? 'scheduled',
        notes: job?.notes ?? '',
    });
    const err = (k: string) => (f.errors as Record<string, string>)[k];
    const toggle = (id: number) => f.setData('crew', f.data.crew.includes(id) ? f.data.crew.filter((x) => x !== id) : [...f.data.crew, id]);
    const save = (e: FormEvent) => { e.preventDefault(); if (job) f.put(`/admin/jobs/${job.id}`, { preserveScroll: true }); else f.post('/admin/jobs', { preserveScroll: true }); };
    const c = quote.customer;

    return (
        <AdminLayout title={job ? 'Job' : 'Schedule a job'}>
            <a href="/admin/jobs" className={`${ui.link} mb-4 inline-block`}>All jobs</a>
            {job && <div className="mb-5 flex flex-wrap items-center gap-3"><h2 className={`${ui.display} text-3xl text-foreground`}>{c.name}</h2><StatusBadge status={job.status} /><span className={ui.muted}>{job.pretty_start}</span></div>}

            {job && job.conflicts.length > 0 && (
                <div role="alert" className="mb-5 flex gap-3 rounded-xl border border-[#B45309] bg-[#B45309]/10 p-4 text-foreground">
                    <TriangleAlert className="mt-0.5 size-5 shrink-0 text-[#B45309]" />
                    <div><p className="font-semibold">Scheduling conflict</p><ul className="list-disc pl-5">{job.conflicts.map((w) => <li key={w}>{w}</li>)}</ul></div>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
                <form onSubmit={save} className="grid content-start gap-6">
                    <Card title="When, truck and crew">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Start" error={err('scheduled_start')}><input className={ui.input} type="datetime-local" value={f.data.scheduled_start} onChange={(e) => f.setData('scheduled_start', e.target.value)} /></Field>
                            <Field label="Finish (optional)" error={err('scheduled_end')} hint="Without one, we assume about 4 hours."><input className={ui.input} type="datetime-local" value={f.data.scheduled_end} onChange={(e) => f.setData('scheduled_end', e.target.value)} /></Field>
                            <Field label="Truck" error={err('truck_id')}>
                                <select className={ui.input} value={f.data.truck_id} onChange={(e) => f.setData('truck_id', e.target.value)}>
                                    <option value="">No truck yet</option>{trucks.map((t) => <option key={t.id} value={t.id}>{t.name}{t.plate ? ` (${t.plate})` : ''}</option>)}
                                </select>
                            </Field>
                            {job && <Field label="Status" error={err('status')}><select className={ui.input} value={f.data.status} onChange={(e) => f.setData('status', e.target.value)}>{STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></Field>}
                        </div>
                        <fieldset className="mt-5">
                            <legend className="mb-2 font-semibold text-foreground">Crew</legend>
                            <div className="grid gap-2 sm:grid-cols-2">
                                {people.map((p) => (
                                    <label key={p.id} className="flex min-h-11 items-center gap-3 rounded-lg border border-border px-3 py-2 text-foreground">
                                        <input type="checkbox" className="size-5 accent-[#3D47D1]" checked={f.data.crew.includes(p.id)} onChange={() => toggle(p.id)} />
                                        <span>{p.name}<span className={`block text-xs ${ui.muted}`}>{ROLE_LABELS[p.role ?? ''] ?? ''}</span></span>
                                    </label>
                                ))}
                            </div>
                            {err('crew') && <p role="alert" className={`mt-1 text-sm ${ui.redText}`}>{err('crew')}</p>}
                        </fieldset>
                        <div className="mt-5"><Field label="Job notes (for the crew)" error={err('notes')}><textarea className={`${ui.input} py-2`} rows={4} value={f.data.notes} onChange={(e) => f.setData('notes', e.target.value)} placeholder="Parking, gate code, fragile items…" /></Field></div>
                    </Card>
                    <div className="flex flex-wrap gap-3">
                        <button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{f.processing ? 'Saving…' : job ? 'Save job' : 'Schedule job'}</button>
                        {job && !job.invoice && <button type="button" onClick={() => { if (window.confirm('Delete this job?')) router.delete(`/admin/jobs/${job.id}`); }} className={`${btn('outline')} !border-[#E0121F] !text-[#C4121C] dark:!text-[#FF8A90]`}>Delete job</button>}
                    </div>
                    {err('status') && <p role="alert" className={`font-semibold ${ui.redText}`}>{err('status')}</p>}
                </form>

                <div className="grid content-start gap-6">
                    <Card title="Customer and quote">
                        <dl className="grid gap-3">
                            <Row label="Customer"><a className={ui.link} href={`/admin/customers/${c.id}`}>{c.name}</a></Row>
                            <Row label="Phone">{formatPhone(c.phone)}</Row>
                            <Row label="Job">{quote.move_type}</Row>
                            {quote.pickup && <Row label="From">{quote.pickup}</Row>}
                            {quote.dropoff && <Row label="To">{quote.dropoff}</Row>}
                            {quote.extras.length > 0 && <Row label="Extras">{quote.extras.join(', ')}</Row>}
                            <Row label="Quote"><a className={ui.link} href={`/admin/quotes/${quote.id}`}>{quote.number}</a> · {money(quote.total)}</Row>
                        </dl>
                        <ul className={`mt-4 divide-y divide-border border-t border-border text-sm`}>
                            {quote.items.map((i, n) => <li key={n} className="flex justify-between gap-3 py-1.5"><span>{i.description}</span><span className="font-semibold">{money(i.total)}</span></li>)}
                        </ul>
                    </Card>

                    {job && (
                        <>
                            <Card title="Message the customer">
                                <div className="grid gap-4">
                                    <div><p className="mb-1.5 font-semibold text-foreground">Booking confirmed</p><MessageButtons phone={c.phone} email={c.email} text={job.messages.confirmed} subject="Your booking" /></div>
                                    <div><p className="mb-1.5 font-semibold text-foreground">Reminder</p><MessageButtons phone={c.phone} email={c.email} text={job.messages.reminder} subject="Reminder about your move" /></div>
                                    {job.status === 'completed' && <div><p className="mb-1.5 font-semibold text-foreground">Ask for a review</p><MessageButtons phone={c.phone} email={c.email} text={job.messages.review} subject="Thank you" /></div>}
                                </div>
                            </Card>
                            <Card title="Invoice">
                                {job.invoice
                                    ? <a href={`/admin/invoices/${job.invoice.id}`} className={`${btn('outline')} w-full`}><Download className="size-5" />Open {job.invoice.number} ({label(job.invoice.status)})</a>
                                    : job.status === 'completed'
                                        ? <a href={`/admin/invoices/create?job=${job.id}`} className={`${btn('red')} w-full`}>Create the invoice</a>
                                        : <p className={ui.muted}>When the job is completed you can invoice it here.</p>}
                            </Card>
                        </>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
