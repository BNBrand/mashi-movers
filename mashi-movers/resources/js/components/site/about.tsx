import { Clock, FileText, ShieldCheck } from 'lucide-react';
import { thumb } from '@/lib/site';
import { useSite } from '@/lib/use-site';
import { btn, ui } from '@/lib/ui';

const VALUES = [
    { Icon: Clock, t: 'On time', d: 'Customers tell us the crew shows up when promised.' },
    { Icon: FileText, t: 'Clear pricing', d: 'An itemized written quote, and any change is agreed before work starts.' },
    { Icon: ShieldCheck, t: 'Careful handling', d: 'Furniture is wrapped, strapped down and, when needed, taken apart and rebuilt.' },
];

export default function About() {
    const { site } = useSite();
    const bbb = site.links.find((l) => l.icon === 'bbb');
    const paragraphs = site.about_body.split(/\n{2,}/).filter(Boolean);

    return (
        <section id="about" className={`${ui.section} bg-background`}>
            <div className={`${ui.wrap} grid items-center gap-12 lg:grid-cols-2`}>
                <div className="relative pb-10 lg:pr-10">
                    <img src={site.about_photo} alt={`${site.business_name} at work`} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lg" />
                    <figure className="absolute -right-2 bottom-0 w-36 sm:right-0 sm:w-44">
                        <img src={thumb(site.owner_photo)} alt={site.owner_label} loading="lazy" className="aspect-[3/4] w-full rounded-2xl border-4 border-card object-cover shadow-xl" />
                        <figcaption className="mt-1 rounded-lg bg-[#3D47D1] px-2 py-1 text-center text-xs font-semibold text-white">{site.owner_label}</figcaption>
                    </figure>
                </div>
                <div>
                    <p className={ui.eyebrow}>About us</p>
                    <h2 className={ui.h2}>{site.about_heading}</h2>
                    {paragraphs.map((p, i) => <p key={i} className={`mt-5 text-lg ${i > 0 ? ui.muted : ''}`}>{p}</p>)}
                    {bbb && <a href={bbb.url} target="_blank" rel="noopener" className={`${btn('outline')} mt-6`}>See our BBB profile</a>}
                </div>
            </div>
            <div className={`${ui.wrap} mt-14 grid gap-5 md:grid-cols-3`}>
                {VALUES.map(({ Icon, t, d }) => (
                    <div key={t} className={`${ui.card} p-6`}>
                        <span className="mb-3 grid size-12 place-items-center rounded-xl bg-[#3D47D1] text-white"><Icon className="size-6" /></span>
                        <h3 className={ui.h3}>{t}</h3>
                        <p className={`mt-1 ${ui.muted}`}>{d}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
