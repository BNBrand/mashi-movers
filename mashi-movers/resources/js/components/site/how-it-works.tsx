import { ui } from '@/lib/ui';

const STEPS = [
    { t: 'Tell us the job', d: 'Fill in the quote form. Your request is saved so it is never lost.' },
    { t: 'Get it in writing', d: 'We price it by hand and send an itemized quote: truck, crew, stairs, fuel.' },
    { t: 'Confirm and move', d: 'If the load changes, the change is written down and agreed before work starts.' },
];

export default function HowItWorks() {
    return (
        <section className="bg-[#3D47D1] py-16 text-white dark:bg-[#232A86]">
            <div className={ui.wrap}>
                <h2 className={`${ui.display} mb-10 text-4xl text-white sm:text-5xl`}>How a quote works</h2>
                <ol className="grid gap-8 md:grid-cols-3">
                    {STEPS.map((s, i) => (
                        <li key={s.t} className="flex gap-4">
                            <span className={`${ui.display} grid size-14 shrink-0 place-items-center rounded-2xl bg-[#F21926] text-3xl text-white`}>{i + 1}</span>
                            <div><h3 className={`${ui.h3} text-white`}>{s.t}</h3><p className="mt-1 text-white/90">{s.d}</p></div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
