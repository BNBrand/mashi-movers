import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/lib/types';
import { ui } from '@/lib/ui';

export default function Faq({ items }: { items: FaqItem[] }) {
    if (items.length === 0) return null;
    return (
        <section id="faq" className={`${ui.section} bg-card text-card-foreground`}>
            <div className="mx-auto max-w-3xl px-5">
                <p className={ui.eyebrow}>FAQ</p>
                <h2 className={`${ui.h2} mb-8`}>Questions we hear a lot</h2>
                {items.map((f) => (
                    <details key={f.id} className="group mb-3 rounded-xl border border-border bg-background text-foreground">
                        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-semibold">
                            {f.question}<ChevronDown className="size-5 shrink-0 transition group-open:rotate-180" />
                        </summary>
                        <p className={`px-5 pb-5 ${ui.muted}`}>{f.answer}</p>
                    </details>
                ))}
            </div>
        </section>
    );
}
