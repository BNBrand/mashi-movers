import { useForm } from '@inertiajs/react';
import { ArrowLeft, FileText, MapPin, MessageSquare, Phone } from 'lucide-react';
import { type FormEvent, type ReactNode } from 'react';
import { Badge, Card, Field } from '@/components/admin/kit';
import BrandIcon from '@/components/site/brand-icon';
import AdminLayout from '@/layouts/admin-layout';
import { STATUS_TONE, cap, formatPhone, money, useAdmin, waTo } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

type Lead = {
    id: number; reference: string; status: string; is_urgent: boolean; move_type: string; move_date: string | null;
    pickup_address: string | null; dropoff_address: string | null; home_size: string | null; special_items: string[]; notes: string | null;
    internal_notes: string | null; created: string; photos: string[]; quotes: { id: number; number: string; total: number; status: string }[];
    customer: { name: string; phone: string; email: string | null; other_requests: number };
};

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="grid gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-4"><dt className={`font-semibold ${ui.muted}`}>{label}</dt><dd className="text-foreground">{children}</dd></div>
);
const mapLink = (a: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`;

export default function LeadPage({ lead, statuses }: { lead: Lead; statuses: string[] }) {
    const { site } = useAdmin();
    const c = lead.customer;
    const first = c.name.split(' ')[0];
    const f = useForm({ status: lead.status, internal_notes: lead.internal_notes ?? '' });
    const save = (e: FormEvent) => { e.preventDefault(); f.put(`/admin/leads/${lead.id}`, { preserveScroll: true }); };

    const hello = `Hi ${first}, this is ${site.business_name} about your ${lead.move_type.toLowerCase()} request (${lead.reference}). ${lead.is_urgent ? 'We saw it is urgent. ' : ''}When is a good time to talk?`;
    const contact = 'inline-flex min-h-12 items-center gap-2 rounded-xl border border-border bg-card px-4 font-semibold text-foreground hover:border-[#3D47D1]';

    return (
        <AdminLayout title={`Lead ${lead.reference}`}>
            <a href="/admin/leads" className={`${ui.link} mb-4 inline-flex items-center gap-1`}><ArrowLeft className="size-4" />All leads</a>

            <div className="mb-6 flex flex-wrap items-center gap-3">
                <h2 className={`${ui.display} text-4xl text-foreground`}>{c.name}</h2>
                <Badge tone={STATUS_TONE[lead.status] ?? 'gray'}>{cap(lead.status)}</Badge>
                {lead.is_urgent && <Badge tone="red">URGENT same day</Badge>}
                <span className={`text-sm ${ui.muted}`}>Received {lead.created}</span>
            </div>

            <div className="mb-6 flex flex-wrap gap-3">
                <a className={contact} href={waTo(c.phone, hello)} target="_blank" rel="noopener"><BrandIcon name="whatsapp" className="size-7 rounded-full" />WhatsApp</a>
                <a className={contact} href={`tel:+1${c.phone}`}><Phone className="size-5 text-[#E0121F]" />Call {formatPhone(c.phone)}</a>
                <a className={contact} href={`sms:+1${c.phone}?&body=${encodeURIComponent(hello)}`}><MessageSquare className="size-5 text-[#3D47D1] dark:text-[#9AA2F7]" />Text</a>
                {c.email && <a className={contact} href={`mailto:${c.email}?subject=${encodeURIComponent(`Your quote request ${lead.reference}`)}&body=${encodeURIComponent(hello)}`}><BrandIcon name="email" className="size-7 rounded-full" />Email</a>}
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <div className="grid gap-6">
                    <Card title="The job">
                        <dl className="grid gap-3">
                            <Row label="Type">{lead.move_type}</Row>
                            <Row label="Preferred date">{lead.move_date ?? 'Flexible'}</Row>
                            <Row label="From">{lead.pickup_address ? <a className={`${ui.link} inline-flex items-start gap-1`} href={mapLink(lead.pickup_address)} target="_blank" rel="noopener"><MapPin className="mt-1 size-4 shrink-0" />{lead.pickup_address}</a> : '-'}</Row>
                            {lead.dropoff_address && <Row label="To"><a className={`${ui.link} inline-flex items-start gap-1`} href={mapLink(lead.dropoff_address)} target="_blank" rel="noopener"><MapPin className="mt-1 size-4 shrink-0" />{lead.dropoff_address}</a></Row>}
                            {lead.home_size && <Row label="Size">{lead.home_size}</Row>}
                            {lead.special_items.length > 0 && <Row label="Extras"><span className="flex flex-wrap gap-2">{lead.special_items.map((i) => <Badge key={i}>{i}</Badge>)}</span></Row>}
                            {lead.notes && <Row label="Customer notes"><span className="whitespace-pre-wrap">{lead.notes}</span></Row>}
                        </dl>
                        {lead.photos.length > 0 && (
                            <div className="mt-5">
                                <p className={`mb-2 font-semibold ${ui.muted}`}>Photos from the customer</p>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{lead.photos.map((p) => <a key={p} href={p} target="_blank" rel="noopener"><img src={p} alt="Customer photo" loading="lazy" className="aspect-square w-full rounded-lg object-cover" /></a>)}</div>
                            </div>
                        )}
                    </Card>
                    <Card title="Customer">
                        <dl className="grid gap-3">
                            <Row label="Name">{c.name}</Row>
                            <Row label="Phone">{formatPhone(c.phone)}</Row>
                            <Row label="Email">{c.email ?? '-'}</Row>
                            {c.other_requests > 0 && <Row label="History">{c.other_requests} other request{c.other_requests > 1 ? 's' : ''} from this customer</Row>}
                        </dl>
                    </Card>
                </div>

                <div className="grid content-start gap-6">
                    <Card title="Status and notes">
                        <form onSubmit={save} className="grid gap-4">
                            <Field label="Status" error={f.errors.status}><select className={ui.input} value={f.data.status} onChange={(e) => f.setData('status', e.target.value)}>{statuses.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select></Field>
                            <Field label="Private notes" error={f.errors.internal_notes} hint="Only your team sees these."><textarea className={`${ui.input} py-2`} rows={5} value={f.data.internal_notes} onChange={(e) => f.setData('internal_notes', e.target.value)} /></Field>
                            <button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{f.processing ? 'Saving…' : 'Save'}</button>
                            {f.recentlySuccessful && <p role="status" className="font-semibold text-[#128C4A] dark:text-[#4ADE80]">Saved.</p>}
                        </form>
                    </Card>
                    <Card title="Quotes">
                        {lead.quotes.length > 0 && (
                            <ul className="mb-4 divide-y divide-border">
                                {lead.quotes.map((z) => (
                                    <li key={z.id} className="flex items-center gap-3 py-2">
                                        <a href={`/admin/quotes/${z.id}`} className={`${ui.link} flex-1`}>{z.number}</a>
                                        <span className="font-semibold text-foreground">{money(z.total)}</span>
                                        <Badge tone={STATUS_TONE[z.status] ?? 'gray'}>{cap(z.status)}</Badge>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <a href={`/admin/quotes/create?lead=${lead.id}`} className={`${btn('indigo')} w-full`}><FileText className="size-5" />{lead.quotes.length ? 'Write another quote' : 'Write a quote'}</a>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
