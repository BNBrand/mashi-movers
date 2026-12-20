// Shared look of the site. Every colored surface sets its own text color,
// so nothing depends on inheritance (white-on-light and black-on-dark bugs).
const DISPLAY = "font-['Barlow_Condensed',Impact,sans-serif]";

export const ui = {
    display: `${DISPLAY} font-extrabold uppercase tracking-tight`,
    h2: `${DISPLAY} text-4xl font-extrabold uppercase leading-none tracking-tight text-foreground sm:text-5xl`,
    h3: `${DISPLAY} text-2xl font-bold leading-tight`,
    eyebrow: 'mb-2 text-sm font-bold uppercase tracking-[.18em] text-[#C4121C] dark:text-[#FF8A90]',
    redText: 'text-[#C4121C] dark:text-[#FF8A90]',
    link: 'font-semibold text-[#3D47D1] underline underline-offset-4 dark:text-[#9AA2F7]',
    card: 'rounded-2xl border border-border bg-card text-card-foreground shadow-sm',
    muted: 'text-muted-foreground',
    input: 'min-h-12 w-full rounded-lg border border-input bg-background px-3 text-base font-normal text-foreground',
    wrap: 'mx-auto max-w-6xl px-5',
    section: 'scroll-mt-16 py-16 sm:py-20',
};

const base = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#F21926]';
const variants = {
    red: 'bg-[#E0121F] text-white hover:bg-[#C70F1B]',
    indigo: 'bg-[#3D47D1] text-white hover:bg-[#2F38B3]',
    outline: 'border-2 border-[#3D47D1] text-[#3D47D1] hover:bg-[#3D47D1]/10 dark:border-[#9AA2F7] dark:text-[#9AA2F7] dark:hover:bg-[#9AA2F7]/10',
    white: 'bg-white text-[#2B33A8] hover:bg-white/90',
    ghost: 'border-2 border-white text-white hover:bg-white/10',
};
export const btn = (v: keyof typeof variants) => `${base} ${variants[v]}`;
