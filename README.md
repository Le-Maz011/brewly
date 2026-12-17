# Brewly

**Find your next favorite cup.** Brewly is a warm, full-stack cafe finder built with JavaScript, React, Vite and Node.js. It connects to live cafe data from the Google Places API (New) and presents it on an interactive map, with filters, a saved shortlist and rich cafe details.

![Brewly desktop overview](docs/preview-desktop.webp)

## Screenshots

| Search, filters and map | Cafe details |
| --- | --- |
| ![Cafe search results with filters and map](docs/preview-results.webp) | ![Cafe detail panel](docs/preview-drawer.webp) |
| **Saved shortlist** | **Mobile views** |
| ![Saved cafes shortlist](docs/preview-saved.webp) | ![Brewly on mobile](docs/preview-mobile-pair.webp) |

The included demo runs with clearly labeled sample cafes in five cities. Add a Google Places API key to switch the same interface to live results.

## Highlights

- **Google Maps live mode** — connect a Google Places API (New) key to show nearby cafes with ratings, review counts, price levels, current open status, weekly hours, photos, addresses, phone numbers and websites.
- **No-key preview mode** — without a key, Brewly runs with clearly labeled sample cafes in San Francisco, New York, Austin, London and Lisbon.
- **Search that understands places** — autocomplete for cities, neighborhoods and addresses, plus a "Use my location" button.
- **Useful filters** — open now, top rated (4.5+) and outdoor seating, with a search radius from 1 to 15 km (shown in miles or kilometers).
- **Flexible sorting** — recommended, top rated, nearest or most reviewed.
- **Interactive map** — numbered pins match the result cards. Brewly uses Google Maps when a browser key is set, and a styled illustrated map otherwise.
- **Rich detail panel** — large photo, summary, feature chips, weekly hours with today highlighted, a review highlight, directions, website and call actions.
- **Saved cafes** — keep a shortlist in the browser. Your location, radius, unit and saved places persist between visits.
- **Polished responsive design** — works from small phones to wide desktops, with keyboard support, focus handling and reduced-motion support.

## Quick start

Requires **Node.js 20.19+** (or 22.12+).

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API server runs on port `3000` and Vite proxies `/api` requests to it.

For a production-style run:

```bash
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000).

No keys are needed to explore the app. Until Google Maps is connected, Brewly uses its **preview dataset** and says so in the interface.

## Connect Google Maps (live data)

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Enable **Places API (New)**. For the interactive Google map, also enable **Maps JavaScript API**.
3. Make sure billing is enabled on the project. Google requires a payment method, even if your use stays inside the free monthly call limits. Usage beyond those limits is charged at Google's current rates.
4. Create a server API key and restrict it to **Places API (New)**.
5. Copy `.env.example` to `.env` and set `GOOGLE_MAPS_API_KEY` to that key.
6. Optional: create a separate browser key restricted to **Maps JavaScript API** and your website domains, then set `GOOGLE_MAPS_BROWSER_KEY` to it.
7. Restart the server. The header and results panel will now show **Google Maps live**.

Useful notes:

- Keep `GOOGLE_MAPS_API_KEY` on the server. It is never sent to the browser. Brewly also proxies Google photos, so the server key stays private.
- `GOOGLE_MAPS_BROWSER_KEY` is optional. Without it, live results still work and Brewly shows the illustrated map with accurate, clickable pins.
- If Google rejects a key, the app shows a clear error with a retry button. Check the server log for the specific Google message.
- Never commit `.env` or real keys. `.gitignore` already excludes them.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GOOGLE_MAPS_API_KEY` | For live results | Server-side key for Google Places API (New). |
| `GOOGLE_MAPS_BROWSER_KEY` | Optional | Browser key for the interactive Google map (Maps JavaScript API). |
| `PORT` | Optional | Node server port. Defaults to `3000`. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the API server and Vite dev server together. Open `http://localhost:5173`. |
| `npm run build` | Builds the production site into `dist/`. |
| `npm start` | Serves the API and the production build from `dist/` on port `3000`. |
| `npm run check` | Syntax-checks the server files. |
| `npm run preview` | Serves the Vite build locally for a quick preview. |

## How it works

- The **browser** only talks to Brewly's own `/api` routes.
- The **Node server** talks to Google Places API (New), normalizes responses into one shape and keeps the server key private.
- The same normalized shape is used by the **preview provider**, so every screen works the same in both modes.

### API routes

| Route | Purpose |
| --- | --- |
| `GET /api/config` | Public configuration: data mode, featured cities, default location and optional browser map key. |
| `GET /api/locations/suggest?q=` | Location autocomplete. |
| `POST /api/locations/resolve` | Resolve a typed query or a selected place ID to coordinates. |
| `GET /api/locations/reverse?lat=&lng=` | Turn browser coordinates into a search location. |
| `GET /api/places/nearby?lat=&lng=&radius=` | Nearby cafe search (up to 20 places). |
| `GET /api/places/:id/details` | Full details for one cafe, including reviews. |
| `GET /api/photo?name=&w=` | Proxies a Google place photo, so image URLs never expose the server key. |
| `GET /api/health` | Health check and current mode. |

### Google APIs used

- **Places API (New):** `places:searchNearby`, `places:searchText`, `places:autocomplete`, place details and place photos.
- **Maps JavaScript API:** optional interactive map.

When live mode is enabled, cafe data, ratings, hours and photos are supplied by Google Maps. Ratings and hours can change, so check with a cafe before you go. In preview mode, all cafes, reviews and hours are sample content.

## Project structure

```text
brewly/
├── docs/                    # README screenshots
├── public/
│   ├── favicon.svg
│   └── images/              # Optimized hero and preview cafe photos
├── server/
│   ├── index.js             # Express API, static hosting and error handling
│   ├── google.js            # Google Places API (New) provider
│   └── demo-data.js         # Preview dataset for five cities
├── src/
│   ├── components/          # Header, Hero, SearchBar, CafeCard, MapPanel, DetailDrawer, Toast, Logo
│   ├── hooks/useStoredState.js
│   ├── lib/                 # API client and formatting helpers
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Preview data

The preview dataset is for demonstration only. Its cafes, reviews and hours are sample content, not real businesses. It covers:

- San Francisco, CA
- New York, NY
- Austin, TX
- London, UK
- Lisbon, Portugal

Searching for any other place in preview mode gives a clear message explaining how to try a preview city. "Use my location" works inside the preview cities; outside them, it asks you to pick a city or connect Google Maps.

## Good to know

- Nearby Search returns up to 20 places per search. Filters run on those results.
- Price level, open status and features such as outdoor seating depend on what Google returns for each cafe.
- Saved cafes live in this browser's local storage. Clearing site data removes them.
- The map fits all current pins; in the illustrated map, pins are gently fanned out when they would overlap and are labelled as approximate.
- The preview photos are original, generated images bundled with the project. Live photos are loaded through the Brewly photo proxy.
