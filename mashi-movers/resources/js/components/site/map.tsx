import { useSite } from '@/lib/use-site';

export default function Map() {
    const { site } = useSite();
    const dx = 0.006;
    const dy = 0.0035;
    const bbox = [site.lng - dx, site.lat - dy, site.lng + dx, site.lat + dy].join(',');
    const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${site.lat},${site.lng}`;

    return (
        <iframe title="Map showing where to find us" src={src} loading="lazy"
            className="z-0 h-80 w-full rounded-xl border border-border" />
    );
}