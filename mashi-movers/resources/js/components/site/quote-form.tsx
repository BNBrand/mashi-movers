import { useForm } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import BrandIcon from '@/components/site/brand-icon';
import { photo } from '@/lib/site';
import { useSite } from '@/lib/use-site';
import { btn, ui } from '@/lib/ui';

const MOVE_TYPES = ['Local move', 'Long-distance move', 'Packing only', 'Furniture assembly', 'Hot tub or heavy item', 'TV mounting', 'Junk removal', 'Something else'];
const EXTRAS = ['Hot tub', 'Piano', 'TV mounting', 'Furniture assembly', 'Packing help', 'Junk removal', 'Heavy or oversized items', 'Stairs or no elevator'];
const STEPS = ['Contact', 'The job', 'Addresses', 'Details'];

type Data = {
    name: string; phone: string; email: string;
    move_type: string; is_urgent: boolean; move_date: string; home_size: string; special_items: string[];
    from_street: string; from_city: string; from_state: string; from_zip: string;
    to_street: string; to_city: string; to_state: string; to_zip: string;
    notes: string; photos: File[]; website: string;
};
export type QuotePick = { type: string | null; urgent: boolean; n: number };

const stepOf = (key: string) => {
    if (['name', 'phone', 'email'].includes(key)) return 0;
    if (/^(move_type|is_urgent|move_date|home_size|special_items)/.test(key)) return 1;
    if (/^(from|to)_/.test(key)) return 2;
    return 3;
};

function Field({ label, error, children, className = '' }: { label: string; error?: string; children: ReactNode; className?: string }) {
    return (
        <label className={`grid gap-1.5 font-semibold text-foreground ${className}`}>
            {label}
            {children}
            {error && <span role="alert" className={`text-sm font-normal ${ui.redText}`}>{error}</span>}
        </label>
    );
}

