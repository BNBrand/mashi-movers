import { CalendarClock, DollarSign, FileText, Inbox, Siren } from 'lucide-react';
import BrandIcon from '@/components/site/brand-icon';
import AdminLayout from '@/layouts/admin-layout';
import { formatPhone, money, useAdmin, waTo } from '@/lib/admin';
import { StatusBadge } from '@/components/admin/kit';
import { btn, ui } from '@/lib/ui';

type Row = { id: number; reference: string; name: string; phone: string; move_type: string; move_date: string | null; is_urgent: boolean; status: string; unread: boolean; created: string };
type TJ = { id: number; time: string; customer: string; move_type: string; status: string; truck: string | null; crew: string[] };
type Props = { stats: { newLeads?: number; urgentLeads?: number; pendingQuotes?: number; todaysJobs?: number; revenueMonth?: number }; latest: Row[]; urgent: Row[]; todayJobs: TJ[]; mine: number | null };

function Stat({ Icon, label, value, tone }: { Icon: typeof Inbox; label: string; value: string | number; tone: 'indigo' | 'red' | 'green' }) {
    const bg = { indigo: 'bg-[#3D47D1]', red: 'bg-[#E0121F]', green: 'bg-[#128C4A]' }[tone];
    return (
        <div className={`${ui.card} flex items-center gap-4 p-5`}>
            <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-white ${bg}`}><Icon className="size-6" /></span>
            <div><p className={`text-sm font-semibold ${ui.muted}`}>{label}</p><p className={`${ui.display} text-4xl leading-none text-foreground`}>{value}</p></div>
        </div>
    );
}

function LeadRow({ l }: { l: Row }) {
    return (
        <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border py-3 last:border-0">
            <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground">
                    {l.unread && <span className="mr-2 inline-block size-2.5 rounded-full bg-[#E0121F]" aria-label="Unread" />}
                    <a href={`/admin/leads/${l.id}`} className="hover:underline">{l.name}</a>
                    {l.is_urgent && <span className="ml-2 rounded-full bg-[#E0121F] px-2 py-0.5 text-xs font-bold text-white">URGENT</span>}
                </p>
                <p className={`text-sm ${ui.muted}`}>{l.move_type}{l.move_date ? ` · ${l.move_date}` : ''} · {l.created} · {l.reference}</p>
            </div>
            <div className="flex gap-2">
                <a href={waTo(l.phone, `Hi ${l.name.split(' ')[0]}, this is MASHI Movers about your quote request ${l.reference}.`)} target="_blank" rel="noopener" aria-label={`WhatsApp ${l.name}`} className="grid size-11 place-items-center rounded-full border border-border"><BrandIcon name="whatsapp" className="size-7 rounded-full" /></a>
                <a href={`tel:+1${l.phone}`} className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm font-semibold text-foreground">{formatPhone(l.phone)}</a>
            </div>
        </li>
    );
}

export default function AdminHome({ stats, latest, urgent, todayJobs, mine }: Props) {
    const { admin, auth } = useAdmin();
    const hasStats = Object.keys(stats).length > 0;

    return (
        <AdminLayout title="Overview">
            <p className="mb-5 text-lg">Welcome back, {auth.user.name.split(' ')[0]}.</p>

            {mine !== null && (
                <div className={`${ui.card} mb-6 p-6`}>
                    <h2 className={ui.h3}>Your jobs</h2>
                    <p className={`mt-1 mb-4 ${ui.muted}`}>{mine === 0 ? 'Nothing is assigned to you right now.' : `You have ${mine} upcoming job${mine === 1 ? '' : 's'}.`}</p>
                    <a href="/admin/my-jobs" className={btn('indigo')}>Open my jobs</a>
                </div>
            )}
            {!hasStats && mine === null && <div className={`${ui.card} p-6`}><h2 className={ui.h3}>You are signed in</h2><p className={`mt-1 ${ui.muted}`}>Nothing to show for your role yet.</p></div>}

            {hasStats && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {stats.newLeads !== undefined && <Stat Icon={Inbox} label="New leads" value={stats.newLeads} tone="indigo" />}
                    {stats.urgentLeads !== undefined && <Stat Icon={Siren} label="Urgent same-day" value={stats.urgentLeads} tone="red" />}
                    {stats.pendingQuotes !== undefined && <Stat Icon={FileText} label="Quotes waiting" value={stats.pendingQuotes} tone="indigo" />}
                    {stats.todaysJobs !== undefined && <Stat Icon={CalendarClock} label="Today’s jobs" value={stats.todaysJobs} tone="indigo" />}
                    {stats.revenueMonth !== undefined && <Stat Icon={DollarSign} label="Revenue this month" value={money(stats.revenueMonth)} tone="green" />}
                </div>
            )}

            {stats.todaysJobs !== undefined && (
                <section className={`${ui.card} mt-8 p-5`}>
                    <div className="mb-1 flex items-center justify-between"><h2 className={ui.h3}>Today’s jobs</h2><a href="/admin/today" className={`${ui.link} text-sm`}>Open today’s screen</a></div>
                    {todayJobs.length === 0 && <p className={ui.muted}>Nothing booked today.</p>}
                    <ul>{todayJobs.map((j) => (
                        <li key={j.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border py-3 last:border-0">
                            <span className={`${ui.display} text-2xl text-[#3D47D1] dark:text-[#9AA2F7]`}>{j.time}</span>
                            <div className="min-w-0 flex-1"><a href={`/admin/jobs/${j.id}`} className="font-semibold text-foreground hover:underline">{j.customer}</a><p className={`text-sm ${ui.muted}`}>{j.move_type} · {j.truck ?? 'no truck'} · {j.crew.length ? j.crew.join(', ') : 'no crew'}</p></div>
                            <StatusBadge status={j.status} />
                        </li>
                    ))}</ul>
                </section>
            )}

            {urgent.length > 0 && (
                <section className="mt-8 rounded-2xl border-2 border-[#E0121F] bg-card p-5 text-card-foreground">
                    <h2 className={`${ui.h3} mb-1 ${ui.redText}`}>Urgent same-day requests</h2>
                    <ul>{urgent.map((l) => <LeadRow key={l.id} l={l} />)}</ul>
                </section>
            )}

            {latest.length > 0 && (
                <section className={`${ui.card} mt-8 p-5`}>
                    <div className="mb-1 flex items-center justify-between"><h2 className={ui.h3}>Latest leads</h2><a href="/admin/leads" className={`${ui.link} text-sm`}>See all leads</a></div>
                    <ul>{latest.map((l) => <LeadRow key={l.id} l={l} />)}</ul>
                </section>
            )}
            {hasStats && latest.length === 0 && <p className={`mt-8 ${ui.muted}`}>No leads yet. They appear here as soon as someone sends the quote form.</p>}
        </AdminLayout>
    );
}
