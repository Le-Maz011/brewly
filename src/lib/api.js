async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    const wrapped = new Error('Could not reach the Brewly server. Check your connection and try again.');
    wrapped.code = 'network_error';
    throw wrapped;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const payload = data?.error;
    const error = new Error(payload?.message || 'Something went wrong. Please try again.');
    error.code = payload?.code || 'request_failed';
    error.status = response.status;
    throw error;
  }

  return data;
}

export function getConfig(options = {}) {
  return request('/api/config', options);
}

export function suggestLocations(query, options = {}) {
  return request(`/api/locations/suggest?q=${encodeURIComponent(query)}`, options);
}

export function resolveLocation({ query, placeId }, options = {}) {
  return request('/api/locations/resolve', {
    method: 'POST',
    body: JSON.stringify({ query, placeId }),
    ...options,
  });
}

export function reverseLocation({ lat, lng }, options = {}) {
  return request(
    `/api/locations/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
    options,
  );
}

export function fetchNearby({ lat, lng, radius }, options = {}) {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    radius: String(radius),
  });
  return request(`/api/places/nearby?${params.toString()}`, options);
}

export function fetchDetails(id, options = {}) {
  return request(`/api/places/${encodeURIComponent(id)}/details`, options);
}
