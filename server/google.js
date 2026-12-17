/**
 * Google Places API (New) provider.
 * Keeps the server API key on the server. Browser code only receives normalized places.
 */

const PLACES_API = 'https://places.googleapis.com/v1';

const LOCATION_FIELDS = 'id,displayName,formattedAddress,location,viewport';

const AUTOCOMPLETE_FIELDS = [
  'suggestions.placePrediction.placeId',
  'suggestions.placePrediction.text.text',
  'suggestions.placePrediction.structuredFormat.mainText.text',
  'suggestions.placePrediction.structuredFormat.secondaryText.text',
].join(',');

const NEARBY_FIELDS = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.priceLevel',
  'places.regularOpeningHours',
  'places.currentOpeningHours',
  'places.photos',
  'places.primaryTypeDisplayName',
  'places.editorialSummary',
  'places.googleMapsUri',
  'places.websiteUri',
  'places.nationalPhoneNumber',
  'places.outdoorSeating',
  'places.allowsDogs',
  'places.goodForGroups',
].join(',');

const DETAILS_FIELDS = [
  'id',
  'displayName',
  'formattedAddress',
  'location',
  'rating',
  'userRatingCount',
  'priceLevel',
  'regularOpeningHours',
  'currentOpeningHours',
  'photos',
  'nationalPhoneNumber',
  'internationalPhoneNumber',
  'websiteUri',
  'googleMapsUri',
  'primaryTypeDisplayName',
  'editorialSummary',
  'outdoorSeating',
  'allowsDogs',
  'goodForGroups',
  'reviews',
].join(',');

