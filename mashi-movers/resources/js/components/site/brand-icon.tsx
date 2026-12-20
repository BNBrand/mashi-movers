import { Link2 } from 'lucide-react';
import { icon } from '@/lib/site';

type Name = 'whatsapp' | 'email' | 'facebook' | 'yelp' | 'bbb';

export default function BrandIcon({ name, className = 'size-6' }: { name: Name; className?: string }) {
    return <img src={icon(name)} alt="" width={128} height={128} className={className} />;
}

/** Icon for an editable link: a brand icon when known, a plain link icon otherwise. */
export function SocialIcon({ name, className = 'size-10' }: { name: string; className?: string }) {
    if (name === 'facebook' || name === 'yelp' || name === 'bbb') return <BrandIcon name={name} className={className} />;
    return <span className={`${className} grid place-items-center rounded-full bg-[#3D47D1] text-white`}><Link2 className="size-1/2" /></span>;
}
