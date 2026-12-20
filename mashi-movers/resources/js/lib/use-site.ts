import { usePage } from '@inertiajs/react';

export type HourRow = { days: string; time: string };
export type LinkRow = { label: string; url: string; icon: 'facebook' | 'yelp' | 'bbb' | 'link' };
export type SiteData = {
    business_name: string; site_title: string; meta_description: string;
    slogan_1: string; slogan_2: string; hero_text: string; logo: string;
    phone: string; wa_number: string; email: string;
    address: string; address_street: string; address_city: string; address_state: string; address_zip: string; lat: number; lng: number;
    hours: HourRow[]; links: LinkRow[];
    about_heading: string; about_body: string; owner_name: string; owner_label: string; since: number;
    about_photo: string; owner_photo: string;
    areas_local: string[]; areas_interstate: string[];
};

/** Site settings (edited in the dashboard) plus ready-made contact links. */
export function useSite() {
    const site = usePage<{ site: SiteData }>().props.site;
    const n = site.wa_number;
    return {
        site,
        wa: (text = `Hi ${site.business_name}, I would like a moving quote.`) => `https://wa.me/${n}?text=${encodeURIComponent(text)}`,
        mail: (subject = 'Moving quote request', body = '') => `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`,
        tel: `tel:+${n}`,
        sms: `sms:+${n}`,
        gmaps: `https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`,
        amaps: `https://maps.apple.com/?daddr=${site.lat},${site.lng}`,
    };
}
