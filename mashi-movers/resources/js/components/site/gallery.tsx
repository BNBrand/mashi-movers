import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { thumb } from '@/lib/site';
import type { GalleryItem } from '@/lib/types';
import { btn, ui } from '@/lib/ui';

const FIRST = 12;

export default function Gallery({ items }: { items: GalleryItem[] }) {
    const cats = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
    const [cat, setCat] = useState('All');
    const [all, setAll] = useState(false);
    const [open, setOpen] = useState<number | null>(null);
    const list = items.filter((i) => cat === 'All' || i.category === cat);
    const shown = all ? list : list.slice(0, FIRST);

    useEffect(() => {
        if (open === null) return;
        const key = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(null);
            if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o + 1) % list.length));
            if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o - 1 + list.length) % list.length));
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [open, list.length]);

    if (items.length === 0) return null;
    const cur = open !== null ? list[open] : null;
    const chip = (active: boolean) => `min-h-11 rounded-full px-5 font-semibold ${active ? 'bg-[#3D47D1] text-white' : 'border border-border bg-card text-foreground hover:border-[#3D47D1]'}`;

    return (
        <section id="gallery" className={`${ui.section} bg-background`}>
            <div className={ui.wrap}>
                <p className={ui.eyebrow}>Our work</p>
                <h2 className={ui.h2}>Recent jobs</h2>
                <div className="mt-6 mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter photos">
                    {cats.map((c) => <button key={c} type="button" className={chip(c === cat)} aria-pressed={c === cat} onClick={() => { setCat(c); setAll(false); }}>{c}</button>)}
                </div>
                <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
                    {shown.map((g, i) => (
                        <button key={g.id} type="button" onClick={() => setOpen(i)} aria-label={`Open photo: ${g.alt}`} className="mb-3 block w-full overflow-hidden rounded-xl">
                            <img src={thumb(g.path)} alt={g.alt} loading="lazy" className="w-full transition hover:scale-105" />
                        </button>
                    ))}
                </div>
                {!all && list.length > FIRST && <div className="mt-6 text-center"><button type="button" onClick={() => setAll(true)} className={btn('outline')}>Show all {list.length} photos</button></div>}
            </div>

            {cur && (
                <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4 text-white" onClick={() => setOpen(null)}>
                    <button type="button" aria-label="Close" className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-white/15 text-white"><X /></button>
                    <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); setOpen((open! - 1 + list.length) % list.length); }} className="absolute left-3 grid size-12 place-items-center rounded-full bg-white/15 text-white"><ChevronLeft /></button>
                    <figure onClick={(e) => e.stopPropagation()} className="max-h-full max-w-4xl">
                        <img src={cur.path} alt={cur.alt} className="max-h-[80vh] w-auto rounded-lg object-contain" />
                        <figcaption className="mt-2 text-center text-white">{cur.alt}</figcaption>
                    </figure>
                    <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); setOpen((open! + 1) % list.length); }} className="absolute right-3 grid size-12 place-items-center rounded-full bg-white/15 text-white"><ChevronRight /></button>
                </div>
            )}
        </section>
    );
}