const PRICE_LEVELS = {
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

export class ProviderError extends Error {
  constructor(message, status = 502, code = 'provider_error', upstreamStatus = null) {
    super(message);
    this.name = 'ProviderError';
    this.status = status;
    this.code = code;
    this.upstreamStatus = upstreamStatus;
  }
}

export function hasGoogleKey() {
  return Boolean(process.env.GOOGLE_MAPS_API_KEY?.trim());
}

function getApiKey() {
  const key = process.env.GOOGLE_MAPS_API_KEY?.trim();
  if (!key) {
    throw new ProviderError('Google Maps is not configured on this server.', 503, 'not_configured');
  }
  return key;
}

function toProviderError(status, rawMessage = '') {
  const message = String(rawMessage).toLowerCase();

  if (status === 401 || message.includes('api key') || message.includes('api_key')) {
    return new ProviderError(
      'Google Maps rejected the API key. Check GOOGLE_MAPS_API_KEY on the server.',
      502,
      'invalid_key',
      status,
    );
  }

  if (status === 403) {
    return new ProviderError(
      'Google Maps refused the request. Make sure Places API (New) is enabled for this key.',
      502,
      'forbidden',
      status,
    );
  }

  if (status === 429) {
    return new ProviderError(
      'Google Maps is busy right now. Please try again in a moment.',
      503,
      'rate_limited',
      status,
    );
  }

  return new ProviderError(
    'Google Maps could not complete the request. Please try again.',
    502,
    'upstream_error',
    status,
  );
}

async function googleRequest(path, { method = 'GET', fieldMask, body } = {}) {
  const key = getApiKey();
  let response;

  try {
    response = await fetch(`${PLACES_API}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        ...(fieldMask ? { 'X-Goog-FieldMask': fieldMask } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    console.error('[google] network error:', error?.message || error);
    throw new ProviderError(
      'Could not reach Google Maps. Check the connection and try again.',
      502,
      'network_error',
    );
  }

  if (!response.ok) {
    let raw = '';
    try {
      raw = await response.text();
      raw = JSON.parse(raw)?.error?.message || raw;
    } catch {
      // Keep the raw text when the body is not JSON.
    }
    console.error(`[google] ${path} failed with ${response.status}: ${String(raw).slice(0, 400)}`);
    throw toProviderError(response.status, raw);
  }

  try {
    return await response.json();
  } catch {
    throw new ProviderError('Google Maps returned an unreadable response.', 502, 'bad_response');
  }
}

function roundRating(value) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
}

export function normalizeGooglePlace(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const photo = Array.isArray(raw.photos) ? raw.photos[0] : null;
  const level = PRICE_LEVELS[raw.priceLevel] || null;
  const currentOpen = raw.currentOpeningHours?.openNow;
  const regularOpen = raw.regularOpeningHours?.openNow;
  const openNow =
    typeof currentOpen === 'boolean' ? currentOpen : typeof regularOpen === 'boolean' ? regularOpen : null;

  const features = [];
  if (raw.outdoorSeating === true) features.push('Outdoor seating');
  if (raw.goodForGroups === true) features.push('Good for groups');
  if (raw.allowsDogs === true) features.push('Dog friendly');

  const lat = raw.location?.latitude;
  const lng = raw.location?.longitude;
  const hasLocation = typeof lat === 'number' && typeof lng === 'number';

  const reviews = Array.isArray(raw.reviews)
    ? raw.reviews
        .filter((review) => review?.text?.text)
        .slice(0, 3)
        .map((review) => ({
          author: review.authorAttribution?.displayName || 'Google user',
          rating: roundRating(review.rating),
          text: review.text.text,
          relativeTime: review.relativePublishTimeDescription || '',
        }))
    : [];

  return {
    id: raw.id || '',
    name: raw.displayName?.text || 'Untitled cafe',
    address: raw.formattedAddress || '',
    lat: hasLocation ? lat : null,
    lng: hasLocation ? lng : null,
    rating: roundRating(raw.rating),
    reviewCount: Number.isFinite(raw.userRatingCount) ? raw.userRatingCount : 0,
    priceLevel: level,
    priceLabel: level ? '$'.repeat(Math.min(level, 4)) : null,
    openNow,
    hours: raw.regularOpeningHours?.weekdayDescriptions || raw.currentOpeningHours?.weekdayDescriptions || [],
    photo: photo?.name
      ? `/api/photo?name=${encodeURIComponent(photo.name)}&w=900`
      : null,
    photoCredit: (photo?.authorAttributions || [])
      .map((author) => author?.displayName)
      .filter(Boolean)
      .join(', '),
    mapsUrl:
      raw.googleMapsUri ||
      (hasLocation
        ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}${raw.id ? `&query_place_id=${encodeURIComponent(raw.id)}` : ''}`
        : 'https://www.google.com/maps'),
    website: raw.websiteUri || null,
    phone: raw.nationalPhoneNumber || raw.internationalPhoneNumber || null,
    summary: raw.editorialSummary?.text || null,
    category: raw.primaryTypeDisplayName?.text || 'Coffee shop',
    features,
    reviews,
    isPreview: false,
  };
}

function toLocation(raw, source) {
  const lat = raw?.location?.latitude;
  const lng = raw?.location?.longitude;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;

  const label = raw.formattedAddress || raw.displayName?.text || 'Selected place';
  return {
    label,
    shortLabel: raw.displayName?.text || label.split(',')[0],
    lat,
    lng,
    source,
  };
}

export async function autocompleteLocations(input) {
  const data = await googleRequest('/places:autocomplete', {
    method: 'POST',
    fieldMask: AUTOCOMPLETE_FIELDS,
    body: { input, languageCode: 'en' },
  });

  return (data.suggestions || [])
    .map((suggestion) => suggestion.placePrediction)
    .filter(Boolean)
    .slice(0, 6)
    .map((prediction) => ({
      id: prediction.placeId,
      main: prediction.structuredFormat?.mainText?.text || prediction.text?.text || '',
      secondary: prediction.structuredFormat?.secondaryText?.text || '',
      label: prediction.text?.text || prediction.structuredFormat?.mainText?.text || '',
    }));
}

export async function resolveGoogleLocation({ query, placeId }) {
  if (placeId) {
    const raw = await googleRequest(`/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      fieldMask: LOCATION_FIELDS,
    });
    const location = toLocation(raw, 'autocomplete');
    if (!location) {
      throw new ProviderError("We couldn't find that place. Try another search.", 404, 'not_found');
    }
    return location;
  }

  const data = await googleRequest('/places:searchText', {
    method: 'POST',
    fieldMask: 'places.id,places.displayName,places.formattedAddress,places.location,places.viewport',
    body: { textQuery: query, maxResultCount: 1, languageCode: 'en' },
  });

  const raw = data.places?.[0];
  const location = raw ? toLocation(raw, 'search') : null;
  if (!location) {
    throw new ProviderError(
      "We couldn't find that place. Try a city, neighborhood or address.",
      404,
      'not_found',
    );
  }
  return location;
}

export async function searchGoogleNearby({ lat, lng, radius }) {
  const data = await googleRequest('/places:searchNearby', {
    method: 'POST',
    fieldMask: NEARBY_FIELDS,
    body: {
      includedTypes: ['cafe'],
      maxResultCount: 20,
      rankPreference: 'POPULARITY',
      locationRestriction: {
        circle: {
          center: { latitude: lat, longitude: lng },
          radius,
        },
      },
    },
  });

  return (data.places || [])
    .map(normalizeGooglePlace)
    .filter((place) => place && place.id && place.lat !== null && place.lng !== null);
}

export async function getGooglePlaceDetails(id) {
  try {
    const raw = await googleRequest(`/places/${encodeURIComponent(id)}?languageCode=en`, {
      fieldMask: DETAILS_FIELDS,
    });
    const place = normalizeGooglePlace(raw);
    if (!place) {
      throw new ProviderError('This cafe could not be found on Google Maps.', 404, 'not_found');
    }
    return place;
  } catch (error) {
    if (error instanceof ProviderError && error.upstreamStatus === 404) {
      throw new ProviderError('This cafe could not be found on Google Maps.', 404, 'not_found');
    }
    throw error;
  }
}

export async function getGooglePhoto(name, width) {
  const key = getApiKey();
  const safeName = String(name)
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');
  const url = `${PLACES_API}/${safeName}/media?key=${encodeURIComponent(key)}&maxWidthPx=${width}`;

  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  } catch (error) {
    console.error('[google] photo network error:', error?.message || error);
    throw new ProviderError('Could not load that photo from Google Maps.', 502, 'network_error');
  }

  if (!response.ok) {
    let raw = '';
    try {
      raw = await response.text();
    } catch {
      // Ignore unreadable error bodies.
    }
    console.error(`[google] photo failed with ${response.status}: ${String(raw).slice(0, 300)}`);
    throw toProviderError(response.status, raw);
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';
  if (!contentType.startsWith('image/')) {
    throw new ProviderError('Google Maps returned an invalid photo.', 502, 'bad_response');
  }

  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    contentType,
  };
}
