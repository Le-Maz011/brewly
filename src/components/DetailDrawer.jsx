import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Coffee,
  ExternalLink,
  Globe,
  Heart,
  Info,
  MapPin,
  Navigation,
  Phone,
  Star,
  X,
} from 'lucide-react';
import { fetchDetails } from '../lib/api.js';
import { formatDistance, formatRating, formatReviewCount, getTodayIndex } from '../lib/format.js';

export default function DetailDrawer({ place, isSaved, onClose, onToggleSave, unit }) {
  const [details, setDetails] = useState(place);
  const [status, setStatus] = useState('loading');
  const [imageFailed, setImageFailed] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    setDetails(place);
    setStatus('loading');
    setImageFailed(false);

    const controller = new AbortController();
    fetchDetails(place.id, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        if (data?.place) {
          setDetails((previous) => ({
            ...previous,
            ...data.place,
            distanceMeters: previous.distanceMeters,
          }));
        }
        setStatus('ready');
      })
      .catch((error) => {
        if (error?.name === 'AbortError') return;
        setStatus('error');
      });

    return () => controller.abort();
    // Refresh only when a different cafe is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.id]);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [onClose]);

  const statusKind = details.openNow === true ? 'open' : details.openNow === false ? 'closed' : 'unknown';
  const statusLabel = statusKind === 'open' ? 'Open now' : statusKind === 'closed' ? 'Closed now' : 'Hours vary';
  const distance = formatDistance(details.distanceMeters, unit);
  const todayIndex = getTodayIndex();
  const hours = Array.isArray(details.hours) ? details.hours : [];
  const features = Array.isArray(details.features) ? details.features : [];
  const reviews = Array.isArray(details.reviews) ? details.reviews : [];
  const topReview = reviews.find((review) => review?.text);
  const showPhoto = Boolean(details.photo) && !imageFailed;
  const phoneHref = details.phone ? `tel:${details.phone.replace(/[^\d+]/g, '')}` : null;
  const preview = Boolean(details.isPreview);

  return (
    <div className="drawer-layer">
      <button
        type="button"
        className="drawer-backdrop"
        onClick={onClose}
        aria-label="Close cafe details"
        tabIndex={-1}
      />

      <aside
        ref={dialogRef}
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <div className="drawer-hero">
          {showPhoto ? (
            <img
              src={details.photo}
              alt={`${details.name} in ${details.address || 'the neighborhood'}`}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="drawer-hero-fallback" aria-hidden="true">
              <Coffee size={44} />
              <span>Freshly brewed</span>
            </div>
          )}
          <div className="drawer-hero-shade" aria-hidden="true" />

          {showPhoto && details.photoCredit && (
            <span className="drawer-credit">Photo: {details.photoCredit}</span>
          )}

          <div className="drawer-top-actions">
            <button
              type="button"
              className={`round-btn ${isSaved ? 'is-saved' : ''}`}
              onClick={() => onToggleSave(details)}
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Remove from saved cafes' : 'Save this cafe'}
            >
              <Heart size={19} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
            <button
              ref={closeRef}
              type="button"
              className="round-btn"
              onClick={onClose}
              aria-label="Close details"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          {preview && <span className="drawer-badge">Sample cafe</span>}
        </div>

        <div className="drawer-body">
          <div className="drawer-heading">
            <span className="drawer-category">{details.category || 'Coffee shop'}</span>
            <h2 id="drawer-title">{details.name}</h2>

            <div className="drawer-rating">
              {details.rating != null ? (
                <>
                  <span className="rating-chip">
                    <Star size={14} fill="currentColor" aria-hidden="true" />
                    {formatRating(details.rating)}
                  </span>
                  <span className="review-count">{formatReviewCount(details.reviewCount)} reviews</span>
                </>
              ) : (
                <span className="review-count">New listing</span>
              )}
              {details.priceLabel && (
                <>
                  <span className="meta-sep" aria-hidden="true">
                    ·
                  </span>
                  <span>{details.priceLabel}</span>
                </>
              )}
              {distance && (
                <>
                  <span className="meta-sep" aria-hidden="true">
                    ·
                  </span>
                  <span>{distance} away</span>
                </>
              )}
            </div>

            <div className="drawer-status-row">
              <span className={`status-pill status-pill--${statusKind}`}>
                <span className="status-dot" aria-hidden="true" />
                {statusLabel}
              </span>
              <span className="drawer-source-note">
                {preview ? 'Sample listing for preview' : 'Live from Google Maps'}
              </span>
            </div>
          </div>

          <div className="drawer-cta-row">
            {details.mapsUrl && (
              <a className="btn btn--primary" href={details.mapsUrl} target="_blank" rel="noreferrer noopener">
                <Navigation size={16} aria-hidden="true" />
                {preview ? 'Open area in Maps' : 'Directions'}
              </a>
            )}
            {details.website && (
              <a className="btn btn--ghost" href={details.website} target="_blank" rel="noreferrer noopener">
                <Globe size={16} aria-hidden="true" />
                Website
              </a>
            )}
            {phoneHref && (
              <a className="btn btn--ghost btn--icon" href={phoneHref} aria-label={`Call ${details.name}`} title={details.phone}>
                <Phone size={16} aria-hidden="true" />
              </a>
            )}
          </div>

          {details.address && (
            <p className="drawer-address">
              <MapPin size={17} aria-hidden="true" />
              <span>{details.address}</span>
            </p>
          )}

          {details.summary && <p className="drawer-summary">{details.summary}</p>}

          {features.length > 0 && (
            <ul className="drawer-features" aria-label="Features">
              {features.map((feature) => (
                <li key={feature}>
                  <span className="feature-check" aria-hidden="true">
                    ✓
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          )}

          <section className="drawer-section" aria-labelledby="drawer-hours-title">
            <h3 id="drawer-hours-title">
              <Clock size={17} aria-hidden="true" />
              Opening hours
            </h3>
            {hours.length > 0 ? (
              <ul className="hours-list">
                {hours.map((line, index) => (
                  <li key={`${line}-${index}`} className={index === todayIndex ? 'is-today' : undefined}>
                    <span>{line}</span>
                    {index === todayIndex && <span className="today-tag">Today</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="drawer-muted">Opening hours are not available for this cafe.</p>
            )}
          </section>

          <section className="drawer-section" aria-labelledby="drawer-review-title">
            <h3 id="drawer-review-title">What people are saying</h3>
            {topReview ? (
              <figure className="review-card">
                <div
                  className="review-stars"
                  role="img"
                  aria-label={`${topReview.rating || 5} out of 5 stars`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={13}
                      fill={star <= Math.round(topReview.rating || 5) ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote>“{topReview.text}”</blockquote>
                <figcaption>
                  <strong>{topReview.author}</strong>
                  {topReview.relativeTime && <span> · {topReview.relativeTime}</span>}
                  {preview && <span> · sample review</span>}
                </figcaption>
              </figure>
            ) : status === 'loading' && !preview ? (
              <div className="review-skeleton" role="status" aria-label="Loading review">
                <span className="skeleton skeleton--line" />
                <span className="skeleton skeleton--line" />
                <span className="skeleton skeleton--line skeleton--medium" />
              </div>
            ) : (
              <p className="drawer-muted">
                No written reviews to show yet. {preview ? '' : 'Open Google Maps to read more.'}
              </p>
            )}

            {status === 'error' && (
              <p className="drawer-fetch-note">
                Extra details could not be refreshed. Showing the last known information.
              </p>
            )}
          </section>

          <div className="drawer-footer">
            <p>
              <Info size={14} aria-hidden="true" />
              {preview
                ? 'Preview listing: details are sample data. Connect Google Maps for live cafe information.'
                : 'Cafe data and photos come from Google Maps. Hours and ratings can change.'}
            </p>
            {details.mapsUrl && (
              <a href={details.mapsUrl} target="_blank" rel="noreferrer noopener">
                {preview ? 'View this area on Google Maps' : 'View on Google Maps'}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
