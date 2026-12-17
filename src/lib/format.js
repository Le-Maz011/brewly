export function haversineMeters(a, b) {
  if (!a || !b) return null;
  if (![a.lat, a.lng, b.lat, b.lng].every((value) => typeof value === 'number' && Number.isFinite(value))) {
    return null;
  }

  const toRadians = (value) => (value * Math.PI) / 180;
  const earthRadius = 6371000;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(meters, unit = 'mi') {
  if (typeof meters !== 'number' || !Number.isFinite(meters)) return '';

  if (unit === 'mi') {
    const miles = meters / 1609.344;
    if (miles < 0.1) {
      const feet = Math.max(50, Math.round((meters * 3.28084) / 50) * 50);
      return `${feet} ft`;
    }
    return miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;
  }

  if (meters < 1000) {
    return `${Math.max(50, Math.round(meters / 50) * 50)} m`;
  }
  const kilometers = meters / 1000;
  return kilometers < 10 ? `${kilometers.toFixed(1)} km` : `${Math.round(kilometers)} km`;
}

export function formatRadius(meters, unit = 'mi') {
  if (unit === 'mi') {
    const miles = meters / 1609.344;
    return `${miles >= 10 ? Math.round(miles) : Number(miles.toFixed(1))} mi`;
  }
  const kilometers = meters / 1000;
  return `${kilometers % 1 === 0 ? kilometers.toFixed(0) : kilometers.toFixed(1)} km`;
}

export function formatRating(rating) {
  return typeof rating === 'number' && Number.isFinite(rating) ? rating.toFixed(1) : 'New';
}

const countFormatter = new Intl.NumberFormat('en-US');

export function formatReviewCount(count) {
  return countFormatter.format(typeof count === 'number' && Number.isFinite(count) ? count : 0);
}

export function getTodayIndex() {
  return (new Date().getDay() + 6) % 7;
}

export function getDefaultUnit() {
  try {
    const language = navigator.language || 'en-US';
    return /^(en-US|en-LR|en-MM|my)/i.test(language) ? 'mi' : 'km';
  } catch {
    return 'mi';
  }
}

export function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