export default function QuoteForm({ pick }: { pick: QuotePick }) {
    const { site, wa } = useSite();
    const box = useRef<HTMLDivElement>(null);
    const [step, setStep] = useState(0);
    const [local, setLocal] = useState<Record<string, string>>({});
    const form = useForm<Data>({
        name: '', phone: '', email: '', move_type: pick.type ?? 'Local move', is_urgent: pick.urgent, move_date: '', home_size: '', special_items: [],
        from_street: '', from_city: '', from_state: 'MD', from_zip: '', to_street: '', to_city: '', to_state: 'MD', to_zip: '',
        notes: '', photos: [], website: '',
    });
    const { data, setData } = form;
    const today = new Date().toISOString().slice(0, 10);
    const needsTo = data.move_type === 'Local move' || data.move_type === 'Long-distance move';
    const err = (k: string) => local[k] ?? (form.errors as Record<string, string>)[k];

    // A service card was clicked: pre-select that job type
    useEffect(() => {
        if (pick.n > 0 && pick.type) {
            setData('move_type', pick.type);
            setData('is_urgent', pick.urgent);
            setStep((s) => (s > 1 ? 1 : s));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pick.n]);

    const toTop = () => box.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const check = (s: number) => {
        const e: Record<string, string> = {};
        const digits = data.phone.replace(/\D/g, '');
        if (s === 0) {
            if (!data.name.trim()) e.name = 'Enter your name.';
            if (digits.length < 10 || digits.length > 11) e.phone = 'Enter a valid phone number, for example 443-522-8937.';
        }
        if (s === 2) {
            const need = (p: 'from' | 'to') => {
                if (!data[`${p}_street`].trim()) e[`${p}_street`] = 'Enter the street address.';
                if (!data[`${p}_city`].trim()) e[`${p}_city`] = 'Enter the city.';
                if (!/^\d{5}$/.test(data[`${p}_zip`])) e[`${p}_zip`] = 'Enter a 5-digit ZIP code.';
            };
            need('from');
            if (needsTo) need('to');
        }
        setLocal(e);
        return Object.keys(e).length === 0;
    };

    const next = () => { if (check(step)) { setStep(step + 1); toTop(); } };
    const submit = (ev: FormEvent) => {
        ev.preventDefault();
        if (step < STEPS.length - 1) return next();
        form.post('/quote', {
            forceFormData: true,
            preserveScroll: true,
            onError: (errs) => { setStep(Math.min(...Object.keys(errs).map(stepOf))); toTop(); },
        });
    };

    const toggleItem = (item: string) =>
        setData('special_items', data.special_items.includes(item) ? data.special_items.filter((i) => i !== item) : [...data.special_items, item]);

    const addr = (p: 'from' | 'to', title: string) => (
        <fieldset className="grid gap-4 sm:grid-cols-6">
            <legend className={`${ui.h3} mb-2 text-foreground`}>{title}</legend>
            <Field className="sm:col-span-6" label="Street address" error={err(`${p}_street`)}>
                <input className={ui.input} value={data[`${p}_street`]} onChange={(e) => setData(`${p}_street`, e.target.value)} autoComplete="street-address" />
            </Field>
            <Field className="sm:col-span-3" label="City" error={err(`${p}_city`)}>
                <input className={ui.input} value={data[`${p}_city`]} onChange={(e) => setData(`${p}_city`, e.target.value)} />
            </Field>
            <Field className="sm:col-span-1" label="State" error={err(`${p}_state`)}>
                <input className={ui.input} maxLength={2} value={data[`${p}_state`]} onChange={(e) => setData(`${p}_state`, e.target.value.toUpperCase())} />
            </Field>
            <Field className="sm:col-span-2" label="ZIP code" error={err(`${p}_zip`)}>
                <input className={ui.input} inputMode="numeric" maxLength={5} value={data[`${p}_zip`]} onChange={(e) => setData(`${p}_zip`, e.target.value.replace(/\D/g, ''))} />
            </Field>
        </fieldset>
    );

    return (
        <section id="quote" className="bg-background py-12 sm:py-16">
            <div className={`${ui.wrap} grid items-start gap-10 lg:grid-cols-[.8fr_1.2fr]`}>
                <div className="lg:sticky lg:top-24">
                    <p className={ui.eyebrow}>Free quote</p>
                    <h1 className={ui.h2}>Tell us what needs moving</h1>
                    <ul className="mt-5 space-y-2.5 text-lg">
                        {['Takes about two minutes', 'Priced by hand, flat rate', 'Itemized quote in writing'].map((t) => (
                            <li key={t} className="flex gap-3"><span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-[#3D47D1] text-white"><Check className="size-3.5" /></span>{t}</li>
                        ))}
                    </ul>
                    <img src={photo('crew-carrying-wrapped-furniture', true)} alt="MASHI Movers crew carrying wrapped furniture" loading="lazy" className="mt-6 hidden aspect-[4/3] w-full rounded-2xl object-cover shadow-md lg:block" />
                    <p className={`mt-5 ${ui.muted}`}>Prefer to talk?{' '}
                        <a className={`${ui.link} inline-flex items-center gap-1.5`} href={wa()} target="_blank" rel="noopener"><BrandIcon name="whatsapp" className="size-5 rounded-full" />WhatsApp {site.phone}</a>
                    </p>
                </div>

                <div ref={box} className="scroll-mt-24">
                    <ol className="mb-5 grid grid-cols-4 gap-2" aria-label="Progress">
                        {STEPS.map((s, i) => (
                            <li key={s} aria-current={i === step ? 'step' : undefined}
                                className={`border-t-4 pt-2 text-sm font-semibold ${i <= step ? 'border-[#E0121F] text-foreground' : 'border-border text-muted-foreground'}`}>{i + 1}. {s}</li>
                        ))}
                    </ol>
                    <form onSubmit={submit} noValidate className={`${ui.card} relative grid gap-5 p-5 sm:p-7`}>
                        {step === 0 && (<>
                            <Field label="Your name" error={err('name')}><input className={ui.input} value={data.name} onChange={(e) => setData('name', e.target.value)} autoComplete="name" /></Field>
                            <Field label="Phone number" error={err('phone')}><input className={ui.input} type="tel" value={data.phone} onChange={(e) => setData('phone', e.target.value)} autoComplete="tel" /></Field>
                            <Field label="Email (optional)" error={err('email')}><input className={ui.input} type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} autoComplete="email" /></Field>
                        </>)}

                        {step === 1 && (<>
                            <Field label="What do you need?" error={err('move_type')}>
                                <select className={ui.input} value={data.move_type} onChange={(e) => setData('move_type', e.target.value)}>{MOVE_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
                            </Field>
                            <label className="flex min-h-12 items-center gap-3 rounded-lg border-2 border-[#E0121F] px-4 py-3 font-semibold text-foreground">
                                <input type="checkbox" className="size-5 accent-[#E0121F]" checked={data.is_urgent} onChange={(e) => setData('is_urgent', e.target.checked)} />
                                This is a same-day or express request
                            </label>
                            <Field label="Preferred date" error={err('move_date')}><input className={ui.input} type="date" min={today} value={data.move_date} onChange={(e) => setData('move_date', e.target.value)} /></Field>
                            <Field label="Home size (optional)" error={err('home_size')}><input className={ui.input} placeholder="2 bedroom apartment, 3rd floor" value={data.home_size} onChange={(e) => setData('home_size', e.target.value)} /></Field>
                            <fieldset>
                                <legend className="mb-2 font-semibold text-foreground">Anything special? (optional)</legend>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {EXTRAS.map((x) => (
                                        <label key={x} className="flex min-h-11 items-center gap-3 rounded-lg border border-border px-3 py-2 text-foreground">
                                            <input type="checkbox" className="size-5 accent-[#3D47D1]" checked={data.special_items.includes(x)} onChange={() => toggleItem(x)} />{x}
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                        </>)}

                        {step === 2 && (<>
                            {addr('from', needsTo ? 'Moving from' : 'Job address')}
                            {needsTo && addr('to', 'Moving to')}
                        </>)}

                        {step === 3 && (<>
                            <Field label="Notes (optional)" error={err('notes')}><textarea className={`${ui.input} py-2`} rows={4} placeholder="Stairs, parking, items to be careful with…" value={data.notes} onChange={(e) => setData('notes', e.target.value)} /></Field>
                            <Field label="Photos of items or rooms (optional, up to 5)" error={err('photos') ?? Object.entries(form.errors).find(([k]) => k.startsWith('photos.'))?.[1]}>
                                <input className={ui.input} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setData('photos', Array.from(e.target.files ?? []).slice(0, 5))} />
                            </Field>
                            {data.photos.length > 0 && <p className={`text-sm ${ui.muted}`}>{data.photos.length} photo(s) selected</p>}
                            <input className="absolute -left-[9999px]" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={data.website} onChange={(e) => setData('website', e.target.value)} />
                            <div className="rounded-lg bg-background p-4 text-sm text-foreground">
                                <p className="font-semibold">Your request</p>
                                <p>{data.name} · {data.phone}</p>
                                <p>{data.move_type}{data.is_urgent ? ' · same day' : ''}{data.move_date ? ` · ${data.move_date}` : ''}</p>
                                <p>{data.from_street}, {data.from_city}{needsTo && data.to_street ? ` → ${data.to_street}, ${data.to_city}` : ''}</p>
                            </div>
                            {form.hasErrors && <p role="alert" className={`font-semibold ${ui.redText}`}>Please fix the highlighted fields and try again.</p>}
                        </>)}

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className={btn('outline')}>Back</button>}
                            {step < STEPS.length - 1
                                ? <button type="submit" className={`${btn('indigo')} px-8`}>Next</button>
                                : <button type="submit" disabled={form.processing} className={`${btn('red')} px-8 disabled:opacity-60`}>{form.processing ? 'Saving…' : 'Save my request'}</button>}
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}
