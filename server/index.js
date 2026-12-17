import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ProviderError,
  autocompleteLocations,
  getGooglePhoto,
  getGooglePlaceDetails,
  hasGoogleKey,
  resolveGoogleLocation,
  searchGoogleNearby,
} from './google.js';
import {
  PREVIEW_CITIES,
  getPreviewCitySummaries,
  getPreviewDetails,
  getPreviewNearby,
  previewSuggestions,
  resolvePreviewLocation,
  reversePreviewLocation,
} from './demo-data.js';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const isLive = () => hasGoogleKey();
const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

function readNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function defaultLocation() {
  const city = PREVIEW_CITIES[0];
  return {
    label: city.label,
    shortLabel: city.name,
    lat: city.lat,
    lng: city.lng,
    source: 'default',
  };
}

const previewOnlyMessage =
  'Preview data covers five cities: San Francisco, New York, Austin, London and Lisbon. Try one of those, or add a Google Maps API key for live search.';
const outsidePreviewMessage =
  'This location is outside the preview cities. Try San Francisco, New York, Austin, London or Lisbon, or add a Google Maps API key for live search.';

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mode: isLive() ? 'live' : 'preview', time: new Date().toISOString() });
});

app.get('/api/config', (req, res) => {
  res.json({
    mode: isLive() ? 'live' : 'preview',
    provider: isLive() ? 'Google Places API (New)' : 'Preview dataset',
    browserMapsKey: process.env.GOOGLE_MAPS_BROWSER_KEY?.trim() || null,
    featuredCities: getPreviewCitySummaries(),
    defaultLocation: defaultLocation(),
  });
});

app.get(
  '/api/locations/suggest',
  asyncRoute(async (req, res) => {
    const query = String(req.query.q || '').trim().slice(0, 120);
    if (query.length < 2) {
      return res.json({ suggestions: [] });
    }

    if (!isLive()) {
      return res.json({ suggestions: previewSuggestions(query) });
    }

    const suggestions = await autocompleteLocations(query);
    return res.json({ suggestions });
  }),
);

app.post(
  '/api/locations/resolve',
  asyncRoute(async (req, res) => {
    const body = req.body || {};
    const query = typeof body.query === 'string' ? body.query.trim().slice(0, 160) : '';
    const placeId = typeof body.placeId === 'string' ? body.placeId.trim().slice(0, 400) : '';

    if (!query && !placeId) {
      throw new ProviderError('Enter a city, neighborhood or address to search.', 400, 'bad_request');
    }

    if (!isLive()) {
      const location = resolvePreviewLocation({ query, placeId });
      if (!location) {
        throw new ProviderError(previewOnlyMessage, 404, 'not_in_preview');
      }
      return res.json({ location, mode: 'preview' });
    }

    const location = await resolveGoogleLocation({ query, placeId });
    return res.json({ location, mode: 'live' });
  }),
);

app.get(
  '/api/locations/reverse',
  asyncRoute(async (req, res) => {
    const lat = readNumber(req.query.lat);
    const lng = readNumber(req.query.lng);
    if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      throw new ProviderError('Location coordinates are not valid.', 400, 'bad_request');
    }

    if (!isLive()) {
      const location = reversePreviewLocation({ lat, lng });
      if (!location) {
        throw new ProviderError(outsidePreviewMessage, 422, 'outside_preview');
      }
      return res.json({ location, mode: 'preview' });
    }

    return res.json({
      location: { label: 'Your location', shortLabel: 'Near you', lat, lng, source: 'geolocation' },
      mode: 'live',
    });
  }),
);

app.get(
  '/api/places/nearby',
  asyncRoute(async (req, res) => {
    const lat = readNumber(req.query.lat);
    const lng = readNumber(req.query.lng);
    const rawRadius = readNumber(req.query.radius);
    const radius = Math.min(50000, Math.max(500, rawRadius ?? 5000));

    if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      throw new ProviderError('Location coordinates are not valid.', 400, 'bad_request');
    }

    if (!isLive()) {
      const places = getPreviewNearby({ lat, lng, radius });
      if (!places) {
        throw new ProviderError(outsidePreviewMessage, 422, 'outside_preview');
      }
      return res.json({ places, mode: 'preview', radius });
    }

    const places = await searchGoogleNearby({ lat, lng, radius });
    return res.json({ places, mode: 'live', radius });
  }),
);

app.get(
  '/api/places/:id/details',
  asyncRoute(async (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id || id.length > 400) {
      throw new ProviderError('Cafe id is not valid.', 400, 'bad_request');
    }

    if (!isLive()) {
      const place = getPreviewDetails(id);
      if (!place) {
        throw new ProviderError('This preview cafe could not be found.', 404, 'not_found');
      }
      return res.json({ place, mode: 'preview' });
    }

    const place = await getGooglePlaceDetails(id);
    return res.json({ place, mode: 'live' });
  }),
);

app.get(
  '/api/photo',
  asyncRoute(async (req, res) => {
    const name = String(req.query.name || '');
    const width = Math.min(1600, Math.max(200, readNumber(req.query.w) ?? 900));

    if (!/^places\/[^/]+\/photos\/[^/]+$/.test(name)) {
      throw new ProviderError('Photo name is not valid.', 400, 'bad_request');
    }
    if (!isLive()) {
      throw new ProviderError('Google Maps photos are not available in preview mode.', 503, 'not_configured');
    }

    const photo = await getGooglePhoto(name, width);
    res.setHeader('Content-Type', photo.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    res.setHeader('Content-Length', String(photo.buffer.length));
    res.send(photo.buffer);
  }),
);

app.use('/api', (req, res) => {
  res.status(404).json({ error: { code: 'not_found', message: 'That API route does not exist.' } });
});

const indexFile = path.join(distDir, 'index.html');
if (fs.existsSync(indexFile)) {
  app.use(
    express.static(distDir, {
      index: false,
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (/\.(jpe?g|png|webp|svg|woff2)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      },
    }),
  );

  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(indexFile);
  });
}

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const isProvider = err instanceof ProviderError;
  const statusCode = Number.isInteger(err?.status) ? err.status : 500;
  const status = isProvider ? statusCode : statusCode >= 400 && statusCode < 500 ? statusCode : 500;
  const code = isProvider ? err.code : status === 400 ? 'bad_request' : 'server_error';
  let message = isProvider
    ? err.message
    : status === 400
      ? 'The request could not be read. Please try again.'
      : 'Something went wrong on the server. Please try again.';

  if (!isProvider) {
    console.error('[server] Unexpected error:', err);
  }

  res.status(status).json({ error: { code, message } });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  const mode = isLive() ? 'live Google Places data' : 'preview data';
  console.log(`Brewly server is listening on http://localhost:${PORT} (${mode}).`);
  if (isLive()) {
    console.log(
      process.env.GOOGLE_MAPS_BROWSER_KEY?.trim()
        ? 'Interactive Google map: enabled.'
        : 'Interactive Google map: not configured (illustrated map will be used).',
    );
  }
  if (!fs.existsSync(indexFile)) {
    console.log('No production build yet. Use "npm run dev" for development, or "npm run build" then "npm start".');
  }
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
