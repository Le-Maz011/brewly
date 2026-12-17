import { useEffect, useMemo, useRef, useState } from 'react';
import { LoaderCircle, MapPin, Star } from 'lucide-react';
import { formatRating } from '../lib/format.js';

let googleMapsPromise = null;

function loadGoogleMaps(key) {
  if (typeof window === 'undefined') return Promise.reject(new Error('No browser available.'));
  if (window.google?.maps?.Map) return Promise.resolve(window.google.maps);
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    let settled = false;

    const finish = (error) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (error) {
        script.remove();
        googleMapsPromise = null;
        reject(error);
      } else if (window.google?.maps?.Map) {
        resolve(window.google.maps);
      } else {
        googleMapsPromise = null;
        reject(new Error('Google Maps did not start.'));
      }
    };

    const timer = window.setTimeout(() => finish(new Error('Google Maps took too long to load.')), 12000);
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () => finish(null);
    script.onerror = () => finish(new Error('Google Maps failed to load.'));
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#EFE8DA' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6F645A' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#F6F0E6' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#CBD8BE' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry', stylers: [{ color: '#EAE2D3' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFDF8' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#FBF7EF' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#F1DFC8' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#C5D8DB' }] },
];

function markerIcon(index, selected) {
  const color = selected ? '#C65F37' : '#2B211B';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="21" r="18" fill="${color}" stroke="#FFFDF9" stroke-width="3"/><path d="M17 35 L24 46 L31 35 Z" fill="${color}"/><text x="24" y="26" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#FFFDF9">${index}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function validPlace(place) {
  return typeof place?.lat === 'number' && typeof place?.lng === 'number' && Number.isFinite(place.lat) && Number.isFinite(place.lng);
}

