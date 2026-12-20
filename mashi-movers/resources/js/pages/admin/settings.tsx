import { useForm } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Card, Field, FileInput } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { btn, ui } from '@/lib/ui';

type Hour = { days: string; time: string };
type LinkRow = { label: string; url: string; icon: string };
type S = {
    business_name: string; site_title: string; meta_description: string; slogan_1: string; slogan_2: string; hero_text: string; logo: string;
    phone: string; wa_number: string; email: string; address_street: string; address_city: string; address_state: string; address_zip: string; lat: number; lng: number;
    hours: Hour[]; links: LinkRow[]; about_heading: string; about_body: string; owner_name: string; owner_label: string; since: number;
    about_photo: string; owner_photo: string; areas_local: string; areas_interstate: string;
};

export default function Settings({ settings: s }: { settings: S }) {
    const [v, setV] = useState(0);
    const f = useForm({
        business_name: s.business_name, site_title: s.site_title, meta_description: s.meta_description, slogan_1: s.slogan_1, slogan_2: s.slogan_2, hero_text: s.hero_text,
        phone: s.phone, wa_number: s.wa_number, email: s.email,
        address_street: s.address_street, address_city: s.address_city, address_state: s.address_state, address_zip: s.address_zip, lat: String(s.lat), lng: String(s.lng),
        hours: s.hours, links: s.links, about_heading: s.about_heading, about_body: s.about_body, owner_name: s.owner_name, owner_label: s.owner_label, since: String(s.since),
        areas_local: s.areas_local, areas_interstate: s.areas_interstate,
        logo: null as File | null, about_photo: null as File | null, owner_photo: null as File | null, reset: [] as string[],
    });
    const err = (k: string) => (f.errors as Record<string, string>)[k];
    const text = (k: keyof typeof f.data, label: string, opts: { hint?: string; type?: string; className?: string } = {}) => (
        <Field label={label} error={err(k)} hint={opts.hint} className={opts.className}>
            <input className={ui.input} type={opts.type ?? 'text'} value={String(f.data[k] ?? '')} onChange={(e) => f.setData(k, e.target.value as never)} />
        </Field>
    );
    const toggleReset = (k: string, on: boolean) => f.setData('reset', on ? [...f.data.reset, k] : f.data.reset.filter((x) => x !== k));
    const resetBox = (k: string) => (
        <label className={`flex items-center gap-2 text-sm ${ui.muted}`}><input type="checkbox" className="size-4 accent-[#3D47D1]" checked={f.data.reset.includes(k)} onChange={(e) => toggleReset(k, e.target.checked)} />Go back to the original picture</label>
    );

    const setHour = (i: number, k: keyof Hour, val: string) => f.setData('hours', f.data.hours.map((h, j) => (j === i ? { ...h, [k]: val } : h)));
    const setLink = (i: number, k: keyof LinkRow, val: string) => f.setData('links', f.data.links.map((l, j) => (j === i ? { ...l, [k]: val } : l)));

    const submit = (e: FormEvent) => {
        e.preventDefault();
        f.post('/admin/settings', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { f.setData((d) => ({ ...d, logo: null, about_photo: null, owner_photo: null, reset: [] })); setV(v + 1); },
        });
    };
    const rm = 'grid size-11 shrink-0 place-items-center rounded-lg border border-border text-foreground hover:bg-accent';

    return (
        <AdminLayout title="Site settings">
            <form onSubmit={submit} className="grid gap-6">
                <Card title="Name, title and logo" desc="The title and description are what Google shows for your site.">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {text('business_name', 'Business name')}
                        {text('site_title', 'Home page title', { hint: 'Shown in the browser tab and on Google.' })}
                        <Field className="sm:col-span-2" label="Short description for Google" error={err('meta_description')} hint="One or two sentences, up to 300 characters.">
                            <textarea className={`${ui.input} py-2`} rows={2} value={f.data.meta_description} onChange={(e) => f.setData('meta_description', e.target.value)} />
                        </Field>
                        <div className="grid gap-2 sm:col-span-2">
                            <FileInput key={`logo${v}`} label="Logo" current={s.logo} error={err('logo')} hint="A PNG with a transparent background works best." onChange={(fs) => f.setData('logo', fs[0] ?? null)} />
                            {resetBox('logo')}
                        </div>
                    </div>
                </Card>

                <Card title="Top of the home page" desc="The big headline and the sentence under it.">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {text('slogan_1', 'Headline, first line')}
                        {text('slogan_2', 'Headline, second line (red band)')}
                        <Field className="sm:col-span-2" label="Sentence under the headline" error={err('hero_text')}>
                            <textarea className={`${ui.input} py-2`} rows={2} value={f.data.hero_text} onChange={(e) => f.setData('hero_text', e.target.value)} />
                        </Field>
                    </div>
                </Card>

                <Card title="Contact details" desc="Used on the site, in the footer, and for the WhatsApp, call, text and email buttons.">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {text('phone', 'Phone number shown', { hint: 'For example 443-522-8937' })}
                        {text('wa_number', 'WhatsApp and call number', { hint: 'Digits with country code: 14435228937' })}
                        {text('email', 'Email', { type: 'email' })}
                    </div>
                </Card>

                <Card title="Address and map" desc="To get the map pin right, open Google Maps, right-click your building and click the numbers at the top.">
                    <div className="grid gap-4 sm:grid-cols-6">
                        {text('address_street', 'Street address', { className: 'sm:col-span-6' })}
                        {text('address_city', 'City', { className: 'sm:col-span-3' })}
                        {text('address_state', 'State', { className: 'sm:col-span-1' })}
                        {text('address_zip', 'ZIP code', { className: 'sm:col-span-2' })}
                        {text('lat', 'Map latitude', { className: 'sm:col-span-3' })}
                        {text('lng', 'Map longitude', { className: 'sm:col-span-3' })}
                    </div>
                </Card>

                <Card title="Opening hours">
                    <div className="grid gap-3">
                        {f.data.hours.map((h, i) => (
                            <div key={i} className="flex flex-wrap items-end gap-3">
                                <Field className="min-w-40 flex-1" label="Days" error={err(`hours.${i}.days`)}><input className={ui.input} value={h.days} onChange={(e) => setHour(i, 'days', e.target.value)} /></Field>
                                <Field className="min-w-40 flex-1" label="Hours" error={err(`hours.${i}.time`)}><input className={ui.input} value={h.time} onChange={(e) => setHour(i, 'time', e.target.value)} /></Field>
                                <button type="button" aria-label="Remove this row" className={rm} onClick={() => f.setData('hours', f.data.hours.filter((_, j) => j !== i))}><X className="size-5" /></button>
                            </div>
                        ))}
                        <div><button type="button" className={`${btn('outline')} !min-h-11`} onClick={() => f.setData('hours', [...f.data.hours, { days: '', time: '' }])}><Plus className="size-5" />Add a row</button></div>
                    </div>
                </Card>

                <Card title="Links" desc="Facebook, Yelp, BBB or any page. They show in the footer and under the reviews.">
                    <div className="grid gap-3">
                        {f.data.links.map((l, i) => (
                            <div key={i} className="flex flex-wrap items-end gap-3">
                                <Field className="min-w-32 flex-1" label="Name" error={err(`links.${i}.label`)}><input className={ui.input} value={l.label} onChange={(e) => setLink(i, 'label', e.target.value)} /></Field>
                                <Field className="min-w-56 flex-[2]" label="Web address" error={err(`links.${i}.url`)}><input className={ui.input} type="url" placeholder="https://" value={l.url} onChange={(e) => setLink(i, 'url', e.target.value)} /></Field>
                                <Field className="min-w-32" label="Icon" error={err(`links.${i}.icon`)}>
                                    <select className={ui.input} value={l.icon} onChange={(e) => setLink(i, 'icon', e.target.value)}>
                                        <option value="facebook">Facebook</option><option value="yelp">Yelp</option><option value="bbb">BBB</option><option value="link">Other link</option>
                                    </select>
                                </Field>
                                <button type="button" aria-label="Remove this link" className={rm} onClick={() => f.setData('links', f.data.links.filter((_, j) => j !== i))}><X className="size-5" /></button>
                            </div>
                        ))}
                        <div><button type="button" className={`${btn('outline')} !min-h-11`} onClick={() => f.setData('links', [...f.data.links, { label: '', url: '', icon: 'link' }])}><Plus className="size-5" />Add a link</button></div>
                    </div>
                </Card>

                <Card title="About section">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {text('about_heading', 'Heading', { className: 'sm:col-span-2' })}
                        <Field className="sm:col-span-2" label="About text" error={err('about_body')} hint="Leave a blank line between paragraphs.">
                            <textarea className={`${ui.input} py-2`} rows={7} value={f.data.about_body} onChange={(e) => f.setData('about_body', e.target.value)} />
                        </Field>
                        {text('owner_name', 'Owner name')}
                        {text('owner_label', 'Caption under the owner photo')}
                        {text('since', 'In business since (year)', { type: 'number' })}
                        <div />
                        <div className="grid gap-2"><FileInput key={`ap${v}`} label="Main About photo" current={s.about_photo} error={err('about_photo')} onChange={(fs) => f.setData('about_photo', fs[0] ?? null)} />{resetBox('about_photo')}</div>
                        <div className="grid gap-2"><FileInput key={`op${v}`} label="Owner photo" current={s.owner_photo} error={err('owner_photo')} onChange={(fs) => f.setData('owner_photo', fs[0] ?? null)} />{resetBox('owner_photo')}</div>
                    </div>
                </Card>

                <Card title="Where we work" desc="One place per line.">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Local areas" error={err('areas_local')}><textarea className={`${ui.input} py-2`} rows={6} value={f.data.areas_local} onChange={(e) => f.setData('areas_local', e.target.value)} /></Field>
                        <Field label="Long-distance destinations" error={err('areas_interstate')}><textarea className={`${ui.input} py-2`} rows={6} value={f.data.areas_interstate} onChange={(e) => f.setData('areas_interstate', e.target.value)} /></Field>
                    </div>
                </Card>

                <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-border bg-card px-4 py-3 sm:-mx-6 sm:px-6">
                    <button type="submit" disabled={f.processing} className={`${btn('indigo')} disabled:opacity-60`}>{f.processing ? 'Saving…' : 'Save all changes'}</button>
                    <a href="/" target="_blank" rel="noopener" className={`${ui.link} text-sm`}>View the website</a>
                    {f.hasErrors && <p role="alert" className={`font-semibold ${ui.redText}`}>Some fields need attention. Scroll up to see them.</p>}
                </div>
            </form>
        </AdminLayout>
    );
}
