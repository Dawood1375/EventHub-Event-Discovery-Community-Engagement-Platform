'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useSession } from 'next-auth/react';
import { Trash2, Plus, Loader2, Tags } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FieldError, fieldProps } from '@/components/ui/FieldError';
import { validateCategoryName } from '@/lib/validation';
import { getCategories, createCategory, deleteCategory, uploadCategoryImage } from '@/lib/api/categories';
import { strapiMediaUrl } from '@/lib/api/client';
import type { Category } from '@/types';

const SWATCHES = ['#7C3AED', '#EA580C', '#2563EB', '#DB2777', '#F59E0B', '#16A34A', '#0891B2', '#DC2626'];

export default function AdminCategoriesPage() {
  const { data: session, status } = useSession();
  const token = (session as any)?.strapiToken as string | undefined;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [color, setColor] = useState(SWATCHES[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | undefined>();
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => setError('Could not load categories. Please refresh the page.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setError(null);
    const nameMsg = validateCategoryName(name);
    if (nameMsg) {
      setNameError(nameMsg);
      document.getElementById('catName')?.focus();
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())) {
      setNameError('A category with this name already exists');
      return;
    }
    if (!token) return;
    setSaving(true);
    try {
      const res = await createCategory({ name: name.trim(), color_code: color, icon: 'Tag' }, token);
      setCategories((prev) => [...prev, res.data]);
      setName('');
    } catch (err: any) {
      setError(err.message || 'Could not create category.');
    } finally {
      setSaving(false);
    }
  }

  async function changeImage(cat: Category, input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || !token) return;
    setError(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Choose a JPG, PNG or WebP image up to 5 MB.');
      return;
    }
    setUploadingId(cat.id);
    try {
      const res = await uploadCategoryImage(cat.documentId, file, token);
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, image: res.data } : c)));
    } catch (err: any) {
      setError(err.message || 'Could not upload the picture.');
    } finally {
      setUploadingId(null);
    }
  }

  async function confirmDelete() {
    if (!token || !deleting) return;
    await deleteCategory(deleting.documentId, token); // errors are shown inside the dialog
    setCategories((prev) => prev.filter((c) => c.id !== deleting.id));
  }

  if (loading || status === 'loading') return <PageSkeleton variant="table" label="Loading categories" />;

  return (
    <div>
      <h1 className="mb-6 font-heading text-2xl font-semibold tracking-tight text-navy-900">Manage categories</h1>

      <ConfirmDialog
        open={!!deleting}
        title="Delete this category?"
        confirmLabel="Delete category"
        danger
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
      >
        <p>
          &quot;{deleting?.name}&quot; will be permanently deleted. Events using it will no longer have a category and need to be reassigned. This cannot be undone.
        </p>
      </ConfirmDialog>

      <form onSubmit={handleCreate} noValidate className="card mb-6 flex flex-wrap items-start gap-3 p-5">
        <div className="flex-1 min-w-[200px]">
          <label htmlFor="catName" className="label">
            New category name
          </label>
          <input
            {...fieldProps('catName', nameError)}
            className="input"
            value={name}
            maxLength={60}
            disabled={saving}
            onChange={(e) => { setName(e.target.value); setNameError(undefined); setError(null); }}
            placeholder="e.g. Health & Wellness"
          />
          <FieldError id="catName" error={nameError} />
        </div>
        <div>
          <p className="label">Color</p>
          <div className="flex gap-1.5">
            {SWATCHES.map((sw) => (
              <button
                type="button"
                key={sw}
                onClick={() => setColor(sw)}
                aria-label={`Choose color ${sw}`}
                className={`h-8 w-8 rounded-full border-2 ${color === sw ? 'border-navy-900' : 'border-transparent'}`}
                style={{ backgroundColor: sw }}
              />
            ))}
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary self-end">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add Category
        </button>
      </form>
      {error && <p role="alert" className="mb-4 text-sm text-danger">{error}</p>}
      {categories.length === 0 && <EmptyState icon={Tags} title="No categories yet" description="Name your first category in the form above." />}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.id} className="card flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              {cat.image ? (
                <img src={strapiMediaUrl(cat.image.url)} alt="" className="h-10 w-10 rounded-control object-cover" />
              ) : (
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color_code }} />
              )}
              <span className="font-medium text-navy-900">{cat.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer text-xs font-medium text-brand focus-within:underline hover:underline">
                {uploadingId === cat.id ? 'Uploading...' : cat.image ? 'Change picture' : 'Add picture'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  aria-label={`Picture for ${cat.name}`}
                  disabled={uploadingId !== null}
                  onChange={(e) => changeImage(cat, e.target)}
                />
              </label>
            <button onClick={() => setDeleting(cat)} aria-label={`Delete ${cat.name}`} className="text-ink-faint hover:text-danger">
              <Trash2 className="h-4 w-4" />
            </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
