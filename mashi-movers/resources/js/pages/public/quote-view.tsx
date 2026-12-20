import { Head, useForm } from '@inertiajs/react';
import { CheckCircle, Download, TriangleAlert } from 'lucide-react';
import { type FormEvent } from 'react';
import BrandIcon from '@/components/site/brand-icon';
import PublicLayout from '@/layouts/public-layout';
import { useSite } from '@/lib/use-site';
import { btn, ui } from '@/lib/ui';

type Q = {
    number: string; status: string; items: { description: string; quantity: number; unit_price: number; total: number }[]; total: number; notes: string | null;
    valid_until: string | null; expired: boolean; accepted_name: string | null; accepted_at: string | null; customer: string; move_type: string; move_date: string | null;
    pickup: string | null; dropoff: string | null; created: string;
};
const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

export default function QuoteView({ quote: q, token }: { quote: Q; token: string }) {
    const { site, wa } = useSite();
    const f = useForm({ name: '', agree: false });
    const submit = (e: FormEvent) => { e.preventDefault(); f.post(`/q/${token}/accept`, { preserveScroll: true }); };

    return (
        <PublicLayout>
            <Head title={`Quote ${q.number}`}><meta name="robots" content="noindex" /></Head>
            <section className="mx-auto max-w-3xl px-5 py-12">
                <p className={ui.eyebrow}>Quote {q.number}</p>
                <h1 className={`${ui.display} text-5xl text-foreground sm:text-6xl`}>Hi {q.customer.split(' ')[0]}, here is your quote</h1>
                <p className={`mt-2 ${ui.muted}`}>Prepared {q.created}{q.valid_until ? ` · valid until ${q.valid_until}` : ''}</p>

                {q.status === 'accepted' && (
                    <p role="status" className="mt-6 flex items-start gap-3 rounded-xl border border-[#128C4A] bg-[#128C4A]/10 p-4 font-semibold text-foreground"><CheckCircle className="mt-0.5 size-5 shrink-0 text-[#128C4A]" />Accepted by {q.accepted_name} on {q.accepted_at}. Thank you! We will be in touch to confirm the details.</p>
                )}
                {q.status === 'declined' && <p className={`${ui.card} mt-6 p-4`}>This quote was marked as declined. Contact us any time if you would like a new one.</p>}
                {q.expired && <p role="alert" className="mt-6 flex items-start gap-3 rounded-xl border border-[#B45309] bg-[#B45309]/10 p-4 font-semibold text-foreground"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-[#B45309]" />This quote has expired. Please contact us for an updated one.</p>}

                <div className={`${ui.card} mt-6 p-5`}>
                    <h2 className={ui.h3}>The job</h2>
                    <p className="mt-1 text-foreground">{q.move_type}{q.move_date ? ` · ${q.move_date}` : ''}</p>
                    {q.pickup && <p className={ui.muted}>From: {q.pickup}</p>}
                    {q.dropoff && <p className={ui.muted}>To: {q.dropoff}</p>}
                </div>

                <div className={`${ui.card} mt-5 overflow-hidden`}>
                    <table className="w-full text-left text-foreground">
                        <thead className="bg-[#3D47D1] text-white"><tr><th className="p-3">Description</th><th className="p-3 text-right">Amount</th></tr></thead>
                        <tbody>
                            {q.items.map((i, n) => (
                                <tr key={n} className="border-b border-border"><td className="p-3">{i.description}{i.quantity !== 1 && <span className={`block text-sm ${ui.muted}`}>{i.quantity} × {money(i.unit_price)}</span>}</td><td className="p-3 text-right font-semibold">{money(i.total)}</td></tr>
                            ))}
                        </tbody>
                        <tfoot><tr><td className="p-3 text-lg font-bold">Total</td><td className={`${ui.display} p-3 text-right text-3xl`}>{money(q.total)}</td></tr></tfoot>
                    </table>
                </div>

                {q.notes && <div className={`${ui.card} mt-5 p-5`}><h2 className={ui.h3}>Notes and terms</h2><p className="mt-1 whitespace-pre-wrap text-foreground">{q.notes}</p></div>}
                <p className={`mt-4 text-sm ${ui.muted}`}>Any change to the load or the job is written on your quote and agreed with you before work starts.</p>

                {q.status === 'sent' && !q.expired && (
                    <form onSubmit={submit} className={`${ui.card} mt-6 grid gap-4 border-2 border-[#3D47D1] p-5`}>
                        <h2 className={ui.h3}>Accept this quote</h2>
                        <label className="grid gap-1.5 font-semibold text-foreground">Type your full name
                            <input className={ui.input} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} autoComplete="name" />
                            {f.errors.name && <span role="alert" className={`text-sm font-normal ${ui.redText}`}>{f.errors.name}</span>}
                        </label>
                        <label className="flex items-start gap-3 text-foreground"><input type="checkbox" className="mt-1 size-5 accent-[#3D47D1]" checked={f.data.agree} onChange={(e) => f.setData('agree', e.target.checked)} />I accept this quote for {money(q.total)}.</label>
                        {f.errors.agree && <span role="alert" className={`text-sm ${ui.redText}`}>{f.errors.agree}</span>}
                        <div><button type="submit" disabled={f.processing} className={`${btn('red')} disabled:opacity-60`}>{f.processing ? 'Saving…' : 'Accept quote'}</button></div>
                    </form>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                    <a href={`/q/${token}/pdf`} target="_blank" rel="noopener" className={btn('outline')}><Download className="size-5" />Download PDF</a>
                    <a href={wa(`Hi ${site.business_name}, I have a question about quote ${q.number}.`)} target="_blank" rel="noopener" className={btn('outline')}><BrandIcon name="whatsapp" className="size-6 rounded-full" />Ask a question</a>
                </div>
            </section>
        </PublicLayout>
    );
}
