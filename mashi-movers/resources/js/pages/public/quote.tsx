import QuoteForm from '@/components/site/quote-form';
import Seo from '@/components/site/seo';
import PublicLayout from '@/layouts/public-layout';

type Props = { selectedType: string | null; urgent: boolean };

export default function Quote({ selectedType, urgent }: Props) {
    return (
        <PublicLayout>
            <Seo title="Get a free quote" description="Request a free flat-rate moving quote from MASHI Movers in Baltimore and Windsor Mill, MD. Takes about two minutes." />
            <QuoteForm pick={{ type: selectedType, urgent, n: 0 }} />
        </PublicLayout>
    );
}
