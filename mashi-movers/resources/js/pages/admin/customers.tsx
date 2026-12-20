import { Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Pager } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { formatPhone } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type C = { id: number; name: string; phone: string; email: string | null; requests: number };
type Page = { data: C[]; current_page: number; last_page: number; total: number; prev_page_url: string | null; next_page_url: string | null };

export default function Customers({ customers, q: initial }: { customers: Page; q: string }) {
    const [q, setQ] = useState(initial);
    return (
        <AdminLayout title="Customers">
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); router.get('/admin/customers', q ? { q } : {}, { preserveState: true, replace: true }); }} className="mb-5 flex gap-2" role="search">
                <input className={ui.input} type="search" placeholder="Search by name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
                <button type="submit" className={`${btn('indigo')} shrink-0`}><Search className="size-5" />Search</button>
            </form>
            <ul className={`${ui.card} divide-y divide-border`}>
                {customers.data.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center gap-3 p-4">
                        <div className="min-w-0 flex-1"><p className="font-semibold text-foreground"><Link href={`/admin/customers/${c.id}`} className="hover:underline">{c.name}</Link></p><p className={`text-sm ${ui.muted}`}>{formatPhone(c.phone)}{c.email ? ` · ${c.email}` : ''} · {c.requests} request{c.requests === 1 ? '' : 's'}</p></div>
                        <Link href={`/admin/customers/${c.id}`} className={`${btn('outline')} !min-h-11 !px-4`}>Open</Link>
                    </li>
                ))}
                {customers.data.length === 0 && <li className={`p-6 ${ui.muted}`}>No customers found.</li>}
            </ul>
            <Pager page={customers} noun="customers" />
        </AdminLayout>
    );
}
