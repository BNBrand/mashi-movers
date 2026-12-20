import { useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { Badge, Card, DeleteButton, Field, FileInput, MoveButtons, Toggle } from '@/components/admin/kit';
import AdminLayout from '@/layouts/admin-layout';
import { thumb } from '@/lib/site';
import { btn, ui } from '@/lib/ui';

type Item = { id: number; path: string; alt: string; category: string; visible: boolean };

function Upload({ categories }: { categories: string[] }) {
    const [v, setV] = useState(0);
    const f = useForm({ photos: [] as File[], category: categories[0] ?? 'Moving', alt: '' });
    const err = (k: string) => (f.errors as Record<string, string>)[k] ?? Object.entries(f.errors).find(([key]) => key.startsWith(`${k}.`))?.[1];
    const submit = (e: FormEvent) => { e.preventDefault(); f.post('/admin/gallery', { forceFormData: true, preserveScroll: true, onSuccess: () => { f.setData('photos', []); setV(v + 1); } }); };
    return (
        <Card title="Add photos" desc="Choose up to 20 photos at once. They are resized automatically." className="mb-6">
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><FileInput key={v} multiple label="Photos" error={err('photos')} onChange={(fs) => f.setData('photos', fs)} /></div>
                <Field label="Category" error={err('category')} hint="Pick one or type a new one.">
                    <input className={ui.input} list="gallery-categories" value={f.data.category} onChange={(e) => f.setData('category', e.target.value)} />
                </Field>
                <Field label="Description (optional)" error={err('alt')} hint="Used for people who cannot see the photo, and for Google."><input className={ui.input} value={f.data.alt} onChange={(e) => f.setData('alt', e.target.value)} /></Field>
                <div className="sm:col-span-2"><button type="submit" disabled={f.processing || f.data.photos.length === 0} className={`${btn('indigo')} disabled:opacity-60`}>{f.processing ? 'Uploading…' : `Upload ${f.data.photos.length || ''} photo${f.data.photos.length === 1 ? '' : 's'}`}</button></div>
            </form>
        </Card>
    );
}

function Tile({ item }: { item: Item }) {
    const [edit, setEdit] = useState(false);
    const f = useForm({ alt: item.alt, category: item.category, visible: item.visible });
    const save = (e: FormEvent) => { e.preventDefault(); f.put(`/admin/gallery/${item.id}`, { preserveScroll: true, onSuccess: () => setEdit(false) }); };
    return (
        <li className={`${ui.card} overflow-hidden`}>
            <img src={thumb(item.path)} alt={item.alt} loading="lazy" className={`aspect-[4/3] w-full object-cover ${item.visible ? '' : 'opacity-40'}`} />
            <div className="grid gap-3 p-3">
                <div className="flex flex-wrap items-center gap-2"><Badge>{item.category}</Badge>{!item.visible && <Badge tone="gray">Hidden</Badge>}</div>
                {!edit && <p className={`line-clamp-2 text-sm ${ui.muted}`}>{item.alt}</p>}
                {edit && (
                    <form onSubmit={save} className="grid gap-3">
                        <Field label="Description" error={f.errors.alt}><input className={ui.input} value={f.data.alt} onChange={(e) => f.setData('alt', e.target.value)} /></Field>
                        <Field label="Category" error={f.errors.category}><input className={ui.input} list="gallery-categories" value={f.data.category} onChange={(e) => f.setData('category', e.target.value)} /></Field>
                        <Toggle label="Show on the website" checked={f.data.visible} onChange={(v) => f.setData('visible', v)} />
                        <div className="flex gap-2"><button type="submit" disabled={f.processing} className={`${btn('indigo')} !min-h-10 !px-4`}>Save</button><button type="button" onClick={() => setEdit(false)} className={`${btn('outline')} !min-h-10 !px-4`}>Cancel</button></div>
                    </form>
                )}
                <div className="flex items-center gap-2">
                    <MoveButtons url={`/admin/gallery/${item.id}/move`} />
                    <button type="button" onClick={() => setEdit(!edit)} className={`${btn('outline')} !min-h-10 !px-3`}>Edit</button>
                    <span className="ml-auto"><DeleteButton url={`/admin/gallery/${item.id}`} what="this photo" /></span>
                </div>
            </div>
        </li>
    );
}

export default function Gallery({ items, categories }: { items: Item[]; categories: string[] }) {
    return (
        <AdminLayout title="Gallery">
            <datalist id="gallery-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            <Upload categories={categories} />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((i) => <Tile key={i.id} item={i} />)}</ul>
            {items.length === 0 && <p className={ui.muted}>No photos yet. Upload your first ones above.</p>}
        </AdminLayout>
    );
}
