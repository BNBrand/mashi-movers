import { MapPin } from 'lucide-react';
import { MessageButtons, StatusBadge } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { ui } from '@/lib/ui';

type J = { id: number; time: string; customer: string; move_type: string; status: string; truck: string | null; crew: string[]; phone: string; email: string | null; address: string | null; reminder: string; confirmed: string };

function Day({ title, date, jobs, empty }: { title: string; date: string; jobs: J[]; empty: string }) {
    return (
        <section className="mb-8">
            <h2 className={`${ui.display} text-3xl text-foreground`}>{title}</h2>
            <p className={`mb-3 ${ui.muted}`}>{date}</p>
            {jobs.length === 0 && <p className={`${ui.card} p-5 ${ui.muted}`}>{empty}</p>}
            <div className="grid gap-4">
                {jobs.map((j) => (
                    <article key={j.id} className={`${ui.card} p-5`}>
                        <div className="flex flex-wrap items-center gap-3">
                            <span className={`${ui.display} text-3xl text-[#3D47D1] dark:text-[#9AA2F7]`}>{j.time}</span>
                            <a href={`/admin/jobs/${j.id}`} className="text-lg font-semibold text-foreground hover:underline">{j.customer}</a>
                            <StatusBadge status={j.status} />
                        </div>
                        <p className={`mt-1 ${ui.muted}`}>{j.move_type} · {j.truck ?? 'no truck yet'} · {j.crew.length ? j.crew.join(', ') : 'no crew yet'}</p>
                        {j.address && <a className={`${ui.link} mt-2 inline-flex items-start gap-1`} target="_blank" rel="noopener" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(j.address)}`}><MapPin className="mt-1 size-4 shrink-0" />{j.address}</a>}
                        <div className="mt-4"><p className="mb-1.5 text-sm font-semibold text-foreground">Send the reminder</p><MessageButtons phone={j.phone} email={j.email} text={j.reminder} subject="Reminder about your move" /></div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default function Today({ today, tomorrow, dates }: { today: J[]; tomorrow: J[]; dates: { today: string; tomorrow: string } }) {
    return (
        <AdminLayout title="Today’s jobs">
            <Day title="Today" date={dates.today} jobs={today} empty="No jobs today." />
            <Day title="Tomorrow" date={dates.tomorrow} jobs={tomorrow} empty="No jobs tomorrow. Nothing to remind." />
        </AdminLayout>
    );
}
