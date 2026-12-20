import { Link, router } from '@inertiajs/react';
import { Pager, StatusBadge, Tabs } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { cap, money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Row = { id: number; number: string; customer: string; amount: number; paid: number; status: string; issued: string | null };
type Page = { data: Row[]; current_page: number; last_page: number; total: number; prev_page_url: string | null; next_page_url: string | null };

export default function Invoices({ invoices, status, ready, counts }: { invoices: Page; status: string | null; ready: { id: number; customer: string; date: string; total: number }[]; counts: Record<string, number> }) {
    const total = Object.values(counts).reduce((a, b) => a + Number(b), 0);
    return (
        <AdminLayout title="Invoices">
            {ready.length > 0 && (
                <section className="mb-6 rounded-2xl border-2 border-[#E0121F] bg-card p-5 text-card-foreground">
                    <h2 className={`${ui.h3} mb-1 ${ui.redText}`}>Completed jobs without an invoice</h2>
                    <ul>{ready.map((r) => (
                        <li key={r.id} className="flex flex-wrap items-center gap-3 border-b border-border py-3 last:border-0">
                            <p className="min-w-0 flex-1 font-semibold text-foreground">{r.customer} <span className={`font-normal ${ui.muted}`}>· {r.date} · quoted {money(r.total)}</span></p>
                            <Link href={`/admin/invoices/create?job=${r.id}`} className={`${btn('red')} !min-h-11 !px-4`}>Create invoice</Link>
                        </li>
                    ))}</ul>
                </section>
            )}
            <Tabs active={status ?? 'all'} onPick={(k) => router.get('/admin/invoices', k === 'all' ? {} : { status: k }, { preserveState: true, replace: true })}
                tabs={[{ key: 'all', label: 'All', count: total }, ...['unpaid', 'partial', 'paid'].map((s) => ({ key: s, label: cap(s), count: counts[s] ?? 0 }))]} />
            <ul className={`${ui.card} divide-y divide-border`}>
                {invoices.data.map((i) => (
                    <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                        <div className="min-w-0 flex-1"><p className="font-semibold text-foreground"><Link href={`/admin/invoices/${i.id}`} className="hover:underline">{i.number}</Link> · {i.customer}</p><p className={`text-sm ${ui.muted}`}>Issued {i.issued ?? '-'} · paid {money(i.paid)} of {money(i.amount)}</p></div>
                        <StatusBadge status={i.status} />
                        <Link href={`/admin/invoices/${i.id}`} className={`${btn('outline')} !min-h-11 !px-4`}>Open</Link>
                    </li>
                ))}
                {invoices.data.length === 0 && <li className={`p-6 ${ui.muted}`}>No invoices yet. Complete a job, then create its invoice.</li>}
            </ul>
            <Pager page={invoices} noun="invoices" />
        </AdminLayout>
    );
}
