import About from '@/components/site/about';
import Contact from '@/components/site/contact';
import Faq from '@/components/site/faq';
import Gallery from '@/components/site/gallery';
import Hero from '@/components/site/hero';
import HowItWorks from '@/components/site/how-it-works';
import Reviews from '@/components/site/reviews';
import Seo from '@/components/site/seo';
import Services from '@/components/site/services';
import PublicLayout from '@/layouts/public-layout';
import type { HomeProps } from '@/lib/types';

export default function Home({ services, gallery, reviews, faqs }: HomeProps) {
    return (
        <PublicLayout>
            <Seo business />
            <Hero />
            <About />
            <Services items={services} />
            <HowItWorks />
            <Gallery items={gallery} />
            <Reviews items={reviews} />
            <Faq items={faqs} />
            <Contact />
        </PublicLayout>
    );
}
