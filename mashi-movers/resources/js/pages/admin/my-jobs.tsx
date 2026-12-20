import { router } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import { MessageButtons, StatusBadge } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { btn, ui } from '@/lib/ui';

type J = { id: number; when: string; status: string; customer: string; phone: string; move_type: string; pickup: string | null; dropoff: string | null; extras: string[]; notes: string | null; truck: string | null; team: string[] };
const map = (a: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`;

export default function MyJobs({ jobs }: { jobs: J[] }) {
    const set = (id: number, status: string) => router.post(`/admin/my-jobs/${id}/status`, { status }, { preserveScroll: true });
    return (
        <AdminLayout title="My jobs">
            {jobs.length === 0 && <p className={`${ui.card} p-6 ${ui.muted}`}>No jobs assigned to you right now.</p>}
            <div className="grid gap-5">
                {jobs.map((j) => (
                    <article key={j.id} className={`${ui.card} p-5`}>
                        <div className="flex flex-wrap items-center gap-3"><h2 className={`${ui.display} text-3xl text-foreground`}>{j.when}</h2><StatusBadge status={j.status} /></div>
                        <p className="mt-1 text-lg font-semibold text-foreground">{j.customer} · {j.move_type}</p>
                        <div className="mt-3 grid gap-2">
                            {j.pickup && <a className={`${ui.link} inline-flex items-start gap-1`} href={map(j.pickup)} target="_blank" rel="noopener"><MapPin className="mt-1 size-4 shrink-0" />From: {j.pickup}</a>}
                            {j.dropoff && <a className={`${ui.link} inline-flex items-start gap-1`} href={map(j.dropoff)} target="_blank" rel="noopener"><MapPin className="mt-1 size-4 shrink-0" />To: {j.dropoff}</a>}
                        </div>
                        <p className={`mt-3 ${ui.muted}`}>{j.truck ? `Truck: ${j.truck}. ` : ''}Team: {j.team.join(', ')}</p>
                        {j.extras.length > 0 && <p className="mt-1 text-foreground">Extras: {j.extras.join(', ')}</p>}
                        {j.notes && <p className="mt-3 rounded-lg bg-background p-3 whitespace-pre-wrap text-foreground">{j.notes}</p>}
                        <div className="mt-4"><MessageButtons phone={j.phone} text={`Hi ${j.customer.split(' ')[0]}, we are on our way.`} /></div>
                        <div className="mt-4 flex flex-wrap gap-3">
                            {j.status === 'scheduled' && <button type="button" onClick={() => set(j.id, 'in_progress')} className={btn('indigo')}>Start the job</button>}
                            {j.status === 'in_progress' && <button type="button" onClick={() => set(j.id, 'completed')} className={btn('red')}>Mark completed</button>}
                        </div>
                    </article>
                ))}
            </div>
        </AdminLayout>
    );
}
