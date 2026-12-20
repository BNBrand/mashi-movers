export const photo = (name: string, thumbnail = false) => `/images/photos/${name}${thumbnail ? '-thumb' : ''}.webp`;
// Thumbnail of a built-in or dashboard-uploaded photo (both are saved with a "-thumb" copy).
export const thumb = (path: string) =>
    /^\/(images\/photos|storage\/[a-z]+)\/[^/]+\.(webp|png|jpg)$/.test(path) && !/-thumb\.[a-z]+$/.test(path) ? path.replace(/(\.[a-z]+)$/, '-thumb$1') : path;
export const icon = (name: 'whatsapp' | 'email' | 'facebook' | 'yelp' | 'bbb') => `/images/icons/${name}.png`;

export const NAV = [
    { href: '/#about', label: 'About' },
    { href: '/#services', label: 'Services' },
    { href: '/#gallery', label: 'Gallery' },
    { href: '/#reviews', label: 'Reviews' },
    { href: '/#faq', label: 'FAQ' },
    { href: '/#contact', label: 'Contact' },
];

// Extra footer links
export const MORE_LINKS = [{ href: '/quote', label: 'Free quote' }];
