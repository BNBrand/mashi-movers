import { Link, router } from '@inertiajs/react';
import { ChevronDown, ChevronUp, MessageSquare, Phone, Trash2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import BrandIcon from '@/components/site/brand-icon';
import { STATUS_TONE, cap, waTo } from '@/lib/admin';
import { btn, ui } from '@/lib/ui';

export function Field({ label, error, hint, children, className = '' }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
    return (
        <label className={`grid gap-1.5 font-semibold text-foreground ${className}`}>
            {label}
            {children}
            {hint && <span className={`text-sm font-normal ${ui.muted}`}>{hint}</span>}
            {error && <span role="alert" className={`text-sm font-normal ${ui.redText}`}>{error}</span>}
        </label>
    );
}

export function Card({ title, desc, children, className = '' }: { title?: string; desc?: string; children: ReactNode; className?: string }) {
    return (
        <section className={`${ui.card} p-5 sm:p-6 ${className}`}>
            {title && <h2 className={ui.h3}>{title}</h2>}
            {desc && <p className={`mt-1 mb-4 ${ui.muted}`}>{desc}</p>}
            {!desc && title && <div className="mb-3" />}
            {children}
        </section>
    );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <label className="flex min-h-11 items-center gap-3 font-semibold text-foreground">
            <input type="checkbox" className="size-5 accent-[#3D47D1]" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}
        </label>
    );
}

/** A file picker that shows the photo that is saved now. */
export function FileInput({ label, error, current, onChange, multiple = false, hint }: { label: string; error?: string; current?: string | null; onChange: (files: File[]) => void; multiple?: boolean; hint?: string }) {
    return (
        <Field label={label} error={error} hint={hint}>
            {current && <img src={current} alt="" className="max-h-32 w-auto self-start rounded-lg border border-border bg-white object-contain p-1" />}
            <input className={ui.input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} onChange={(e) => onChange(Array.from(e.target.files ?? []))} />
        </Field>
    );
}

export function MoveButtons({ url }: { url: string }) {
    const go = (direction: 'up' | 'down') => router.post(url, { direction }, { preserveScroll: true });
    const b = 'grid size-10 place-items-center rounded-lg border border-border text-foreground hover:bg-accent';
    return (
        <span className="inline-flex gap-1">
            <button type="button" onClick={() => go('up')} aria-label="Move up" className={b}><ChevronUp className="size-5" /></button>
            <button type="button" onClick={() => go('down')} aria-label="Move down" className={b}><ChevronDown className="size-5" /></button>
        </span>
    );
}

export function DeleteButton({ url, what }: { url: string; what: string }) {
    const [busy, setBusy] = useState(false);
    return (
        <button type="button" disabled={busy} aria-label={`Delete ${what}`}
            onClick={() => { if (window.confirm(`Delete ${what}? This cannot be undone.`)) { setBusy(true); router.delete(url, { preserveScroll: true, onFinish: () => setBusy(false) }); } }}
            className="grid size-10 place-items-center rounded-lg border border-[#E0121F] text-[#C4121C] hover:bg-[#E0121F]/10 disabled:opacity-50 dark:text-[#FF8A90]"><Trash2 className="size-5" /></button>
    );
}

export const Badge = ({ children, tone = 'indigo' }: { children: ReactNode; tone?: 'indigo' | 'green' | 'red' | 'gray' | 'amber' }) => {
    const c = { indigo: 'bg-[#3D47D1]', green: 'bg-[#128C4A]', red: 'bg-[#E0121F]', gray: 'bg-[#4B5563]', amber: 'bg-[#B45309]' }[tone];
    return <span className={`rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap text-white ${c}`}>{children}</span>;
};

export const StatusBadge = ({ status }: { status: string }) => <Badge tone={STATUS_TONE[status] ?? 'gray'}>{cap(status)}</Badge>;

export function Tabs({ tabs, active, onPick }: { tabs: { key: string; label: string; count?: number }[]; active: string; onPick: (key: string) => void }) {
    return (
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter">
            {tabs.map((t) => (
                <button key={t.key} type="button" aria-pressed={t.key === active} onClick={() => onPick(t.key)}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold ${t.key === active ? 'bg-[#3D47D1] text-white' : 'border border-border bg-card text-foreground hover:border-[#3D47D1]'}`}>
                    {t.label}{t.count !== undefined && <span className="opacity-80">{t.count}</span>}
                </button>
            ))}
        </div>
    );
}

type PageInfo = { current_page: number; last_page: number; total: number; prev_page_url: string | null; next_page_url: string | null };
export function Pager({ page, noun = 'items' }: { page: PageInfo; noun?: string }) {
    if (page.last_page <= 1) return null;
    return (
        <div className="mt-5 flex items-center justify-between gap-3">
            {page.prev_page_url ? <Link href={page.prev_page_url} className={btn('outline')}>Previous</Link> : <span />}
            <span className={ui.muted}>Page {page.current_page} of {page.last_page} · {page.total} {noun}</span>
            {page.next_page_url ? <Link href={page.next_page_url} className={btn('outline')}>Next</Link> : <span />}
        </div>
    );
}

/** WhatsApp, text, call and email buttons with the message already typed in. */
export function MessageButtons({ phone, email, text, subject }: { phone: string; email?: string | null; text: string; subject?: string }) {
    const c = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-foreground hover:border-[#3D47D1]';
    return (
        <div className="flex flex-wrap gap-2">
            <a className={c} href={waTo(phone, text)} target="_blank" rel="noopener"><BrandIcon name="whatsapp" className="size-6 rounded-full" />WhatsApp</a>
            <a className={c} href={`sms:+1${phone}?&body=${encodeURIComponent(text)}`}><MessageSquare className="size-5 text-[#3D47D1] dark:text-[#9AA2F7]" />Text</a>
            <a className={c} href={`tel:+1${phone}`}><Phone className="size-5 text-[#E0121F]" />Call</a>
            {email && <a className={c} href={`mailto:${email}?subject=${encodeURIComponent(subject ?? '')}&body=${encodeURIComponent(text)}`}><BrandIcon name="email" className="size-6 rounded-full" />Email</a>}
        </div>
    );
}

export const Row = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="grid gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-4"><dt className={`font-semibold ${ui.muted}`}>{label}</dt><dd className="text-foreground">{children}</dd></div>
);
