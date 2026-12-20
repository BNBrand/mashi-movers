export type ServiceItem = { id: number; slug: string; name: string; short: string; body: string; includes: string[]; image: string | null; icon: string; move_type: string };
export type GalleryItem = { id: number; path: string; alt: string; category: string };
export type ReviewItem = { id: number; author: string; place: string | null; rating: number; body: string };
export type FaqItem = { id: number; question: string; answer: string };
export type HomeProps = { services: ServiceItem[]; gallery: GalleryItem[]; reviews: ReviewItem[]; faqs: FaqItem[] };
