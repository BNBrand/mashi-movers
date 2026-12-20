import { Bath, Check, Hammer, Package, Route, Trash2, Truck, Tv, Zap, type LucideIcon } from 'lucide-react';
import { thumb } from '@/lib/site';
import type { ServiceItem } from '@/lib/types';
import { btn, ui } from '@/lib/ui';

const ICONS: Record<string, LucideIcon> = { truck: Truck, route: Route, zap: Zap, package: Package, hammer: Hammer, bath: Bath, tv: Tv, trash: Trash2 };

export default function Services({ items }: { items: ServiceItem[] }) {
    return (
        <section id="services" className={`${ui.section} bg-card text-card-foreground`}>
            <div className={ui.wrap}>
                <p className={ui.eyebrow}>Services</p>
                <h2 className={ui.h2}>What we move, build and haul away</h2>
                <p className={`mt-3 mb-10 max-w-2xl text-lg ${ui.muted}`}>Every job is priced as a flat rate and written down before we start.</p>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((s) => {
                        const Icon = ICONS[s.icon] ?? Truck;
                        const urgent = s.slug === 'express';
                        return (
                            <article key={s.id} className={`flex flex-col overflow-hidden rounded-2xl border bg-background text-foreground shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${urgent ? 'border-2 border-[#E0121F]' : 'border-border'}`}>
                                <div className="relative">
                                    {s.image ? <img src={thumb(s.image)} alt={s.name} loading="lazy" decoding="async" className="aspect-[3/2] w-full bg-[#3D47D1]/10 object-cover" /> : <div className="aspect-[3/2] w-full bg-[#3D47D1]/15" />}
                                    <span className="absolute -bottom-5 left-5 grid size-11 place-items-center rounded-xl bg-[#3D47D1] text-white shadow-md"><Icon className="size-6" /></span>
                                    {urgent && <span className="absolute top-3 right-3 rounded-full bg-[#E0121F] px-3 py-0.5 text-sm font-semibold text-white">Same day</span>}
                                </div>
                                <div className="flex flex-1 flex-col p-5 pt-8">
                                    <h3 className={ui.h3}>{s.name}</h3>
                                    <p className={`mt-1.5 ${ui.muted}`}>{s.short}</p>
                                    <ul className="mt-3 space-y-1.5 text-[.95rem]">
                                        {s.includes.slice(0, 3).map((i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[#C4121C] dark:text-[#FF8A90]" />{i}</li>)}
                                    </ul>
                                    <a href={`/quote?type=${encodeURIComponent(s.move_type)}${urgent ? '&urgent=1' : ''}`} className={`${btn('outline')} mt-5 !min-h-11 w-full`}>Get a quote</a>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
