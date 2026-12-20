import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';
import { Card, Field } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { btn, ui } from '@/lib/ui';

export default function InvoiceNew({ job, amount, today }: { job: { id: number; customer: string; date: string; quote: string }; amount: number; today: string }) {
    const f = useForm({ moving_job_id: job.id, amount: String(amount), issued_on: today, notes: '' });
    const submit = (e: FormEvent) => { e.preventDefault(); f.post('/admin/invoices'); };
    return (
        <AdminLayout title="New invoice">
            <Card title={`${job.customer}, ${job.date}`} desc={`From quote ${job.quote}. Change the amount if the final price was different.`} className="max-w-xl">
                <form onSubmit={submit} className="grid gap-4">
                    <Field label="Amount ($)" error={f.errors.amount}><input className={ui.input} inputMode="decimal" value={f.data.amount} onChange={(e) => f.setData('amount', e.target.value)} /></Field>
                    <Field label="Issue date" error={f.errors.issued_on}><input className={ui.input} type="date" value={f.data.issued_on} onChange={(e) => f.setData('issued_on', e.target.value)} /></Field>
                    <Field label="Notes (optional)" error={f.errors.notes}><textarea className={`${ui.input} py-2`} rows={3} value={f.data.notes} onChange={(e) => f.setData('notes', e.target.value)} /></Field>
                    <div className="flex gap-3"><button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>Create invoice</button><a href={`/admin/jobs/${job.id}`} className={btn('outline')}>Cancel</a></div>
                </form>
            </Card>
        </AdminLayout>
    );
}
