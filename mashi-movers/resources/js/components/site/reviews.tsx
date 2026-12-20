import { Quote } from 'lucide-react';
import { SocialIcon } from '@/components/site/brand-icon';
import Stars from '@/components/site/stars';
import { useSite } from '@/lib/use-site';
import type { ReviewItem } from '@/lib/types';
import { btn, ui } from '@/lib/ui';

export default function Reviews({ items }: { items: ReviewItem[] }) {
    const { site } = useSite();
    return (
        <section id="reviews" className={`${ui.section} bg-card text-card-foreground`}>
            <div className={ui.wrap}>
                <p className={ui.eyebrow}>Reviews</p>
                <h2 className={ui.h2}>What customers say</h2>
                <div className="mt-10 grid gap-6 md:grid-cols-3">
                    {items.map((r) => (
                        <blockquote key={r.id} className="relative flex flex-col gap-4 rounded-2xl border border-border bg-background p-7 text-foreground shadow-sm">
                            <Quote className="absolute top-5 right-5 size-10 text-[#3D47D1]/20 dark:text-[#9AA2F7]/30" aria-hidden />
                            <Stars rating={r.rating} />
                            <p className="text-lg">{r.body}</p>
                            <footer className="mt-auto flex items-center gap-3">
                                <span className="grid size-11 place-items-center rounded-full bg-[#3D47D1] font-bold text-white">{r.author.charAt(0)}</span>
                                <span><span className="block font-semibold">{r.author}</span>{r.place && <span className={`block text-sm ${ui.muted}`}>{r.place}</span>}</span>
                            </footer>
                        </blockquote>
                    ))}
                </div>
                {site.links.length > 0 && (
                    <div className="mt-10 flex flex-wrap items-center gap-3">
                        <span className="font-semibold">Read more about us:</span>
                        {site.links.map((l) => (
                            <a key={l.url} className={`${btn('outline')} !min-h-11`} href={l.url} target="_blank" rel="noopener"><SocialIcon name={l.icon} className="size-6 rounded" />{l.label}</a>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
