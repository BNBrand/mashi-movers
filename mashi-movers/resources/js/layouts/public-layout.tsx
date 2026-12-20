import { Clock, MapPin, Menu, Phone, X } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import BrandIcon, { SocialIcon } from '@/components/site/brand-icon';
import FloatingButtons from '@/components/site/floating-buttons';
import ThemeToggle from '@/components/site/theme-toggle';
import { MORE_LINKS, NAV } from '@/lib/site';
import { useSite } from '@/lib/use-site';
import { btn, ui } from '@/lib/ui';

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { site, wa, mail, tel } = useSite();
    const [open, setOpen] = useState(false);

    return (
        <div className="min-h-screen scroll-smooth bg-background text-foreground">
            <header className="sticky top-0 z-30 border-b border-border bg-card pt-[env(safe-area-inset-top)] text-foreground">
                <div className={`${ui.wrap} flex min-h-16 items-center gap-4`}>
                    <a href="/" aria-label={`${site.business_name} home`} className="shrink-0">
                        <img src={site.logo} alt={site.business_name} className="h-11 w-auto rounded dark:bg-white dark:p-1" />
                    </a>
                    <nav aria-label="Main" className="ml-auto hidden items-center gap-6 lg:flex">
                        {NAV.map((n) => <a key={n.href} href={n.href} className="font-semibold text-foreground hover:text-[#3D47D1] dark:hover:text-[#9AA2F7]">{n.label}</a>)}
                        <a href="/quote" className={`${btn('red')} !min-h-11`}>Free quote</a>
                    </nav>
                    <div className="ml-auto flex items-center gap-2 lg:ml-0">
                        <ThemeToggle />
                        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu"
                            className="grid size-11 place-items-center rounded-full border border-border text-foreground lg:hidden">
                            {open ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>
                </div>
                {open && (
                    <nav aria-label="Mobile" className="border-t border-border bg-card px-5 pb-5 lg:hidden">
                        {NAV.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-lg font-semibold text-foreground">{n.label}</a>)}
                        <a href="/quote" onClick={() => setOpen(false)} className={`${btn('red')} mt-4 w-full`}>Get a free quote</a>
                    </nav>
                )}
            </header>

            <main>{children}</main>

            <footer className="bg-[#0F1524] pt-14 pb-16 text-[#F3F4F6]">
                <div className={`${ui.wrap} grid gap-10 sm:grid-cols-2 lg:grid-cols-4`}>
                    <div>
                        <img src={site.logo} alt={site.business_name} className="h-14 w-auto rounded-lg bg-white p-1.5" />
                        <p className="mt-4 flex gap-2 text-[#D5D9E2]"><MapPin className="mt-1 size-4 shrink-0" />{site.address}</p>
                        <p className="mt-2 text-sm text-[#AEB5C5]">Moving since {site.since}. Owner: {site.owner_name}.</p>
                        {site.links.length > 0 && (
                            <div className="mt-5 flex flex-wrap gap-3">
                                {site.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener" aria-label={`${site.business_name} on ${l.label}`} title={l.label}><SocialIcon name={l.icon} className="size-10 rounded-full" /></a>)}
                            </div>
                        )}
                    </div>
                    <div>
                        <h3 className={`${ui.h3} text-white`}>Explore</h3>
                        <ul className="mt-3 space-y-2 text-[#D5D9E2]">
                            {[...NAV, ...MORE_LINKS].map((n) => <li key={n.href}><a className="hover:text-white hover:underline" href={n.href}>{n.label}</a></li>)}
                        </ul>
                    </div>
                    <div>
                        <h3 className={`${ui.h3} text-white`}>Contact</h3>
                        <ul className="mt-3 space-y-3 text-[#D5D9E2]">
                            <li><a className="flex items-center gap-2 hover:text-white hover:underline" href={wa()} target="_blank" rel="noopener"><BrandIcon name="whatsapp" className="size-6 rounded-full" />WhatsApp {site.phone}</a></li>
                            <li><a className="flex items-center gap-2 hover:text-white hover:underline" href={tel}><Phone className="size-6 rounded-full bg-[#E0121F] p-1.5 text-white" />Call {site.phone}</a></li>
                            <li><a className="flex items-center gap-2 hover:text-white hover:underline" href={mail()}><BrandIcon name="email" className="size-6 rounded-full" />{site.email}</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className={`${ui.h3} text-white`}>Hours</h3>
                        {site.hours.map((h, i) => <p key={i} className="mt-3 flex gap-2 text-[#D5D9E2]"><Clock className="mt-1 size-4 shrink-0" /><span>{h.days}: {h.time}</span></p>)}
                        <p className="mt-2 text-sm text-[#AEB5C5]">Please confirm when booking.</p>
                    </div>
                </div>
                <p className={`${ui.wrap} mt-12 text-sm text-[#AEB5C5]`}>© {new Date().getFullYear()} {site.business_name} LLC. {site.slogan_1} {site.slogan_2}</p>
            </footer>
            <FloatingButtons />
        </div>
    );
}
