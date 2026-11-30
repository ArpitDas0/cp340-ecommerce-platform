import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Star } from 'lucide-react';
import type { Review } from './types';
import { reviewLimits } from './types';
import './reviews.css';

const stars = [1, 2, 3, 4, 5];
const sampleReview: Review = {
  id: 'daily-focus-sample',
  name: 'Moss & Mind team',
  rating: 4,
  body: 'The sage packaging and simple label make this concept feel right at home on a study desk.',
};

function ReviewEntry({ review, sample = false }: { review: Review; sample?: boolean }) {
  return (
    <li className="review-entry">
      <div className="review-entry-meta">
        <strong>{review.name}</strong>
        {sample && <span className="review-sample-label">Sample review</span>}
      </div>
      <div className="review-stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
        {stars.map((star) => (
          <Star
            key={star}
            size={16}
            fill={star <= review.rating ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        ))}
      </div>
      <p>{review.body}</p>
    </li>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<{ text: string; error?: boolean } | null>(null);
  const lastAttempt = useRef<{ fields: string; id: string }>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const endpoint = `/api/reviews?product=${encodeURIComponent(productId)}`;
  const hasSample = productId === 'daily-focus';

  useEffect(() => {
    const controller = new AbortController();
    async function loadReviews() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load reviews.');
        const data = (await response.json()) as { reviews: Review[] };
        if (!controller.signal.aborted) setReviews(data.reviews);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadReviews();
    return () => controller.abort();
  }, [endpoint, retry]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || loading) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get('name') ?? '').trim();
    const body = String(fields.get('body') ?? '').trim();
    if (!name || !body || !rating) {
      setSubmission({
        text: 'Enter a display name, choose a rating, and write a review.',
        error: true,
      });
      return;
    }

    const encodedFields = JSON.stringify([name, body, rating]);
    const id =
      lastAttempt.current?.fields === encodedFields ? lastAttempt.current.id : crypto.randomUUID();
    lastAttempt.current = { fields: encodedFields, id };
    setSubmitting(true);
    setSubmission(null);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name, rating, body }),
      });
      const data = (await response.json()) as { review?: Review; error?: string };
      if (!response.ok || !data.review) {
        setSubmission({
          text: data.error ?? 'Your review could not be saved. Please try again.',
          error: true,
        });
        return;
      }

      const review = data.review;
      setReviews((current) =>
        [review, ...current.filter(({ id }) => id !== review.id)].slice(0, reviewLimits.list),
      );
      form.reset();
      setRating(0);
      lastAttempt.current = null;
      setSubmission({ text: 'Your review has been published.' });
    } catch {
      setSubmission({ text: 'Your review could not be saved. Please try again.', error: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="product-reviews" aria-labelledby="product-reviews-heading">
      <div className="product-reviews-heading">
        <h3 id="product-reviews-heading" tabIndex={-1}>
          Customer reviews
        </h3>
        {reviews.length > 1 && (
          <button
            type="button"
            className="review-text-button"
            onClick={() => nameField.current?.focus()}
          >
            Jump to review form
          </button>
        )}
      </div>
      <div className="product-reviews-layout">
        <div>
          {(hasSample || reviews.length > 0) && (
            <ul className="review-list">
              {hasSample && <ReviewEntry review={sampleReview} sample />}
              {reviews.map((review) => (
                <ReviewEntry key={review.id} review={review} />
              ))}
            </ul>
          )}
          {loading && <p role="status">Loading reviews…</p>}
          {loadError && (
            <p role="status">
              Reviews could not be loaded.{' '}
              <button
                type="button"
                className="review-text-button"
                disabled={submitting}
                onClick={() => {
                  setLoadError(false);
                  setLoading(true);
                  setRetry((attempt) => attempt + 1);
                }}
              >
                Try again
              </button>
            </p>
          )}
          {!loading && !loadError && !hasSample && reviews.length === 0 && (
            <p>No reviews yet. Be the first to write one.</p>
          )}
        </div>
        <form className="review-form" onSubmit={submitReview}>
          <h4>Write a review</h4>
          <p id="review-public-note">Your display name and review will be public.</p>
          <fieldset disabled={submitting} className="review-fields">
            <label>
              Display name
              <input
                ref={nameField}
                name="name"
                maxLength={reviewLimits.name}
                aria-describedby="review-public-note"
                required
              />
            </label>
            <fieldset className="review-rating">
              <legend>Your rating</legend>
              <div className="review-rating-options">
                {stars.map((star) => (
                  <label key={star}>
                    <input
                      type="radio"
                      name="rating"
                      value={star}
                      aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                      checked={rating === star}
                      onChange={() => setRating(star)}
                      required
                    />
                    <Star
                      size={22}
                      fill={star <= rating ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </label>
                ))}
              </div>
            </fieldset>
            <label>
              Your review
              <textarea name="body" maxLength={reviewLimits.body} rows={3} required />
            </label>
            <button className="button button-small" type="submit" disabled={submitting || loading}>
              {submitting ? 'Publishing…' : 'Publish review'}
            </button>
          </fieldset>
          {submission && <p role={submission.error ? 'alert' : 'status'}>{submission.text}</p>}
        </form>
      </div>
    </section>
  );
}
