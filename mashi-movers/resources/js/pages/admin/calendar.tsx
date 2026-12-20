import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, TriangleAlert } from 'lucide-react';
import { Tabs } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { cap } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Ev = { id: number; date: string; time: string; end_time: string | null; status: string; customer: string; move_type: string; truck: string | null; crew: string[]; conflict: boolean };
type Props = { view: 'month' | 'week' | 'day'; date: string; from: string; to: string; today: string; events: Ev[] };

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const TONE: Record<string, string> = { scheduled: 'bg-[#3D47D1] text-white', in_progress: 'bg-[#B45309] text-white', completed: 'bg-[#128C4A] text-white', cancelled: 'bg-[#4B5563] text-white line-through' };

function Chip({ e, detail }: { e: Ev; detail?: boolean }) {
    return (
        <a href={`/admin/jobs/${e.id}`} title={`${e.customer} · ${cap(e.status)}`}
            className={`block rounded-md px-2 py-1 text-xs leading-snug font-semibold ${TONE[e.status] ?? TONE.scheduled} ${e.conflict ? 'ring-2 ring-[#E0121F] ring-offset-1 ring-offset-card' : ''}`}>
            {e.conflict && <TriangleAlert className="mr-1 inline size-3" aria-label="Scheduling conflict" />}
            {e.time} {e.customer}
            {detail && <span className="block font-normal opacity-95">{e.move_type}{e.truck ? ` · ${e.truck}` : ''}{e.crew.length ? ` · ${e.crew.join(', ')}` : ''}</span>}
        </a>
    );
}

export default function Calendar({ view, date, from, to, today, events }: Props) {
    const days: string[] = [];
    for (let d = parse(from); ymd(d) <= to; d.setDate(d.getDate() + 1)) days.push(ymd(d));
    const go = (v: string, d: string) => router.get('/admin/calendar', { view: v, date: d }, { preserveState: true, replace: true });
    const shift = (dir: -1 | 1) => {
        const d = parse(date);
        if (view === 'month') d.setMonth(d.getMonth() + dir, 1); else d.setDate(d.getDate() + dir * (view === 'week' ? 7 : 1));
        go(view, ymd(d));
    };
    const cur = parse(date);
    const title = view === 'month' ? cur.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : view === 'week' ? `${parse(from).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} to ${parse(to).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
            : cur.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const on = (d: string) => events.filter((e) => e.date === d);
    const dayLabel = (d: string) => parse(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const nav = 'grid size-11 place-items-center rounded-full border border-border bg-card text-foreground hover:bg-accent';

    const agenda = (
        <div className="grid gap-3">
            {days.map((d) => (
                <section key={d} className={`${ui.card} p-4 ${d === today ? 'border-[#3D47D1]' : ''}`}>
                    <h3 className="font-semibold text-foreground">{dayLabel(d)}{d === today && <span className="ml-2 rounded-full bg-[#3D47D1] px-2 py-0.5 text-xs text-white">Today</span>}</h3>
                    <div className="mt-2 grid gap-2">{on(d).map((e) => <Chip key={e.id} e={e} detail />)}{on(d).length === 0 && <p className={`text-sm ${ui.muted}`}>Nothing booked.</p>}</div>
                </section>
            ))}
        </div>
    );

    return (
        <AdminLayout title="Calendar">
            <div className="mb-4 flex flex-wrap items-center gap-3">
                <button type="button" aria-label="Previous" className={nav} onClick={() => shift(-1)}><ChevronLeft /></button>
                <button type="button" aria-label="Next" className={nav} onClick={() => shift(1)}><ChevronRight /></button>
                <button type="button" className={`${btn('outline')} !min-h-11 !px-4`} onClick={() => go(view, today)}>Today</button>
                <h2 className={`${ui.display} text-2xl text-foreground sm:text-3xl`}>{title}</h2>
            </div>
            <Tabs active={view} onPick={(k) => go(k, date)} tabs={[{ key: 'month', label: 'Month' }, { key: 'week', label: 'Week' }, { key: 'day', label: 'Day' }]} />
            <p className={`mb-4 text-sm ${ui.muted}`}>A red outline with a warning mark means the same truck or crew member is booked twice at that time.</p>

            {view === 'month' && (
                <>
                    <div className="hidden md:block">
                        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => <div key={w} className="bg-card p-2 text-center text-sm font-semibold text-foreground">{w}</div>)}
                            {days.map((d) => (
                                <div key={d} className={`min-h-28 bg-card p-1.5 ${parse(d).getMonth() !== cur.getMonth() ? 'opacity-50' : ''}`}>
                                    <p className={`mb-1 text-right text-sm font-semibold ${d === today ? 'text-[#C4121C] dark:text-[#FF8A90]' : 'text-foreground'}`}>{parse(d).getDate()}</p>
                                    <div className="grid gap-1">{on(d).map((e) => <Chip key={e.id} e={e} />)}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="md:hidden">{agenda}</div>
                </>
            )}

            {view === 'week' && (
                <>
                    <div className="hidden gap-2 md:grid md:grid-cols-7">
                        {days.map((d) => (
                            <section key={d} className={`${ui.card} min-h-48 p-2 ${d === today ? 'border-[#3D47D1]' : ''}`}>
                                <h3 className="mb-2 text-center text-sm font-semibold text-foreground">{dayLabel(d)}</h3>
                                <div className="grid gap-1.5">{on(d).map((e) => <Chip key={e.id} e={e} detail />)}</div>
                            </section>
                        ))}
                    </div>
                    <div className="md:hidden">{agenda}</div>
                </>
            )}

            {view === 'day' && agenda}
        </AdminLayout>
    );
}
