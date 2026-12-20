import { Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge } from '@/components/admin/kit';
import BrandIcon from '@/components/site/brand-icon';
import AdminLayout from '@/layouts/admin-layout';
import { STATUS_TONE, cap, formatPhone, waTo } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Row = { id: number; reference: string; name: string; phone: string; move_type: string; move_date: string | null; is_urgent: boolean; status: string; unread: boolean; created: string };
type Page = { data: Row[]; current_page: number; last_page: number; total: number; prev_page_url: string | null; next_page_url: string | null };
type Props = { leads: Page; counts: Record<string, number>; filters: { status: string | null; q: string }; statuses: string[] };


export default function Leads({ leads, counts, filters, statuses }: Props) {
    const [q, setQ] = useState(filters.q);
    const total = Object.values(counts).reduce((a, b) => a + Number(b), 0);
    const go = (status: string | null, search = q) => router.get('/admin/leads', { ...(status ? { status } : {}), ...(search ? { q: search } : {}) }, { preserveState: true, replace: true });
    const tab = (active: boolean) => `inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold ${active ? 'bg-[#3D47D1] text-white' : 'border border-border bg-card text-foreground hover:border-[#3D47D1]'}`;

    return (
        <AdminLayout title="Leads">
            <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                <button type="button" className={tab(!filters.status)} onClick={() => go(null)}>All <span className="opacity-80">{total}</span></button>
                {statuses.map((s) => <button key={s} type="button" className={tab(filters.status === s)} onClick={() => go(s)}>{cap(s)} <span className="opacity-80">{counts[s] ?? 0}</span></button>)}
            </div>
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); go(filters.status, q); }} className="mb-5 flex gap-2" role="search">
                <input className={ui.input} type="search" placeholder="Search by name, phone or reference" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search leads" />
                <button type="submit" className={`${btn('indigo')} shrink-0`}><Search className="size-5" />Search</button>
            </form>

            <ul className={`${ui.card} divide-y divide-border`}>
                {leads.data.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-foreground">
                                {l.unread && <span className="mr-2 inline-block size-2.5 rounded-full bg-[#E0121F]" aria-label="Unread" />}
                                <Link href={`/admin/leads/${l.id}`} className="hover:underline">{l.name}</Link>
                                {l.is_urgent && <span className="ml-2 rounded-full bg-[#E0121F] px-2 py-0.5 text-xs font-bold text-white">URGENT</span>}
                            </p>
                            <p className={`text-sm ${ui.muted}`}>{l.move_type}{l.move_date ? ` · ${l.move_date}` : ''} · {l.created} · {l.reference}</p>
                        </div>
                        <Badge tone={STATUS_TONE[l.status] ?? 'gray'}>{cap(l.status)}</Badge>
                        <div className="flex gap-2">
                            <a href={waTo(l.phone)} target="_blank" rel="noopener" aria-label={`WhatsApp ${l.name}`} className="grid size-11 place-items-center rounded-full border border-border"><BrandIcon name="whatsapp" className="size-7 rounded-full" /></a>
                            <a href={`tel:+1${l.phone}`} className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm font-semibold text-foreground">{formatPhone(l.phone)}</a>
                            <Link href={`/admin/leads/${l.id}`} className={`${btn('outline')} !min-h-11 !px-4`}>Open</Link>
                        </div>
                    </li>
                ))}
                {leads.data.length === 0 && <li className={`p-6 ${ui.muted}`}>No leads match. New requests from the quote form show up here.</li>}
            </ul>

            {leads.last_page > 1 && (
                <div className="mt-5 flex items-center justify-between gap-3">
                    {leads.prev_page_url ? <Link href={leads.prev_page_url} className={btn('outline')}>Previous</Link> : <span />}
                    <span className={ui.muted}>Page {leads.current_page} of {leads.last_page} · {leads.total} leads</span>
                    {leads.next_page_url ? <Link href={leads.next_page_url} className={btn('outline')}>Next</Link> : <span />}
                </div>
            )}
        </AdminLayout>
    );
}