function IllustratedMap({ places, selectedId, onSelect }) {
  const project = useMemo(() => {
    const located = places.filter(validPlace);
    if (!located.length) return () => ({ x: 50, y: 50 });

    const lats = located.map((place) => place.lat);
    const lngs = located.map((place) => place.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const latSpan = Math.max(maxLat - minLat, 0.018);
    const lngSpan = Math.max(maxLng - minLng, 0.026);
    const latPad = Math.max(latSpan * 0.22, 0.004);
    const lngPad = Math.max(lngSpan * 0.22, 0.005);
    const lowLat = (minLat + maxLat) / 2 - latSpan / 2 - latPad;
    const highLat = (minLat + maxLat) / 2 + latSpan / 2 + latPad;
    const lowLng = (minLng + maxLng) / 2 - lngSpan / 2 - lngPad;
    const highLng = (minLng + maxLng) / 2 + lngSpan / 2 + lngPad;

    const clampX = (value) => Math.min(84, Math.max(16, value));
    const clampY = (value) => Math.min(84, Math.max(19, value));

    // Start from real relative positions, then gently fan out pins that would overlap.
    const points = located.map((place) => ({
      id: place.id,
      x: clampX(16 + 68 * ((place.lng - lowLng) / (highLng - lowLng))),
      y: clampY(20 + 62 * ((highLat - place.lat) / (highLat - lowLat))),
    }));
    const minSeparation = points.length > 12 ? 7.2 : points.length > 7 ? 8.6 : 9.8;

    for (let pass = 0; pass < 120; pass += 1) {
      let moved = false;
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const a = points[i];
          const b = points[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let distance = Math.hypot(dx, dy);
          if (distance >= minSeparation) continue;
          if (distance < 0.001) {
            dx = i % 2 === 0 ? 0.1 : -0.1;
            dy = j % 2 === 0 ? 0.1 : -0.1;
            distance = Math.hypot(dx, dy);
          }
          const push = (minSeparation - distance) / 2 + 0.05;
          const ux = dx / distance;
          const uy = dy / distance;
          a.x = clampX(a.x - ux * push);
          a.y = clampY(a.y - uy * push);
          b.x = clampX(b.x + ux * push);
          b.y = clampY(b.y + uy * push);
          moved = true;
        }
      }
      if (!moved) break;
    }

    const byId = new Map(points.map((point) => [point.id, point]));
    return (place) => byId.get(place.id) || { x: 50, y: 50 };
  }, [places]);

  return (
    <div className="illustrated-map">
      <svg
        className="map-art"
        viewBox="0 0 800 760"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <pattern id="brewly-blocks" width="80" height="76" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
            <rect x="8" y="8" width="27" height="24" rx="5" fill="#E2D9C8" opacity="0.8" />
            <rect x="43" y="8" width="28" height="24" rx="5" fill="#E2D9C8" opacity="0.55" />
            <rect x="8" y="40" width="27" height="27" rx="5" fill="#E2D9C8" opacity="0.6" />
            <rect x="43" y="40" width="28" height="27" rx="5" fill="#E2D9C8" opacity="0.8" />
          </pattern>
        </defs>

        <rect width="800" height="760" fill="#ECE6D9" />
        <rect width="800" height="760" fill="url(#brewly-blocks)" opacity="0.65" />

        <path d="M-20 500 C80 450 180 480 230 560 C270 630 180 720 80 760 L-20 760 Z" fill="#C9D8BD" opacity="0.9" />
        <path d="M560 60 C640 20 740 40 820 110 L820 230 C740 250 650 210 600 150 C570 115 540 80 560 60Z" fill="#CDDAC2" opacity="0.85" />
        <ellipse cx="395" cy="685" rx="64" ry="36" fill="#CDDAC2" opacity="0.9" />

        <path
          d="M820 430 C700 400 650 470 560 500 C470 530 440 610 330 650 C250 680 170 690 60 770 L-10 770"
          fill="none"
          stroke="#C7DBDD"
          strokeWidth="74"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M820 430 C700 400 650 470 560 500 C470 530 440 610 330 650 C250 680 170 690 60 770"
          fill="none"
          stroke="#E1ECEC"
          strokeWidth="26"
          strokeLinecap="round"
          opacity="0.55"
        />

        <g stroke="#F8F3E9" fill="none" strokeLinecap="round">
          <path d="M0 120 L800 40" strokeWidth="10" />
          <path d="M0 250 L800 170" strokeWidth="8" />
          <path d="M0 438 L800 365" strokeWidth="9" />
          <path d="M70 0 L280 760" strokeWidth="10" />
          <path d="M530 0 L700 760" strokeWidth="8" />
          <path d="M680 0 L820 400" strokeWidth="8" />
          <path d="M620 0 L510 760" strokeWidth="7" />
        </g>

        <g stroke="#FFFDF8" fill="none" strokeLinecap="round">
          <path d="M-10 332 C200 300 420 310 810 240" strokeWidth="22" strokeOpacity="0.7" />
          <path d="M290 -10 C330 220 400 480 500 780" strokeWidth="20" strokeOpacity="0.65" />
        </g>
        <g stroke="#D8CDBB" strokeWidth="1.5" strokeDasharray="3 12" fill="none" opacity="0.55">
          <path d="M-10 332 C200 300 420 310 810 240" />
          <path d="M290 -10 C330 220 400 480 500 780" />
        </g>

        <g fontFamily="'DM Sans', sans-serif" fontSize="10.5" fontWeight="600" letterSpacing="2.4" fill="#8A7C6D" opacity="0.75">
          <text x="78" y="97">NORTH GARDENS</text>
          <text x="590" y="318" transform="rotate(-7 590 318)">MARKET QUARTER</text>
          <text x="102" y="706">THE COMMON</text>
          <text x="574" y="700">RIVERSIDE</text>
          <text x="350" y="200" transform="rotate(-6 350 200)">OLD TOWN</text>
        </g>

        <g transform="translate(744 636)" opacity="0.75">
          <circle r="18" fill="#FFFDF9" opacity="0.85" />
          <path d="M0 -11 L4 2 L0 0 L-4 2 Z" fill="#2B211B" />
          <text x="0" y="-22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2B211B" fontFamily="'DM Sans', sans-serif">
            N
          </text>
        </g>
      </svg>

      <div className="map-markers">
        {places.filter(validPlace).map((place, index) => {
          const { x, y } = project(place);
          const selected = place.id === selectedId;
          const openLabel = place.openNow === true ? 'Open now' : place.openNow === false ? 'Closed' : 'Hours vary';
          return (
            <button
              key={place.id}
              type="button"
              className={`map-pin ${selected ? 'is-selected' : ''} ${y < 32 ? 'is-north' : ''}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              onClick={() => onSelect(place)}
              aria-label={`${place.name} — ${openLabel}`}
              aria-pressed={selected}
            >
              <span className="map-pin-tooltip" aria-hidden="true">
                <strong>{place.name}</strong>
                <span>
                  <Star size={11} fill="currentColor" aria-hidden="true" />
                  {place.rating != null ? formatRating(place.rating) : 'New'} · {openLabel}
                </span>
              </span>
              <span className="map-pin-bubble" aria-hidden="true">
                {index + 1}
              </span>
              <span className="map-pin-tail" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function MapPanel({
  places,
  selectedId,
  onSelect,
  center,
  browserMapsKey,
  mode,
  loading,
  emptyState,
  includeCenter = true,
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const [googleStatus, setGoogleStatus] = useState('idle');

  useEffect(() => {
    let cancelled = false;
    if (!browserMapsKey) {
      setGoogleStatus('idle');
      return undefined;
    }

    setGoogleStatus('loading');
    loadGoogleMaps(browserMapsKey)
      .then(() => {
        if (!cancelled) setGoogleStatus('ready');
      })
      .catch((error) => {
        console.warn('[brewly] Using the illustrated map:', error?.message || error);
        if (!cancelled) setGoogleStatus('failed');
      });

    return () => {
      cancelled = true;
    };
  }, [browserMapsKey]);

  useEffect(() => {
    if (googleStatus !== 'ready' || !mapRef.current || !window.google?.maps?.Map) return undefined;

    const map = new window.google.maps.Map(mapRef.current, {
      center: { lat: center.lat, lng: center.lng },
      zoom: 13,
      disableDefaultUI: true,
      zoomControl: true,
      zoomControlOptions: { position: window.google.maps.ControlPosition.RIGHT_BOTTOM },
      clickableIcons: false,
      fullscreenControl: false,
      streetViewControl: false,
      mapTypeControl: false,
      gestureHandling: 'cooperative',
      styles: MAP_STYLE,
    });
    mapInstanceRef.current = map;

    return () => {
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
      mapInstanceRef.current = null;
      if (mapRef.current) mapRef.current.innerHTML = '';
    };
    // The map center is applied in a separate effect so selecting a pin does not reset the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleStatus]);

  useEffect(() => {
    if (googleStatus !== 'ready' || !mapInstanceRef.current || !window.google?.maps) return;

    const maps = window.google.maps;
    const map = mapInstanceRef.current;
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    places.filter(validPlace).forEach((place, index) => {
      const selected = place.id === selectedId;
      const size = selected ? 48 : 40;
      const marker = new maps.Marker({
        position: { lat: place.lat, lng: place.lng },
        map,
        title: place.name,
        icon: {
          url: markerIcon(index + 1, selected),
          scaledSize: new maps.Size(size, size),
          anchor: new maps.Point(size / 2, size * 0.93),
        },
        zIndex: selected ? 999 : index + 1,
      });
      marker.addListener('click', () => onSelectRef.current?.(place));
      markersRef.current.push(marker);
    });
  }, [googleStatus, places, selectedId]);

  useEffect(() => {
    if (googleStatus !== 'ready' || !mapInstanceRef.current || !window.google?.maps) return;
    const maps = window.google.maps;
    const map = mapInstanceRef.current;
    const located = places.filter(validPlace);

    if (!located.length) {
      map.setCenter({ lat: center.lat, lng: center.lng });
      map.setZoom(13);
      return;
    }

    if (located.length === 1) {
      map.setCenter({ lat: located[0].lat, lng: located[0].lng });
      map.setZoom(15);
      return;
    }

    const bounds = new maps.LatLngBounds();
    if (includeCenter) bounds.extend({ lat: center.lat, lng: center.lng });
    located.forEach((place) => bounds.extend({ lat: place.lat, lng: place.lng }));
    map.fitBounds(bounds, 76);
  }, [googleStatus, places, center.lat, center.lng, includeCenter]);

  useEffect(() => {
    if (googleStatus !== 'ready' || !mapInstanceRef.current || !selectedId) return;
    const place = places.find((item) => item.id === selectedId);
    if (!place || !validPlace(place)) return;
    const map = mapInstanceRef.current;
    map.panTo({ lat: place.lat, lng: place.lng });
    if ((map.getZoom() || 0) < 14) map.setZoom(14);
  }, [googleStatus, selectedId, places]);

  const useFallback = googleStatus !== 'ready';

  return (
    <div className="map-panel" role="region" aria-label="Map of cafe results">
      <div ref={mapRef} className="map-canvas" />

      {useFallback && <IllustratedMap places={places} selectedId={selectedId} onSelect={onSelect} />}

      <div className="map-topbar">
        <span className="map-badge">
          <span
            className={`status-dot ${mode === 'live' ? 'status-dot--live' : 'status-dot--preview'}`}
            aria-hidden="true"
          />
          {mode === 'live' ? 'Live results' : 'Sample places'}
        </span>
        {useFallback && <span className="map-badge map-badge--soft">Illustrated map</span>}
      </div>

      {loading && places.length === 0 && (
        <div className="map-message" role="status">
          <LoaderCircle size={22} className="spin" aria-hidden="true" />
          <span>Finding cafes nearby…</span>
        </div>
      )}

      {!loading && places.length === 0 && emptyState && (
        <div className="map-message map-message--empty">
          <span className="map-message-icon" aria-hidden="true">
            <MapPin size={20} />
          </span>
          <strong>{emptyState.title}</strong>
          <span>{emptyState.hint}</span>
        </div>
      )}

      {useFallback && <span className="map-credit">Pin positions are approximate</span>}
    </div>
  );
}
