import { Download } from 'lucide-react';
import { Card } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { money } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Pt = { label: string; value: number };
type Props = { leadsPerWeek: Pt[]; revenuePerMonth: Pt[]; conversion: { all: number; recent: number; total: number }; popular: Pt[]; sources: Pt[]; money: { billed: number; collected: number; outstanding: number } };

function Bars({ data, fmt = (n: number) => String(n) }: { data: Pt[]; fmt?: (n: number) => string }) {
    const max = Math.max(1, ...data.map((d) => Number(d.value)));
    return (
        <ul className="grid gap-2">
            {data.map((d) => (
                <li key={d.label} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3 text-sm text-foreground">
                    <span className="truncate">{d.label}</span>
                    <span className="h-5 rounded bg-border"><span className="block h-5 rounded bg-[#3D47D1]" style={{ width: `${Math.max(2, (Number(d.value) / max) * 100)}%` }} /></span>
                    <span className="min-w-12 text-right font-semibold">{fmt(Number(d.value))}</span>
                </li>
            ))}
            {data.length === 0 && <li className={ui.muted}>No data yet.</li>}
        </ul>
    );
}

const Stat = ({ label, value }: { label: string; value: string }) => <div className={`${ui.card} p-5`}><p className={`text-sm font-semibold ${ui.muted}`}>{label}</p><p className={`${ui.display} text-4xl text-foreground`}>{value}</p></div>;

export default function Reports({ leadsPerWeek, revenuePerMonth, conversion, popular, sources, money: m }: Props) {
    return (
        <AdminLayout title="Reports">
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Stat label="Leads booked, all time" value={`${conversion.all}%`} />
                <Stat label="Leads booked, last 90 days" value={`${conversion.recent}%`} />
                <Stat label="Money collected" value={money(m.collected)} />
                <Stat label="Still owed" value={money(m.outstanding)} />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
                <Card title="New leads per week"><Bars data={leadsPerWeek} /></Card>
                <Card title="Money received per month"><Bars data={revenuePerMonth} fmt={money} /></Card>
                <Card title="Most requested jobs"><Bars data={popular} /></Card>
                <Card title="Where leads come from"><Bars data={sources} /></Card>
            </div>
            <Card title="Download your data" desc="Spreadsheet files you can open in Excel or Google Sheets." className="mt-6">
                <div className="flex flex-wrap gap-3">
                    {['leads', 'jobs', 'invoices'].map((t) => <a key={t} href={`/admin/export/${t}`} className={btn('outline')}><Download className="size-5" />{t[0].toUpperCase() + t.slice(1)} (CSV)</a>)}
                </div>
            </Card>
        </AdminLayout>
    );
}
