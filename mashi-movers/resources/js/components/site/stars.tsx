import { Star } from 'lucide-react';

export default function Stars({ rating }: { rating: number }) {
    return (
        <span className="flex gap-0.5 text-[#F2A900]" role="img" aria-label={`${rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`size-5 ${i < rating ? 'fill-current' : 'text-border'}`} />)}
        </span>
    );
}
