import { Heart } from 'lucide-react';
import SearchBar from './SearchBar.jsx';

export default function Hero({ mode, cities, onResolve, onUseMyLocation, onPickCity, locationKey }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            Coffee, found.
          </p>
          <h1 id="hero-title">
            Find your next <em>favorite cup.</em>
          </h1>
          <p className="hero-lede">
            Brewly scours your neighborhood for cafes worth lingering in — live ratings, hours, photos
            and directions, all in one calm place.
          </p>

          <SearchBar onResolve={onResolve} onUseMyLocation={onUseMyLocation} locationKey={locationKey} />

          <div className="quick-cities">
            <span className="quick-label">Try a city</span>
            <div className="quick-chips">
              {cities.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  className="city-chip"
                  onClick={() => onPickCity(city)}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-blob" aria-hidden="true" />
          <div className="hero-photo-frame">
            <img
              src="/images/hero-cafe.jpg"
              alt="A flat white coffee and a golden croissant on a sunlit wooden cafe table"
              width="1248"
              height="832"
              fetchPriority="high"
            />
          </div>

          <div className="hero-float hero-float--top">
            <span className="hero-float-icon" aria-hidden="true">
              <Heart size={18} fill="currentColor" />
            </span>
            <span className="hero-float-copy">
              <strong>Save your shortlist</strong>
              <small>Keep favorites close</small>
            </span>
          </div>

          <div className="hero-float hero-float--bottom">
            <span
              className={`status-dot ${mode === 'live' ? 'status-dot--live' : 'status-dot--preview'}`}
              aria-hidden="true"
            />
            <span className="hero-float-copy">
              <strong>{mode === 'live' ? 'Live hours and ratings' : 'Hours, ratings and photos'}</strong>
              <small>{mode === 'live' ? 'Powered by Google Maps' : 'A preview of Brewly'}</small>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
