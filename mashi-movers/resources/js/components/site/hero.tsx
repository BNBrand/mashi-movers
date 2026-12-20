import { CalendarCheck, Clock, ShieldCheck, Tag } from 'lucide-react';
import BrandIcon from '@/components/site/brand-icon';
import { photo } from '@/lib/site';
import { useSite } from '@/lib/use-site';
import { btn, ui } from '@/lib/ui';

export default function Hero() {
    const { site, wa } = useSite();
    const stats = [
        { Icon: CalendarCheck, t: `Since ${site.since}`, d: 'Moving Maryland' },
        { Icon: ShieldCheck, t: 'BBB A+ rated', d: 'Accredited file' },
        { Icon: Tag, t: 'Flat-rate pricing', d: 'Free written quote' },
        { Icon: Clock, t: 'Call or text', d: 'Any time, Mon to Sat' },
    ];

    return (
        <>
            <section className="relative isolate overflow-hidden bg-[#3D47D1] text-white dark:bg-[#232A86]">
                <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background:repeating-linear-gradient(115deg,#fff_0_2px,transparent_2px_56px)]" />
                <div aria-hidden className="absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-[#F21926]/30 blur-3xl" />
                <div className={`${ui.wrap} grid items-center gap-12 pt-12 pb-32 lg:grid-cols-[1.1fr_.9fr] lg:pt-20 lg:pb-36`}>
                    <div>
                        <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/15 py-1.5 pr-4 pl-2 text-sm font-semibold text-white">
                            <BrandIcon name="bbb" className="size-6 rounded" />BBB A+ rated · Moving Baltimore since {site.since}
                        </p>
                        <h1 className={`${ui.display} text-[clamp(3.6rem,11vw,7.5rem)] leading-[.9] text-white`}>
                            <span className="block">{site.slogan_1}</span>
                            <span className="mt-5 block w-fit max-w-full bg-[#F21926] px-3 pt-1.5 pb-0.5 sm:mt-6">{site.slogan_2}</span>
                        </h1>
                        <p className="mt-7 mb-8 max-w-[36ch] text-xl text-white/95">{site.hero_text}</p>
                        <div className="flex flex-wrap gap-3">
                            <a href="/quote" className={btn('red')}>Get a free quote</a>
                            <a href={wa()} target="_blank" rel="noopener" className={btn('ghost')}><BrandIcon name="whatsapp" className="size-6 rounded-full" />WhatsApp {site.phone}</a>
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-md pb-10 lg:max-w-none">
                        <img src={photo('crew-and-hot-tub-on-lift')} srcSet={`${photo('crew-and-hot-tub-on-lift-sm')} 560w, ${photo('crew-and-hot-tub-on-lift')} 844w`}
                            sizes="(min-width: 1024px) 480px, (min-width: 640px) 448px, 100vw" fetchPriority="high" decoding="async"
                            alt="Our crew lifting a wrapped hot tub onto a truck" width={844} height={1500}
                            className="aspect-[4/5] w-full rounded-3xl border-4 border-white/25 bg-white/10 object-cover shadow-2xl" />
                        <img src={photo('truck-with-ramp-and-load', true)} alt="Our truck with a full load and the ramp down" width={360} height={480}
                            className="absolute bottom-0 -left-3 aspect-[3/4] w-36 rounded-2xl border-4 border-white object-cover shadow-xl sm:-left-8 sm:w-44" />
                        <div className="absolute top-5 -right-2 rounded-2xl bg-white px-4 py-2.5 text-[#111827] shadow-xl sm:-right-4">
                            <p className="text-xs font-bold tracking-wide text-[#C4121C] uppercase">Same-day moves</p>
                            <p className="font-semibold">Call or text now</p>
                        </div>
                    </div>
                </div>
                <div className="h-3 bg-[#F21926]" />
            </section>

            <div className="relative z-10 mx-auto -mt-14 max-w-5xl px-5">
                <ul className={`${ui.card} grid grid-cols-2 divide-x divide-y divide-border overflow-hidden shadow-lg lg:grid-cols-4 lg:divide-y-0`}>
                    {stats.map(({ Icon, t, d }) => (
                        <li key={t} className="flex items-center gap-3 p-4 sm:p-5">
                            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#3D47D1] text-white"><Icon className="size-5" /></span>
                            <span><span className="block font-bold text-foreground">{t}</span><span className={`block text-sm ${ui.muted}`}>{d}</span></span>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}
