import { usePage } from '@inertiajs/react';

export type AdminShared = {
    site: { logo: string; business_name: string };
    admin: { role: string | null; can: string[]; newLeads: number; flash: string | null; warning: string | null };
    auth: { user: { id: number; name: string; email: string } };
};

export const useAdmin = () => usePage<AdminShared>().props;

export const ROLE_LABELS: Record<string, string> = { admin: 'Owner / Admin', staff: 'Dispatcher / Staff', crew: 'Crew' };
export const ROLES = [
    { value: 'admin', label: 'Owner / Admin: everything' },
    { value: 'staff', label: 'Dispatcher / Staff: leads, quotes, jobs, calendar' },
    { value: 'crew', label: 'Crew: their own jobs' },
];

export const formatPhone = (p: string) => (p.length === 10 ? `${p.slice(0, 3)}-${p.slice(3, 6)}-${p.slice(6)}` : p);
export const waTo = (phone: string, text = '') => `https://wa.me/${phone.length === 10 ? `1${phone}` : phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

export const cap = (s: string) => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
export const STATUS_TONE: Record<string, 'red' | 'amber' | 'indigo' | 'green' | 'gray'> = {
    new: 'red', contacted: 'amber', quoted: 'indigo', booked: 'green', lost: 'gray',
    draft: 'gray', sent: 'indigo', accepted: 'green', declined: 'red',
    scheduled: 'indigo', in_progress: 'amber', completed: 'green', cancelled: 'gray',
    unpaid: 'red', partial: 'amber', paid: 'green',
};

export type NavItem = { label: string; href: string; perm?: string; badge?: 'leads'; group?: string };
export const ADMIN_NAV: NavItem[] = [
    { label: 'Overview', href: '/admin' },
    { label: 'My jobs', href: '/admin/my-jobs', perm: 'jobs.own' },
    { label: 'Leads', href: '/admin/leads', perm: 'leads.manage', badge: 'leads' },
    { label: 'Quotes', href: '/admin/quotes', perm: 'quotes.manage' },
    { label: 'Jobs', href: '/admin/jobs', perm: 'jobs.manage' },
    { label: 'Today', href: '/admin/today', perm: 'jobs.manage' },
    { label: 'Calendar', href: '/admin/calendar', perm: 'calendar.view' },
    { label: 'Crew and trucks', href: '/admin/fleet', perm: 'jobs.manage' },
    { label: 'Customers', href: '/admin/customers', perm: 'customers.manage' },
    { label: 'Invoices', href: '/admin/invoices', perm: 'invoices.manage' },
    { label: 'Site settings', href: '/admin/settings', perm: 'settings.manage', group: 'Website' },
    { label: 'Services', href: '/admin/services', perm: 'content.manage', group: 'Website' },
    { label: 'Gallery', href: '/admin/gallery', perm: 'content.manage', group: 'Website' },
    { label: 'Reviews', href: '/admin/reviews', perm: 'reviews.manage', group: 'Website' },
    { label: 'FAQ', href: '/admin/faqs', perm: 'content.manage', group: 'Website' },
    { label: 'Reports', href: '/admin/reports', perm: 'reports.view', group: 'Admin' },
    { label: 'Pricing and messages', href: '/admin/pricing', perm: 'pricing.manage', group: 'Admin' },
    { label: 'Users', href: '/admin/users', perm: 'users.manage', group: 'Admin' },
    { label: 'My account', href: '/admin/account', group: 'Admin' },
];
