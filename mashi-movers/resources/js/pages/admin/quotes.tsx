import { Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Pager, StatusBadge, Tabs } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { cap, money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Row = { id: number; number: string; customer: string; move_type: string; total: number; status: string; created: string; job_id: number | null; lead_id: number };
type Page = { data: Row[]; current_page: number; last_page: number; total: number; prev_page_url: string | null; next_page_url: string | null };

export default function Quotes({ quotes, counts, filters, statuses }: { quotes: Page; counts: Record<string, number>; filters: { status: string | null; q: string }; statuses: string[] }) {
    const [q, setQ] = useState(filters.q);
    const total = Object.values(counts).reduce((a, b) => a + Number(b), 0);
    const go = (status: string | null, search = q) => router.get('/admin/quotes', { ...(status ? { status } : {}), ...(search ? { q: search } : {}) }, { preserveState: true, replace: true });

    return (
        <AdminLayout title="Quotes">
            <p className={`mb-4 ${ui.muted}`}>Quotes start from a lead. Open a lead and tap “Write a quote”.</p>
            <Tabs active={filters.status ?? 'all'} onPick={(k) => go(k === 'all' ? null : k)}
                tabs={[{ key: 'all', label: 'All', count: total }, ...statuses.map((s) => ({ key: s, label: cap(s), count: counts[s] ?? 0 }))]} />
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); go(filters.status, q); }} className="mb-5 flex gap-2" role="search">
                <input className={ui.input} type="search" placeholder="Search by customer name or quote number" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search quotes" />
                <button type="submit" className={`${btn('indigo')} shrink-0`}><Search className="size-5" />Search</button>
            </form>
            <ul className={`${ui.card} divide-y divide-border`}>
                {quotes.data.map((z) => (
                    <li key={z.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-foreground"><Link href={`/admin/quotes/${z.id}`} className="hover:underline">{z.number}</Link> · {z.customer}</p>
                            <p className={`text-sm ${ui.muted}`}>{z.move_type} · {z.created}</p>
                        </div>
                        <span className="font-semibold text-foreground">{money(z.total)}</span>
                        <StatusBadge status={z.status} />
                        {z.status === 'accepted' && !z.job_id && <Link href={`/admin/jobs/create?quote=${z.id}`} className={`${btn('red')} !min-h-11 !px-4`}>Schedule job</Link>}
                        {z.job_id && <Link href={`/admin/jobs/${z.job_id}`} className={`${ui.link} text-sm`}>Open job</Link>}
                        <Link href={`/admin/quotes/${z.id}`} className={`${btn('outline')} !min-h-11 !px-4`}>Open</Link>
                    </li>
                ))}
                {quotes.data.length === 0 && <li className={`p-6 ${ui.muted}`}>No quotes yet.</li>}
            </ul>
            <Pager page={quotes} noun="quotes" />
        </AdminLayout>
    );
}
