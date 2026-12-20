import { type ReactNode } from 'react';

type Props = { children: ReactNode; title?: string; description?: string };

/** Branded wrapper for every sign-in page (replaces the starter kit's Laravel logo). */
export default function AuthLayout({ children, title, description }: Props) {
    return (
        <div className="grid min-h-svh place-items-center bg-background p-6 text-foreground">
            <div className="w-full max-w-md">
                <a href="/" aria-label="Back to the website" className="mb-6 flex justify-center">
                    <img src="/images/logo.png" alt="MASHI Movers" className="h-20 w-auto rounded-lg dark:bg-white dark:p-2" />
                </a>
                <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
                    {title && <h1 className="font-['Barlow_Condensed',Impact,sans-serif] text-4xl font-extrabold uppercase tracking-tight text-foreground">{title}</h1>}
                    {description && <p className="mt-1 mb-6 text-muted-foreground">{description}</p>}
                    {children}
                </div>
            </div>
        </div>
    );
}
