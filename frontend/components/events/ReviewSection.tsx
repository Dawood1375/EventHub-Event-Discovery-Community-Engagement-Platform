'use client';

import { useEffect, useState } from 'react';
import { useSession, signIn } from 'next-auth/react';
import { Star, Loader2 } from 'lucide-react';
import { getEventReviews, submitReview } from '@/lib/api/reviews';
import { getInitials } from '@/lib/utils';
import { FieldError, fieldProps } from '@/components/ui/FieldError';
import { hasErrors, validateReview, type FieldErrors } from '@/lib/validation';
import type { Review } from '@/types';

function Stars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${cls} ${i <= rating ? 'fill-warning text-warning' : 'text-border'}`} />
      ))}
    </div>
  );
}

function ReviewForm({ eventId, onSubmitted }: { eventId: number; onSubmitted: (r: Review) => void }) {
  const { data: session, status } = useSession();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors<'rating' | 'comment'>>({});
  const [thanks, setThanks] = useState(false);

  const token = (session as { strapiToken?: string } | null)?.strapiToken;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const found = validateReview({ rating, comment });
    setErrors(found);
    if (hasErrors(found)) return;
    if (!token) {
      setError('Please log in again to submit a review.');
      return;
    }
    setLoading(true);
    try {
      const res = await submitReview({ event: eventId, rating, comment: comment.trim() }, token);
      onSubmitted(res.data);
      setRating(0);
      setComment('');
      setThanks(true);
    } catch (e) {
      setError((e as Error).message || 'Could not submit your review.');
    } finally {
      setLoading(false);
    }
  }

  if (status !== 'authenticated') {
    return (
      <button
        onClick={() => signIn(undefined, { callbackUrl: window.location.pathname })}
        className="btn-secondary"
      >
        Log in to leave a review
      </button>
    );
  }

  if (thanks) {
    return (
      <p role="status" className="card p-4 text-sm font-medium text-success sm:p-5">
        Thanks for your review!
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card p-4 sm:p-5" aria-busy={loading}>
      <p id="rating-label" className="label">Your rating <span className="text-danger" aria-hidden="true">*</span></p>
      <div role="radiogroup" aria-labelledby="rating-label" aria-describedby={errors.rating ? 'rating-error' : undefined} className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={rating === i}
            onClick={() => { setRating(i); setErrors((er) => ({ ...er, rating: undefined })); setError(null); }}
            aria-label={`Rate ${i} star${i > 1 ? 's' : ''}`}
            disabled={loading}
            className="rounded p-1 transition-transform"
          >
            <Star className={`h-6 w-6 ${i <= rating ? 'fill-warning text-warning' : errors.rating ? 'text-danger/60' : 'text-border'}`} />
          </button>
        ))}
      </div>
      <FieldError id="rating" error={errors.rating} />
      <label htmlFor="review-comment" className="label mt-3">Comment (optional)</label>
      <textarea
        {...fieldProps('review-comment', errors.comment)}
        value={comment}
        onChange={(e) => { setComment(e.target.value); setErrors((er) => ({ ...er, comment: undefined })); setError(null); }}
        placeholder="Share your experience"
        rows={3}
        disabled={loading}
        className="input"
      />
      <FieldError id="review-comment" error={errors.comment} />
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary mt-3">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Submit Review
      </button>
    </form>
  );
}

export function ReviewSection({ eventId }: { eventId: number }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEventReviews(eventId)
      .then((res) => setReviews(res.data))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [eventId]);

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <h2 className="font-heading text-lg font-semibold text-navy-900">Reviews</h2>
        {reviews.length > 0 && (
          <span className="flex items-center gap-1.5 text-sm text-ink-muted">
            <Stars rating={Math.round(avg)} />({avg.toFixed(1)} &middot; {reviews.length} rating
            {reviews.length === 1 ? '' : 's'})
          </span>
        )}
      </div>

      <div className="mb-6">
        <ReviewForm eventId={eventId} onSubmitted={(r) => setReviews((prev) => [r, ...prev])} />
      </div>

      {loading ? (
        <p className="text-sm text-ink-muted">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-ink-muted">No reviews yet. Be the first to share your experience.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="card p-4">
              <div className="mb-1.5 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-light text-xs font-bold text-brand">
                  {getInitials(review.user?.full_name || review.user?.username || 'Attendee')}
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy-900">
                    {review.user?.full_name || review.user?.username || 'Attendee'}
                  </p>
                  <Stars rating={review.rating} />
                </div>
              </div>
              {review.comment && <p className="text-sm text-ink-muted">{review.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
