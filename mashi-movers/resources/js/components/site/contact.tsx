import { Clock, MapPin, MessageSquare, Phone } from 'lucide-react';
import BrandIcon from '@/components/site/brand-icon';
import Map from '@/components/site/map';
import { useSite } from '@/lib/use-site';
import { btn, ui } from '@/lib/ui';

export default function Contact() {
    const { site, wa, mail, tel, sms, gmaps, amaps } = useSite();
    const card = `${ui.card} flex min-h-16 items-center gap-4 px-5 py-3 font-semibold transition hover:border-[#3D47D1]`;
    return (
        <section id="contact" className={`${ui.section} bg-background`}>
            <div className={`${ui.wrap} grid gap-10 lg:grid-cols-2`}>
                <div>
                    <p className={ui.eyebrow}>Contact</p>
                    <h2 className={ui.h2}>Call, text or message us</h2>
                    <p className={`mt-3 mb-6 text-lg ${ui.muted}`}>Pick the way that suits you. Each button opens your own app.</p>
                    <div className="grid gap-3">
                        <a className={card} href={wa()} target="_blank" rel="noopener"><BrandIcon name="whatsapp" className="size-10 rounded-full" />WhatsApp {site.phone}</a>
                        <a className={card} href={tel}><span className="grid size-10 place-items-center rounded-full bg-[#E0121F] text-white"><Phone className="size-5" /></span>Call {site.phone}</a>
                        <a className={card} href={sms}><span className="grid size-10 place-items-center rounded-full bg-[#3D47D1] text-white"><MessageSquare className="size-5" /></span>Text {site.phone}</a>
                        <a className={card} href={mail()}><BrandIcon name="email" className="size-10 rounded-full" />{site.email}</a>
                    </div>
                    {site.hours.length > 0 && (<>
                        <h3 className={`${ui.h3} mt-8 mb-2`}>Hours</h3>
                        {site.hours.map((h, i) => <p key={i} className="flex gap-2"><Clock className="mt-1 size-4 shrink-0" />{h.days}: {h.time}</p>)}
                        <p className={`mt-1 text-sm ${ui.muted}`}>Please confirm when booking.</p>
                    </>)}
                    {(site.areas_local.length > 0 || site.areas_interstate.length > 0) && (<>
                        <h3 className={`${ui.h3} mt-8 mb-3`}>Where we work</h3>
                        <div className="flex flex-wrap gap-2">
                            {site.areas_local.map((a) => <span key={a} className="rounded-full bg-[#3D47D1] px-4 py-1.5 text-sm font-semibold text-white">{a}</span>)}
                            {site.areas_interstate.map((a) => <span key={a} className="rounded-full border-2 border-[#3D47D1] px-4 py-1 text-sm font-semibold text-[#3D47D1] dark:border-[#9AA2F7] dark:text-[#9AA2F7]">{a}</span>)}
                        </div>
                    </>)}
                </div>
                <div>
                    <h3 className={`${ui.h3} mb-2 text-3xl`}>Find us</h3>
                    <p className="mb-3 flex gap-2"><MapPin className="mt-1 size-4 shrink-0" />{site.address}</p>
                    <Map />
                    <div className="mt-3 flex flex-wrap gap-3">
                        <a className={`${btn('indigo')} !min-h-11`} href={gmaps} target="_blank" rel="noopener">Google Maps</a>
                        <a className={`${btn('outline')} !min-h-11`} href={amaps} target="_blank" rel="noopener">Apple Maps</a>
                    </div>
                </div>
            </div>
        </section>
    );
}
