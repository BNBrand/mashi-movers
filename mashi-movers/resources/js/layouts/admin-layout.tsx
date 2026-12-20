import { Head, router, usePage } from '@inertiajs/react';
import { BarChart3, CalendarDays, ClipboardCheck, ClipboardList, FileText, HelpCircle, Home, Images, Inbox, LogOut, Menu, Receipt, Settings, Star, Sun, Tag, Truck, UserCog, UserRound, Users, Wrench, X, type LucideIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import ThemeToggle from '@/components/site/theme-toggle';
import { ADMIN_NAV, ROLE_LABELS, useAdmin } from '@/lib/admin';
import { ui } from '@/lib/ui';

const ICONS: Record<string, LucideIcon> = {
    Overview: Home, 'My jobs': ClipboardCheck, Leads: Inbox, Quotes: FileText, Jobs: ClipboardList, Today: Sun, Calendar: CalendarDays, 'Crew and trucks': Truck,
    Customers: Users, Invoices: Receipt, 'Site settings': Settings, Services: Wrench, Gallery: Images, Reviews: Star, FAQ: HelpCircle,
    Reports: BarChart3, 'Pricing and messages': Tag, Users: UserCog, 'My account': UserRound,
};

export default function AdminLayout({ title, children }: { title: string; children: ReactNode }) {
    const { admin, auth, site } = useAdmin();
    const { url } = usePage();
    const [open, setOpen] = useState(false);
    const items = ADMIN_NAV.filter((n) => !n.perm || admin.can.includes(n.perm));
    const isActive = (href?: string) => !!href && (href === '/admin' ? url === '/admin' : url.startsWith(href));

    const sidebar = (
        <div className="flex h-full flex-col bg-[#0F1524] text-[#D5D9E2]">
            <div className="flex h-16 items-center justify-between px-4">
                <a href="/admin" aria-label="Dashboard home"><img src={site.logo} alt={site.business_name} className="h-10 w-auto rounded bg-white p-1" /></a>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-10 place-items-center rounded-full text-white lg:hidden"><X className="size-5" /></button>
            </div>
            <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
                {items.map((n, i) => {
                    const Icon = ICONS[n.label] ?? Home;
                    const heading = n.group && n.group !== items[i - 1]?.group ? <p className="px-3 pt-4 pb-1 text-xs font-bold tracking-widest text-[#8B93A7] uppercase">{n.group}</p> : null;
                    const cls = 'flex min-h-11 items-center gap-3 rounded-lg px-3 font-semibold';
                    return (
                        <div key={n.label}>{heading}<a href={n.href} onClick={() => setOpen(false)} aria-current={isActive(n.href) ? 'page' : undefined}
                            className={`${cls} ${isActive(n.href) ? 'bg-[#3D47D1] text-white' : 'text-[#D5D9E2] hover:bg-white/10 hover:text-white'}`}>
                            <Icon className="size-5" />{n.label}
                            {n.badge === 'leads' && admin.newLeads > 0 && <span className="ml-auto rounded-full bg-[#E0121F] px-2 py-0.5 text-xs font-bold text-white">{admin.newLeads}</span>}
                        </a></div>
                    );
                })}
            </nav>
            <div className="border-t border-white/10 p-4">
                <p className="truncate font-semibold text-white">{auth.user.name}</p>
                <p className="text-sm text-[#AEB5C5]">{ROLE_LABELS[admin.role ?? ''] ?? 'Team member'}</p>
                <button type="button" onClick={() => router.post('/logout')} className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-lg border border-white/20 px-3 font-semibold text-white hover:bg-white/10"><LogOut className="size-4" />Sign out</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Head title={title} />
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
            {open && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
                    <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">{sidebar}</aside>
                </div>
            )}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 flex min-h-16 items-center gap-3 border-b border-border bg-card px-4 pt-[env(safe-area-inset-top)] text-foreground sm:px-6">
                    <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-11 place-items-center rounded-full border border-border lg:hidden"><Menu className="size-5" /></button>
                    <h1 className={`${ui.display} text-2xl sm:text-3xl`}>{title}</h1>
                    <div className="ml-auto flex items-center gap-3">
                        <a href="/" className={`${ui.link} hidden text-sm sm:inline`}>View website</a>
                        <ThemeToggle />
                    </div>
                </header>
                <main className="mx-auto max-w-6xl p-4 sm:p-6">
                    {admin.warning && <p role="alert" className="mb-4 rounded-xl border border-[#B45309] bg-[#B45309]/10 px-4 py-3 font-semibold text-foreground">{admin.warning}</p>}
                    {admin.flash && <p role="status" className="mb-4 rounded-xl border border-[#128C4A] bg-[#128C4A]/10 px-4 py-3 font-semibold text-foreground">{admin.flash}</p>}
                    {children}
                </main>
            </div>
        </div>
    );
}
