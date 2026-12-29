'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Info, Loader2, UploadCloud, CheckCircle2 } from 'lucide-react';
import { getCategories } from '@/lib/api/categories';
import { createVenue, createOrganizer } from '@/lib/api/venues';
import { submitEvent } from '@/lib/api/events';
import { toIsoFromLocalPk } from '@/lib/utils';
import { EVENT_LIMITS, hasErrors, validateEvent, type EventFormValues, type FieldErrors } from '@/lib/validation';
import { FieldError, FormAlert, fieldProps } from '@/components/ui/FieldError';
import type { Category } from '@/types';

type Field = keyof EventFormValues;

const INITIAL: EventFormValues = {
  title: '',
  date: '',
  time: '',
  categoryId: null,
  venueAddress: '',
  venueCity: 'Lahore',
  ticketPrice: '',
  organizerEmail: '',
  description: '',
};

/** Today's date (Pakistan time) as YYYY-MM-DD, used as the date picker minimum. */
function todayPk() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });
}

export function SubmitEventForm() {
  const { data: session } = useSession();
  const router = useRouter();
  const token = (session as { strapiToken?: string } | null)?.strapiToken;

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [values, setValues] = useState<EventFormValues>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const submitting = useRef(false);
  const created = useRef<{ venueKey?: string; venueId?: number; orgKey?: string; orgId?: number }>({});

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => setFormError('Could not load categories. Please refresh the page and try again.'))
      .finally(() => setCategoriesLoading(false));
  }, []);

  function update<K extends Field>(field: K, value: EventFormValues[K]) {
    setValues((v) => ({ ...v, [field]: value }));
    // Date and time are validated together, so fixing either one clears the date message.
    if (errors[field] || (field === 'time' && errors.date)) setErrors((e) => ({ ...e, [field]: undefined, ...(field === 'time' ? { date: undefined } : {}) }));
    if (formError) setFormError(null);
  }

  useEffect(() => {
    if (!image) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function chooseImage(file: File | undefined) {
    if (!file) return;
    const problem = !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      ? 'Choose a JPG, PNG or WebP image.'
      : file.size > 5 * 1024 * 1024
        ? 'Image must be 5 MB or smaller.'
        : null;
    setImageError(problem);
    setImage(problem ? null : file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting.current) return;
    setFormError(null);

    const found = validateEvent(values);
    setErrors(found);
    if (hasErrors(found)) {
      const first = Object.keys(found)[0];
      document.getElementById(first === 'categoryId' ? 'category-group' : first)?.focus();
      return;
    }
    if (!token) {
      setFormError('You must be logged in to submit an event.');
      return;
    }

    submitting.current = true;
    setLoading(true);
    let done = false;
    try {
      // Venue / organizer rows are reused when the user retries after a failure,
      // so a failed submit doesn't leave a new orphan row behind on every attempt.
      const venueKey = `${values.venueAddress.trim()}|${values.venueCity.trim()}`;
      if (created.current.venueKey !== venueKey) {
        const venue = await createVenue({ street_address: values.venueAddress.trim(), city: values.venueCity.trim() }, token);
        created.current.venueKey = venueKey;
        created.current.venueId = venue.data.id;
      }
      const orgKey = `${session?.user?.name}|${values.organizerEmail.trim()}`;
      if (created.current.orgKey !== orgKey) {
        const organizer = await createOrganizer(
          { name: session?.user?.name || 'Event Submitter', contact_email: values.organizerEmail.trim() || undefined },
          token
        );
        created.current.orgKey = orgKey;
        created.current.orgId = organizer.data.id;
      }

      const description = values.description.trim();
      await submitEvent(
        {
          title: values.title.trim(),
          short_description: description.slice(0, 255),
          full_description: description,
          date_time: toIsoFromLocalPk(values.date, values.time),
          ticket_price: values.ticketPrice.trim() ? Number(values.ticketPrice) : 0,
          category: values.categoryId!,
          venue: created.current.venueId!,
          organizer: created.current.orgId!,
        },
        token,
        image
      );

      done = true;
      setSuccess(true);
      setTimeout(() => router.push('/dashboard'), 1200);
    } catch (err) {
      // Everything the user typed stays in the form so they can fix it and retry.
      setFormError((err as Error).message || 'Could not submit your event. Please try again.');
    } finally {
      if (!done) {
        submitting.current = false;
        setLoading(false);
      }
    }
  }

  if (success) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-card border border-success-bg bg-success-bg px-6 py-8 text-center">
        <CheckCircle2 className="h-8 w-8 text-success" aria-hidden="true" />
        <p className="font-medium text-navy-900">Your event was submitted for review! Taking you to your dashboard...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-5 sm:p-7" aria-busy={loading}>
      <div className="flex items-start gap-2.5 rounded-control border border-warning-bg bg-warning-bg px-3.5 py-3 text-sm text-warning">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Submitted events are marked &quot;Pending&quot; until approved by an Administrator.
      </div>

      <FormAlert message={formError} />

      <div>
        <label htmlFor="title" className="label">
          Event Title <span className="text-danger" aria-hidden="true">*</span>
        </label>
        <input
          {...fieldProps('title', errors.title)}
          className="input"
          value={values.title}
          maxLength={EVENT_LIMITS.titleMax + 20}
          onChange={(e) => update('title', e.target.value)}
          placeholder="e.g. Community Book Fair"
          required
          disabled={loading}
        />
        <FieldError id="title" error={errors.title} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="label">
            Date <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input {...fieldProps('date', errors.date)} type="date" min={todayPk()} className="input" value={values.date} onChange={(e) => update('date', e.target.value)} required disabled={loading} />
          <FieldError id="date" error={errors.date} />
        </div>
        <div>
          <label htmlFor="time" className="label">
            Time <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input {...fieldProps('time', errors.time)} type="time" className="input" value={values.time} onChange={(e) => update('time', e.target.value)} required disabled={loading} />
          <FieldError id="time" error={errors.time} />
        </div>
      </div>

      <div>
        <p id="category-label" className="label">
          Category <span className="text-danger" aria-hidden="true">*</span>
        </p>
        <div
          id="category-group"
          role="radiogroup"
          aria-labelledby="category-label"
          aria-invalid={errors.categoryId ? true : undefined}
          aria-describedby={errors.categoryId ? 'categoryId-error' : undefined}
          tabIndex={-1}
          className={`flex flex-wrap gap-2 rounded-control ${errors.categoryId ? 'border border-danger p-2' : ''}`}
        >
          {categoriesLoading && <span className="text-sm text-ink-muted">Loading categories...</span>}
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="radio"
              aria-checked={values.categoryId === cat.id}
              disabled={loading}
              onClick={() => update('categoryId', cat.id)}
              className={`chip ${values.categoryId === cat.id ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-ink hover:bg-subtle'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
        <FieldError id="categoryId" error={errors.categoryId} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="venueAddress" className="label">
            Venue Address <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            {...fieldProps('venueAddress', errors.venueAddress)}
            className="input"
            value={values.venueAddress}
            onChange={(e) => update('venueAddress', e.target.value)}
            placeholder="Street, venue name"
            required
            disabled={loading}
          />
          <FieldError id="venueAddress" error={errors.venueAddress} />
        </div>
        <div>
          <label htmlFor="venueCity" className="label">
            City <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input {...fieldProps('venueCity', errors.venueCity)} className="input" value={values.venueCity} onChange={(e) => update('venueCity', e.target.value)} required disabled={loading} />
          <FieldError id="venueCity" error={errors.venueCity} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ticketPrice" className="label">
            Ticket Price (leave blank if free)
          </label>
          <input
            {...fieldProps('ticketPrice', errors.ticketPrice)}
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            className="input"
            value={values.ticketPrice}
            onChange={(e) => update('ticketPrice', e.target.value)}
            placeholder="Rs. 0"
            disabled={loading}
          />
          <FieldError id="ticketPrice" error={errors.ticketPrice} />
        </div>
        <div>
          <label htmlFor="organizerEmail" className="label">
            Organizer Contact Email
          </label>
          <input
            {...fieldProps('organizerEmail', errors.organizerEmail)}
            type="email"
            className="input"
            value={values.organizerEmail}
            onChange={(e) => update('organizerEmail', e.target.value)}
            placeholder="email@example.com"
            disabled={loading}
          />
          <FieldError id="organizerEmail" error={errors.organizerEmail} />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="label">
          Description <span className="text-danger" aria-hidden="true">*</span>
        </label>
        <textarea
          {...fieldProps('description', errors.description)}
          rows={4}
          className="input"
          value={values.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="Tell attendees what to expect..."
          required
          disabled={loading}
        />
        <div className="mt-1 flex justify-between gap-3">
          <FieldError id="description" error={errors.description} />
          <span className="ml-auto text-xs text-ink-faint">{values.description.length}/{EVENT_LIMITS.descMax.toLocaleString('en-US')}</span>
        </div>
      </div>

      <div>
        <p className="label">Event Image (optional)</p>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-control border-2 border-dashed border-border px-4 py-8 text-center text-sm text-ink-muted focus-within:border-brand hover:bg-subtle">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Selected event image" className="max-h-56 rounded-control object-contain" />
          ) : (
            <UploadCloud className="mb-2 h-6 w-6 text-ink-faint" aria-hidden="true" />
          )}
          <span className="mt-2">{image ? image.name : 'Click to choose an image'}</span>
          <span className="mt-1 text-xs text-ink-faint">JPG, PNG or WebP, up to 5 MB</span>
          <input
            id="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={loading}
            onChange={(e) => {
              chooseImage(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
        {image && (
          <button type="button" className="mt-2 text-xs font-medium text-danger" disabled={loading} onClick={() => setImage(null)}>
            Remove image
          </button>
        )}
        {imageError && (
          <p role="alert" className="mt-1 text-xs text-danger">
            {imageError}
          </p>
        )}
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {loading ? 'Submitting...' : 'Submit for Review'}
      </button>
    </form>
  );
}
