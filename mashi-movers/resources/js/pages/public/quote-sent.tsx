import { CheckCircle, Mail, MessageSquare, Phone } from 'lucide-react';
import BrandIcon from '@/components/site/brand-icon';
import Seo from '@/components/site/seo';
import PublicLayout from '@/layouts/public-layout';
import { useSite } from '@/lib/use-site';
import { btn, ui } from '@/lib/ui';

type Props = { reference: string; name: string; message: string; subject: string };

export default function QuoteSent({ reference, name, message, subject }: Props) {
    const { site, wa, mail, tel, sms } = useSite();
    return (
        <PublicLayout>
            <Seo title="Request saved" description="Your quote request has been saved. Send it to MASHI Movers on WhatsApp or by email." />
            <section className="mx-auto max-w-2xl px-5 py-14">
                <CheckCircle className="size-14 text-[#3D47D1] dark:text-[#9AA2F7]" aria-hidden="true" />
                <h1 className={`${ui.display} mt-3 text-5xl text-foreground sm:text-6xl`}>Request saved, {name.split(' ')[0]}</h1>
                <p className="mt-3 text-lg">Your reference number is</p>
                <p className={`${ui.display} text-5xl ${ui.redText}`}>{reference}</p>
                <p className="mt-5 text-lg">Your request is saved with us. To get your quote faster, tap one button below. It opens your own app with everything filled in, and you just press send.</p>

                <div className="mt-6 flex flex-wrap gap-3">
                    <a href={wa(message)} target="_blank" rel="noopener" className={`${btn('indigo')} !bg-[#128C4A] hover:!bg-[#0F7A40]`}><BrandIcon name="whatsapp" className="size-6 rounded-full bg-white" />Send on WhatsApp</a>
                    <a href={mail(subject, message)} className={btn('outline')}><Mail className="size-5" />Send by email</a>
                </div>

                <pre className={`${ui.card} mt-8 overflow-x-auto p-4 font-sans text-sm whitespace-pre-wrap`}>{message}</pre>

                <p className={`mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 ${ui.muted}`}>Need us right now?
                    <a className={`${ui.link} inline-flex items-center gap-1`} href={tel}><Phone className="size-4" />Call</a>
                    <a className={`${ui.link} inline-flex items-center gap-1`} href={sms}><MessageSquare className="size-4" />Text</a>
                    {site.phone}
                </p>
                <a href="/" className={`${ui.link} mt-8 inline-block`}>Back to the home page</a>
            </section>
        </PublicLayout>
    );
}
