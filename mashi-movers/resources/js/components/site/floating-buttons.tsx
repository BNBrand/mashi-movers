import { MessageCircle, Phone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import BrandIcon from '@/components/site/brand-icon';
import { useSite } from '@/lib/use-site';

/**
 * One small contact button. Hidden near the top of the page, it fades in after the visitor
 * scrolls down, fades out again while they are scrolling, and opens a short menu when tapped.
 */
export default function FloatingButtons() {
    const { wa, mail, tel } = useSite();
    const [past, setPast] = useState(false);
    const [moving, setMoving] = useState(false);
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        const onScroll = () => {
            setPast(window.scrollY > 360);
            setMoving(true);
            setOpen(false);
            clearTimeout(timer);
            timer = setTimeout(() => setMoving(false), 700);
        };
        const onDown = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        setPast(window.scrollY > 360);
        window.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('pointerdown', onDown);
        window.addEventListener('keydown', onKey);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('scroll', onScroll);
            document.removeEventListener('pointerdown', onDown);
            window.removeEventListener('keydown', onKey);
        };
    }, []);

    const shown = past && !moving;
    const item = 'flex items-center gap-2 rounded-full bg-card py-1 pr-1 pl-3.5 text-sm font-semibold text-foreground shadow-lg ring-1 ring-border';

    return (
        <div ref={box} aria-hidden={!shown}
            className={`fixed right-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-2 transition duration-300 motion-reduce:transition-none ${shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}>
            {open && (
                <div id="contact-menu" className="flex flex-col items-end gap-2">
                    <a href={wa()} target="_blank" rel="noopener" className={item}>WhatsApp<BrandIcon name="whatsapp" className="size-9 rounded-full" /></a>
                    <a href={mail()} className={item}>Email us<BrandIcon name="email" className="size-9 rounded-full" /></a>
                    <a href={tel} className={item}>Call us<span className="grid size-9 place-items-center rounded-full bg-[#E0121F] text-white"><Phone className="size-4" /></span></a>
                </div>
            )}
            <button type="button" tabIndex={shown ? 0 : -1} aria-expanded={open} aria-controls="contact-menu" aria-label={open ? 'Close contact menu' : 'Contact us'} onClick={() => setOpen(!open)}
                className="grid size-12 place-items-center rounded-full bg-[#E0121F] text-white shadow-lg transition hover:bg-[#C70F1B]">
                {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
            </button>
        </div>
    );
}
