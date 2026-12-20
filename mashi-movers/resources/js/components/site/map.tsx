import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { useSite } from '@/lib/use-site';

export default function Map() {
    const { site } = useSite();
    const el = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let map: { remove: () => void } | undefined;
        let cancelled = false;
        // Leaflet touches `window`, so load it only in the browser.
        import('leaflet').then((mod) => {
            if (cancelled || !el.current) return;
            const L = mod.default;
            const m = L.map(el.current, { scrollWheelZoom: false }).setView([site.lat, site.lng], 14);
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            }).addTo(m);
            L.circleMarker([site.lat, site.lng], { radius: 10, color: '#ffffff', weight: 3, fillColor: '#F21926', fillOpacity: 1 })
                .addTo(m)
                .bindPopup(`${site.business_name}<br>${site.address}`);
            map = m;
        });
        return () => {
            cancelled = true;
            map?.remove();
        };
    }, [site.lat, site.lng, site.business_name, site.address]);

    return <div ref={el} role="region" aria-label="Map of our location" className="z-0 h-80 w-full overflow-hidden rounded-xl border border-border" />;
}
