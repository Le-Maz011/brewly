import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Crosshair, Info, LoaderCircle, MapPin, Search, X } from 'lucide-react';
import { suggestLocations } from '../lib/api.js';

export default function SearchBar({ onResolve, onUseMyLocation, locationKey }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const inputRef = useRef(null);
  const wrapRef = useRef(null);
  const skipSuggestRef = useRef(false);
  const lastLocationKeyRef = useRef(locationKey);
  const listId = useId();
  const errorId = useId();

  // When a location is chosen another way (quick city, saved search, geolocation), reset the field.
  useEffect(() => {
    if (lastLocationKeyRef.current === locationKey) return;
    lastLocationKeyRef.current = locationKey;
    setQuery('');
    setSuggestions([]);
    setOpen(false);
    setActive(-1);
    setError('');
  }, [locationKey]);

  useEffect(() => {
    if (skipSuggestRef.current) {
      skipSuggestRef.current = false;
      return undefined;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setLoadingSuggestions(false);
      setOpen(false);
      setActive(-1);
      return undefined;
    }

    const controller = new AbortController();
    setLoadingSuggestions(true);
    const timer = window.setTimeout(() => {
      suggestLocations(trimmed, { signal: controller.signal })
        .then((data) => {
          if (controller.signal.aborted) return;
          const next = data?.suggestions || [];
          setSuggestions(next);
          setActive(-1);
          setOpen(next.length > 0);
        })
        .catch((requestError) => {
          if (requestError?.name === 'AbortError') return;
          setSuggestions([]);
          setOpen(false);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoadingSuggestions(false);
        });
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleOutside(event) {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
        setActive(-1);
      }
    }
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  async function submit(payload) {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    setOpen(false);
    try {
      await onResolve(payload);
      setQuery('');
      setSuggestions([]);
      setActive(-1);
      inputRef.current?.blur();
    } catch (requestError) {
      setError(requestError?.message || 'We could not search for that place. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function chooseSuggestion(suggestion) {
    skipSuggestRef.current = true;
    setQuery(suggestion.label);
    setSuggestions([]);
    setOpen(false);
    setActive(-1);
    setError('');
    submit({ placeId: suggestion.id, query: suggestion.label });
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (open && active >= 0 && suggestions[active]) {
      chooseSuggestion(suggestions[active]);
      return;
    }
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setError('Type a city, neighborhood or address to search.');
      inputRef.current?.focus();
      return;
    }
    submit({ query: trimmed });
  }

  async function handleLocate() {
    if (locating || submitting) return;
    setLocating(true);
    setError('');
    setOpen(false);
    try {
      await onUseMyLocation();
      setQuery('');
      setSuggestions([]);
      setActive(-1);
    } catch (locationError) {
      setError(locationError?.message || 'We could not get your location. Try searching for a city instead.');
    } finally {
      setLocating(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!suggestions.length) return;
      if (!open) setOpen(true);
      setActive((current) => (current + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!suggestions.length) return;
      if (!open) setOpen(true);
      setActive((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (event.key === 'Enter' && open && active >= 0 && suggestions[active]) {
      event.preventDefault();
      chooseSuggestion(suggestions[active]);
    }
  }

  const expanded = open && suggestions.length > 0;
  const busy = submitting || locating;
  const icon = loadingSuggestions ? (
    <LoaderCircle size={19} className="search-icon spin" aria-hidden="true" />
  ) : (
    <Search size={19} className="search-icon" aria-hidden="true" />
  );

  return (
    <div className="search-area" ref={wrapRef}>
      <form className="search-form" role="search" onSubmit={handleSubmit}>
        <div className="search-field">
          {icon}
          <input
            ref={inputRef}
            id="cafe-location-search"
            className="search-input"
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setError('');
            }}
            onFocus={() => {
              if (suggestions.length > 0) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search a city, neighborhood or address"
            autoComplete="off"
            spellCheck="false"
            role="combobox"
            aria-label="Search for a location"
            aria-expanded={expanded}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errorId : undefined}
            disabled={submitting}
          />
          {query && !submitting && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search text"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                setOpen(false);
                setError('');
                inputRef.current?.focus();
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          className="locate-btn"
          onClick={handleLocate}
          disabled={busy}
          aria-label={locating ? 'Finding your location' : 'Use my location'}
        >
          {locating ? (
            <LoaderCircle size={17} className="spin" aria-hidden="true" />
          ) : (
            <Crosshair size={17} aria-hidden="true" />
          )}
          <span>{locating ? 'Locating...' : 'Use my location'}</span>
        </button>

        <button
          type="submit"
          className="search-submit"
          aria-label="Search cafes"
          disabled={busy}
        >
          {submitting ? (
            <LoaderCircle size={20} className="spin" aria-hidden="true" />
          ) : (
            <ArrowRight size={20} aria-hidden="true" />
          )}
        </button>
      </form>

      {expanded && (
        <ul id={listId} role="listbox" className="suggestions" aria-label="Location suggestions">
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion.id || `${suggestion.label}-${index}`}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              className={`suggestion ${index === active ? 'is-active' : ''}`}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActive(index)}
              onClick={() => chooseSuggestion(suggestion)}
            >
              <span className="suggestion-icon" aria-hidden="true">
                <MapPin size={17} />
              </span>
              <span className="suggestion-copy">
                <span className="suggestion-main">{suggestion.main}</span>
                {suggestion.secondary && <span className="suggestion-secondary">{suggestion.secondary}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="search-error" id={errorId} role="alert">
          <Info size={15} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
