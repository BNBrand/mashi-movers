import { Head } from '@inertiajs/react';
import { useEffect } from 'react';
import { useSite } from '@/lib/use-site';

type Props = { title?: string; description?: string; business?: boolean };

export default function Seo({ title, description, business = false }: Props) {
    const { site } = useSite();
    const t = title ?? site.site_title;
    const d = description ?? site.meta_description;

    // The starter kit adds the app name to the tab title; this keeps it in sync with the dashboard setting.
    useEffect(() => { document.title = `${t} | ${site.business_name}`; }, [t, site.business_name]);

    const ld = {
        '@context': 'https://schema.org',
        '@type': 'MovingCompany',
        name: site.business_name,
        slogan: `${site.slogan_1} ${site.slogan_2}`,
        telephone: `+${site.wa_number}`,
        email: site.email,
        foundingDate: `${site.since}`,
        address: { '@type': 'PostalAddress', streetAddress: site.address_street, addressLocality: site.address_city, addressRegion: site.address_state, postalCode: site.address_zip, addressCountry: 'US' },
        geo: { '@type': 'GeoCoordinates', latitude: site.lat, longitude: site.lng },
        areaServed: [...site.areas_local, ...site.areas_interstate],
        sameAs: site.links.map((l) => l.url),
    };

    return (
        <Head title={t}>
            <meta head-key="description" name="description" content={d} />
            {business && <script type="application/ld+json">{JSON.stringify(ld)}</script>}
        </Head>
    );
}
