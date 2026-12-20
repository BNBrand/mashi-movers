import { Link, router } from '@inertiajs/react';
import { Pager, StatusBadge, Tabs } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Row = { id: number; start: string; customer: string; move_type: string; status: string; truck: string | null; crew: string[]; total: number };
type Page = { data: Row[]; current_page: number; last_page: number; total: number; prev_page_url: string | null; next_page_url: string | null };
type Ready = { id: number; number: string; customer: string; total: number; move_date: string | null };

export default function Jobs({ jobs, tab, ready }: { jobs: Page; tab: string; ready: Ready[] }) {
    return (
        <AdminLayout title="Jobs">
            {ready.length > 0 && (
                <section className="mb-6 rounded-2xl border-2 border-[#E0121F] bg-card p-5 text-card-foreground">
                    <h2 className={`${ui.h3} mb-1 ${ui.redText}`}>Accepted quotes waiting to be scheduled</h2>
                    <ul>
                        {ready.map((r) => (
                            <li key={r.id} className="flex flex-wrap items-center gap-3 border-b border-border py-3 last:border-0">
                                <p className="min-w-0 flex-1 font-semibold text-foreground">{r.customer} <span className={`font-normal ${ui.muted}`}>· {r.number} · {money(r.total)}{r.move_date ? ` · wanted ${r.move_date}` : ''}</span></p>
                                <Link href={`/admin/jobs/create?quote=${r.id}`} className={`${btn('red')} !min-h-11 !px-4`}>Schedule job</Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            <Tabs active={tab} onPick={(k) => router.get('/admin/jobs', { tab: k }, { preserveState: true, replace: true })}
                tabs={[{ key: 'upcoming', label: 'Upcoming' }, { key: 'completed', label: 'Completed' }, { key: 'cancelled', label: 'Cancelled' }, { key: 'all', label: 'All' }]} />
            <ul className={`${ui.card} divide-y divide-border`}>
                {jobs.data.map((j) => (
                    <li key={j.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-foreground"><Link href={`/admin/jobs/${j.id}`} className="hover:underline">{j.customer}</Link> · {j.move_type}</p>
                            <p className={`text-sm ${ui.muted}`}>{j.start}{j.truck ? ` · ${j.truck}` : ' · no truck yet'}{j.crew.length ? ` · ${j.crew.join(', ')}` : ' · no crew yet'}</p>
                        </div>
                        <span className="font-semibold text-foreground">{money(j.total)}</span>
                        <StatusBadge status={j.status} />
                        <Link href={`/admin/jobs/${j.id}`} className={`${btn('outline')} !min-h-11 !px-4`}>Open</Link>
                    </li>
                ))}
                {jobs.data.length === 0 && <li className={`p-6 ${ui.muted}`}>No jobs here. Jobs are made from accepted quotes.</li>}
            </ul>
            <Pager page={jobs} noun="jobs" />
        </AdminLayout>
    );
}
