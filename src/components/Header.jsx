import { MapPin } from 'lucide-react';
import Logo from './Logo.jsx';

export default function Header({ mode, tab, onSelectTab, savedCount, location }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand-link" href="#top" aria-label="Brewly home">
          <Logo />
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-link ${tab === 'discover' ? 'is-active' : ''}`}
            aria-current={tab === 'discover' ? 'page' : undefined}
            onClick={() => onSelectTab('discover')}
          >
            Discover
          </button>
          <button
            type="button"
            className={`nav-link ${tab === 'saved' ? 'is-active' : ''}`}
            aria-current={tab === 'saved' ? 'page' : undefined}
            onClick={() => onSelectTab('saved')}
          >
            Saved
            {savedCount > 0 && (
              <span className="nav-count" aria-label={`${savedCount} saved`}>
                {savedCount}
              </span>
            )}
          </button>
        </nav>

        <div className="header-meta">
          <span className={`mode-pill mode-pill--${mode}`}>
            <span className={`status-dot ${mode === 'live' ? 'status-dot--live' : 'status-dot--preview'}`} aria-hidden="true" />
            {mode === 'live' ? 'Google Maps live' : 'Preview data'}
          </span>
          {location && (
            <span className="header-location" title={location.label}>
              <MapPin size={15} aria-hidden="true" />
              <span>{location.shortLabel}</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
