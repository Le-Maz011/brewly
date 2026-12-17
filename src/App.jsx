import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  Coffee,
  Heart,
  Info,
  RefreshCw,
  Star,
} from 'lucide-react';

import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import CafeCard from './components/CafeCard.jsx';
import MapPanel from './components/MapPanel.jsx';
import DetailDrawer from './components/DetailDrawer.jsx';
import Toast from './components/Toast.jsx';
import Logo from './components/Logo.jsx';
import { fetchNearby, getConfig, resolveLocation, reverseLocation } from './lib/api.js';
import {
  formatRadius,
  getDefaultUnit,
  haversineMeters,
  prefersReducedMotion,
} from './lib/format.js';
import { useStoredState } from './hooks/useStoredState.js';

const EMPTY_FILTERS = { openNow: false, topRated: false, outdoor: false };

function isValidLocation(value) {
  return Boolean(
    value &&
      typeof value.label === 'string' &&
      typeof value.shortLabel === 'string' &&
      typeof value.lat === 'number' &&
      Number.isFinite(value.lat) &&
      typeof value.lng === 'number' &&
      Number.isFinite(value.lng),
  );
}

export default function App() {
  const [config, setConfig] = useState(null);
  const [configError, setConfigError] = useState(null);
  const [configAttempt, setConfigAttempt] = useState(0);

  const [location, setLocation] = useStoredState('brewly:location', null);
  const [radius, setRadius] = useStoredState('brewly:radius', 5000);
  const [unit, setUnit] = useStoredState('brewly:unit', getDefaultUnit);
  const [saved, setSaved] = useStoredState('brewly:saved', []);

  const [tab, setTab] = useState('discover');
  const [sortBy, setSortBy] = useState('recommended');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState(null);

  const workspaceRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    setConfigError(null);
    getConfig({ signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setConfig(data);
      })
      .catch((requestError) => {
        if (requestError?.name === 'AbortError') return;
        setConfigError(requestError?.message || 'Could not load Brewly.');
      });
    return () => controller.abort();
  }, [configAttempt]);

  const validLocation = isValidLocation(location);
  const activeLocation = useMemo(
    () => (validLocation ? location : config?.defaultLocation || null),
    [validLocation, location, config],
  );
  const mode = config?.mode || 'preview';
  const clampedRadius = Math.min(15000, Math.max(1000, Number.isFinite(Number(radius)) ? Number(radius) : 5000));
  const savedItems = useMemo(
    () => (Array.isArray(saved) ? saved.filter((item) => item && typeof item.id === 'string') : []),
    [saved],
  );

  useEffect(() => {
    if (config && !validLocation) {
      setLocation(config.defaultLocation);
    }
  }, [config, validLocation, location, setLocation]);

  useEffect(() => {
    if (!config || !activeLocation || tab !== 'discover') return undefined;

    const controller = new AbortController();
    let timer = null;
    setStatus('loading');
    setError(null);

    timer = window.setTimeout(() => {
      fetchNearby(
        { lat: activeLocation.lat, lng: activeLocation.lng, radius: clampedRadius },
        { signal: controller.signal },
      )
        .then((data) => {
          if (controller.signal.aborted) return;
          setPlaces(Array.isArray(data.places) ? data.places : []);
          setStatus('success');
        })
        .catch((requestError) => {
          if (requestError?.name === 'AbortError') return;
          setPlaces([]);
          setError(requestError?.message || 'Something went wrong while searching.');
          setStatus('error');
        });
    }, 200);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [config, activeLocation, clampedRadius, tab, refreshKey]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const scrollToWorkspace = useCallback(() => {
    window.requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }, []);

  const discoverPlaces = useMemo(
    () =>
      places.map((place) => ({
        ...place,
        distanceMeters: haversineMeters(activeLocation, place),
      })),
    [places, activeLocation],
  );

  const savedView = useMemo(
    () =>
      savedItems.map((place) => ({
        ...place,
        distanceMeters: haversineMeters(activeLocation, place),
      })),
    [savedItems, activeLocation],
  );

  const hasActiveFilters = Boolean(filters.openNow || filters.topRated || filters.outdoor);

  const visiblePlaces = useMemo(() => {
    let list = discoverPlaces.filter(
      (place) => place.distanceMeters == null || place.distanceMeters <= clampedRadius + 30,
    );

    if (filters.openNow) list = list.filter((place) => place.openNow === true);
    if (filters.topRated) list = list.filter((place) => typeof place.rating === 'number' && place.rating >= 4.5);
    if (filters.outdoor) {
      list = list.filter(
        (place) => Array.isArray(place.features) && place.features.includes('Outdoor seating'),
      );
    }

    const sorted = [...list];
    if (sortBy === 'distance') {
      sorted.sort((a, b) => (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity));
    } else if (sortBy === 'rating') {
      sorted.sort(
        (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviewCount ?? 0) - (a.reviewCount ?? 0),
      );
    } else if (sortBy === 'reviews') {
      sorted.sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0));
    }
    return sorted;
  }, [discoverPlaces, clampedRadius, filters, sortBy]);

  const listPlaces = tab === 'saved' ? savedView : visiblePlaces;
  const listLoading = tab === 'discover' && status === 'loading';

  const selectedPlace = useMemo(() => {
    if (!selectedId) return null;
    return (
      discoverPlaces.find((place) => place.id === selectedId) ||
      savedView.find((place) => place.id === selectedId) ||
      null
    );
  }, [selectedId, discoverPlaces, savedView]);

  const mapEmptyState = useMemo(() => {
    if (tab === 'saved') {
      return {
        title: 'No saved cafes yet',
        hint: 'Tap the heart on any cafe to keep it here.',
      };
    }
    if (status === 'error') {
      return { title: 'Cafes are out of reach', hint: 'Check your connection and try refreshing.' };
    }
    if (hasActiveFilters) {
      return {
        title: 'No cafes match these filters',
        hint: 'Turn one off or try a wider radius.',
      };
    }
    return { title: 'No cafes found nearby', hint: 'Try a larger radius or a different area.' };
  }, [tab, status, hasActiveFilters]);

  const handleResolve = useCallback(
    async ({ query, placeId }) => {
      const data = await resolveLocation({ query, placeId });
      setLocation(data.location);
      setTab('discover');
      setSelectedId(null);
      setFilters(EMPTY_FILTERS);
      scrollToWorkspace();
      return data.location;
    },
    [scrollToWorkspace, setLocation],
  );

  const handlePickCity = useCallback(
    async (city) => {
      try {
        await handleResolve({ query: city.label });
      } catch (requestError) {
        showToast(requestError?.message || `Could not search ${city.name}. Please try again.`);
      }
    },
    [handleResolve, showToast],
  );

  const handleUseMyLocation = useCallback(async () => {
    if (!('geolocation' in navigator)) {
      throw new Error("Your browser doesn't support location access. Search for a city instead.");
    }

    const position = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      });
    }).catch((geoError) => {
      let message = "We couldn't get your location. Try searching for a city instead.";
      if (geoError?.code === 1) {
        message = 'Location access is off. Allow location access in your browser, or search for a city instead.';
      } else if (geoError?.code === 2) {
        message = "Your location isn't available right now. Try searching for a city instead.";
      } else if (geoError?.code === 3) {
        message = 'Location request timed out. Try again, or search for a city.';
      }
      throw new Error(message);
    });

    const data = await reverseLocation({
      lat: position.coords.latitude,
      lng: position.coords.longitude,
    });
    setLocation(data.location);
    setTab('discover');
    setSelectedId(null);
    setFilters(EMPTY_FILTERS);
    scrollToWorkspace();
    return data.location;
  }, [scrollToWorkspace, setLocation]);

  const handleSelectTab = useCallback(
    (nextTab) => {
      setTab(nextTab);
      setSelectedId(null);
      scrollToWorkspace();
    },
    [scrollToWorkspace],
  );

  const handleSelectPlace = useCallback((place) => {
    setSelectedId(place.id);
  }, []);

  const closeDrawer = useCallback(() => setSelectedId(null), []);

  const handleToggleSave = useCallback(
    (place) => {
      if (!place?.id) return;
      const exists = savedItems.some((item) => item.id === place.id);
      if (exists) {
        setSaved((previous) =>
          (Array.isArray(previous) ? previous : []).filter((item) => item.id !== place.id),
        );
        showToast('Removed from your saved cafes');
        if (tab === 'saved') setSelectedId(null);
      } else {
        setSaved((previous) => [
          place,
          ...(Array.isArray(previous) ? previous : []).filter((item) => item.id !== place.id),
        ]);
        showToast('Saved to your shortlist');
      }
    },
    [savedItems, setSaved, showToast, tab],
  );

  const toggleFilter = useCallback((key) => {
    setFilters((previous) => ({ ...previous, [key]: !previous[key] }));
  }, []);

  if (!config) {
    return (
      <div className="app-gate">
        <div className="gate-card">
          <Logo />
          {configError ? (
            <>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                Coffee, found.
              </p>
              <h1>We couldn’t open Brewly.</h1>
              <p className="gate-copy">{configError}</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setConfigError(null);
                  setConfigAttempt((attempt) => attempt + 1);
                }}
              >
                <RefreshCw size={16} aria-hidden="true" />
                Try again
              </button>
            </>
          ) : (
            <div className="gate-loading" role="status">
              <span className="bean-loader" aria-hidden="true" />
              <p>Warming the cups…</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const locationLabel = activeLocation?.label || 'your area';
  const featuredCities = config.featuredCities || [];
  const locationKey = `${activeLocation?.lat ?? ''},${activeLocation?.lng ?? ''}`;

  return (
    <div className="app" id="top">
      <a className="skip-link" href="#discover">
        Skip to cafe results
      </a>

      <Header
        mode={mode}
        tab={tab}
        onSelectTab={handleSelectTab}
        savedCount={savedItems.length}
        location={activeLocation}
      />

      <main>
        <Hero
          mode={mode}
          cities={featuredCities}
          onResolve={handleResolve}
          onUseMyLocation={handleUseMyLocation}
          onPickCity={handlePickCity}
          locationKey={locationKey}
        />

        <section className="workspace-section" id="discover" aria-label="Cafe finder">
          <div className="container">
            <div className="workspace" ref={workspaceRef}>
              <div className="controls">
                <div className="controls-head">
                  <div>
                    <p className={`section-kicker section-kicker--${tab === 'discover' ? mode : 'saved'}`}>
                      <span
                        className={`status-dot ${
                          tab === 'saved'
                            ? 'status-dot--saved'
                            : mode === 'live'
                              ? 'status-dot--live'
                              : 'status-dot--preview'
                        }`}
                        aria-hidden="true"
                      />
                      {tab === 'saved'
                        ? 'Your shortlist'
                        : mode === 'live'
                          ? 'Live from Google Maps'
                          : 'Preview collection'}
                    </p>
                    <h2>
                      {tab === 'saved' ? (
                        'Saved cafes'
                      ) : (
                        <>
                          Cafes near <span>{activeLocation?.shortLabel || 'you'}</span>
                        </>
                      )}
                    </h2>
                    {tab === 'discover' && activeLocation && (
                      <p className="controls-sub">{locationLabel}</p>
                    )}
                  </div>

                  {tab === 'discover' && (
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setRefreshKey((key) => key + 1)}
                      aria-label="Refresh cafe results"
                      title="Refresh results"
                    >
                      <RefreshCw
                        size={17}
                        className={status === 'loading' ? 'spin' : ''}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                {tab === 'discover' ? (
                  <>
                    <div className="controls-meta">
                      <p className="result-count" aria-live="polite">
                        {status === 'loading' ? (
                          'Finding cafes…'
                        ) : status === 'error' ? (
                          'Search paused'
                        ) : (
                          <>
                            <strong>{visiblePlaces.length}</strong>{' '}
                            {visiblePlaces.length === 1 ? 'cafe' : 'cafes'} within{' '}
                            {formatRadius(clampedRadius, unit)}
                          </>
                        )}
                      </p>

                      <div className="controls-tools">
                        <button
                          type="button"
                          className="unit-btn"
                          onClick={() => setUnit(unit === 'mi' ? 'km' : 'mi')}
                          aria-label={`Distance unit is ${unit === 'mi' ? 'miles' : 'kilometers'}. Switch unit`}
                          title={`Switch to ${unit === 'mi' ? 'kilometers' : 'miles'}`}
                        >
                          {unit}
                        </button>
                        <label className="sort-control">
                          <span className="sr-only">Sort cafes</span>
                          <select
                            value={sortBy}
                            onChange={(event) => setSortBy(event.target.value)}
                            aria-label="Sort cafes"
                          >
                            <option value="recommended">Recommended</option>
                            <option value="rating">Top rated</option>
                            <option value="distance">Nearest</option>
                            <option value="reviews">Most reviewed</option>
                          </select>
                          <ChevronDown size={14} aria-hidden="true" />
                        </label>
                      </div>
                    </div>

                    <div className="filter-row" role="group" aria-label="Filter cafes">
                      <button
                        type="button"
                        className={`chip ${filters.openNow ? 'is-active' : ''}`}
                        aria-pressed={filters.openNow}
                        onClick={() => toggleFilter('openNow')}
                      >
                        Open now
                      </button>
                      <button
                        type="button"
                        className={`chip ${filters.topRated ? 'is-active' : ''}`}
                        aria-pressed={filters.topRated}
                        onClick={() => toggleFilter('topRated')}
                      >
                        <Star size={13} aria-hidden="true" />
                        Top rated
                      </button>
                      <button
                        type="button"
                        className={`chip ${filters.outdoor ? 'is-active' : ''}`}
                        aria-pressed={filters.outdoor}
                        onClick={() => toggleFilter('outdoor')}
                      >
                        Outdoor seating
                      </button>
                    </div>

                    <div className="radius-row">
                      <label htmlFor="radius-range">Search radius</label>
                      <input
                        id="radius-range"
                        className="radius-slider"
                        type="range"
                        min="1000"
                        max="15000"
                        step="1000"
                        value={clampedRadius}
                        onChange={(event) => setRadius(Number(event.target.value))}
                        aria-valuetext={`Within ${formatRadius(clampedRadius, unit)}`}
                      />
                      <output htmlFor="radius-range" className="radius-output">
                        {formatRadius(clampedRadius, unit)}
                      </output>
                    </div>

                    {mode === 'preview' && (
                      <p className="preview-note">
                        <Info size={15} aria-hidden="true" />
                        <span>
                          You’re browsing sample cafes in five cities. Add a Google Maps API key for live
                          results.
                        </span>
                      </p>
                    )}
                  </>
                ) : (
                  <div className="controls-meta">
                    <p className="result-count">
                      {savedView.length === 0
                        ? 'Your saved cafes will stay here.'
                        : `${savedView.length} ${savedView.length === 1 ? 'place' : 'places'} saved`}
                    </p>
                  </div>
                )}
              </div>

              <div className="map-wrap">
                <MapPanel
                  places={tab === 'saved' ? savedView : visiblePlaces}
                  selectedId={selectedPlace ? selectedId : null}
                  onSelect={handleSelectPlace}
                  center={activeLocation || config.defaultLocation}
                  browserMapsKey={config.browserMapsKey}
                  mode={mode}
                  loading={tab === 'discover' && status === 'loading'}
                  emptyState={mapEmptyState}
                  includeCenter={tab === 'discover'}
                />
              </div>

              <div className="results" aria-busy={listLoading}>
                {tab === 'discover' && status === 'error' ? (
                  <div className="state-card state-card--error" role="alert">
                    <span className="state-icon" aria-hidden="true">
                      <AlertCircle size={22} />
                    </span>
                    <h3>We couldn’t load cafes</h3>
                    <p>{error || 'Something went wrong while searching.'}</p>
                    <button
                      type="button"
                      className="btn btn--primary btn--small"
                      onClick={() => setRefreshKey((key) => key + 1)}
                    >
                      <RefreshCw size={15} aria-hidden="true" />
                      Try again
                    </button>
                  </div>
                ) : listLoading ? (
                  <div className="skeleton-list" role="status" aria-label="Loading cafes">
                    {[0, 1, 2, 3].map((item) => (
                      <div className="skeleton-card" key={item}>
                        <span className="skeleton skeleton--photo" />
                        <div className="skeleton-copy">
                          <span className="skeleton skeleton--line skeleton--short" />
                          <span className="skeleton skeleton--line" />
                          <span className="skeleton skeleton--line skeleton--medium" />
                          <span className="skeleton skeleton--line skeleton--short" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : listPlaces.length > 0 ? (
                  <div className="card-list">
                    {listPlaces.map((place, index) => (
                      <CafeCard
                        key={place.id}
                        place={place}
                        index={index}
                        selected={selectedId === place.id}
                        saved={savedItems.some((item) => item.id === place.id)}
                        unit={unit}
                        onSelect={handleSelectPlace}
                        onToggleSave={handleToggleSave}
                      />
                    ))}
                  </div>
                ) : tab === 'saved' ? (
                  <div className="state-card">
                    <span className="state-icon" aria-hidden="true">
                      <Heart size={22} />
                    </span>
                    <h3>No saved cafes yet</h3>
                    <p>Tap the heart on a cafe you like, and it will wait for you here.</p>
                    <button
                      type="button"
                      className="btn btn--ghost btn--small"
                      onClick={() => handleSelectTab('discover')}
                    >
                      Discover cafes
                    </button>
                  </div>
                ) : (
                  <div className="state-card">
                    <span className="state-icon" aria-hidden="true">
                      <Coffee size={22} />
                    </span>
                    <h3>{hasActiveFilters ? 'No cafes match these filters' : 'No cafes found nearby'}</h3>
                    <p>
                      {hasActiveFilters
                        ? 'Try turning a filter off or widening your search radius.'
                        : 'Try a wider radius or search another neighborhood.'}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--small"
                        onClick={() => setFilters(EMPTY_FILTERS)}
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}

                {tab === 'discover' && status === 'success' && listPlaces.length > 0 && (
                  <p className="results-end">
                    {mode === 'live'
                      ? 'Live results from Google Maps. Hours and ratings can change.'
                      : 'Sample cafes for preview. Connect Google Maps for live results.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <Logo />
            <p>Less scrolling. More sipping.</p>
          </div>
          <p className="footer-note">
            {mode === 'live'
              ? 'Cafe data and photos come from Google Maps. Ratings and hours can change, so check with the cafe before you go.'
              : 'You’re viewing sample cafes in preview mode. Add a Google Maps API key to switch Brewly to live results.'}
          </p>
          <p className="footer-copy">© {new Date().getFullYear()} Brewly</p>
        </div>
      </footer>

      {selectedPlace && (
        <DetailDrawer
          place={selectedPlace}
          isSaved={savedItems.some((item) => item.id === selectedPlace.id)}
          onClose={closeDrawer}
          onToggleSave={handleToggleSave}
          unit={unit}
        />
      )}

      <Toast message={toast} />
    </div>
  );
}
