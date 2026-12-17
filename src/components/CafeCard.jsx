import { useEffect, useState } from 'react';
import { Coffee, Heart, MapPin, Star } from 'lucide-react';
import { formatDistance, formatRating, formatReviewCount } from '../lib/format.js';

export default function CafeCard({ place, index, selected, saved, unit, onSelect, onToggleSave }) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [place.photo, place.id]);

  const distance = formatDistance(place.distanceMeters, unit);
  const status = place.openNow === true ? 'open' : place.openNow === false ? 'closed' : 'unknown';
  const statusLabel = status === 'open' ? 'Open now' : status === 'closed' ? 'Closed' : 'Hours vary';
  const features = Array.isArray(place.features) ? place.features : [];
  const highlightFeature =
    features.find((feature) => feature === 'Outdoor seating') || features[0] || null;

  return (
    <article className={`cafe-card ${selected ? 'is-selected' : ''}`}>
      <button
        type="button"
        className="card-body"
        onClick={() => onSelect(place)}
        aria-label={`View details for ${place.name}`}
      >
        <span className="card-photo">
          {place.photo && !imageFailed ? (
            <img src={place.photo} alt="" loading="lazy" onError={() => setImageFailed(true)} />
          ) : (
            <span className="photo-fallback" aria-hidden="true">
              <Coffee size={28} />
            </span>
          )}
          <span className="card-index" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
        </span>

        <span className="card-info">
          <span className="card-topline">
            <span className="card-category">{place.category || 'Coffee shop'}</span>
            {place.priceLabel && <span className="card-price">{place.priceLabel}</span>}
          </span>

          <span className="card-title">{place.name}</span>

          <span className="card-rating">
            {place.rating != null ? (
              <>
                <Star size={14} className="star" fill="currentColor" aria-hidden="true" />
                <strong>{formatRating(place.rating)}</strong>
                <span className="review-count">({formatReviewCount(place.reviewCount)})</span>
              </>
            ) : (
              <span className="review-count">New listing</span>
            )}
            {distance && (
              <>
                <span className="meta-sep" aria-hidden="true">
                  ·
                </span>
                <span>{distance}</span>
              </>
            )}
          </span>

          <span className="card-address">
            <MapPin size={13} aria-hidden="true" />
            <span>{place.address}</span>
          </span>

          <span className="card-footer">
            <span className={`status-pill status-pill--${status}`}>
              <span className="status-dot" aria-hidden="true" />
              {statusLabel}
            </span>
            {highlightFeature && <span className="feature-tag">{highlightFeature}</span>}
          </span>
        </span>
      </button>

      <button
        type="button"
        className={`card-save ${saved ? 'is-saved' : ''}`}
        onClick={() => onToggleSave(place)}
        aria-label={saved ? `Remove ${place.name} from saved cafes` : `Save ${place.name}`}
        aria-pressed={saved}
      >
        <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
    </article>
  );
}
