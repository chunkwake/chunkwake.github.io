/**
 * Replace the current query string without adding a history entry, keeping the
 * hash (used for deep links to a feature, command or plugin card).
 */
export function replaceQueryParams(next: Record<string, string | undefined>) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(next)) {
    const clean = value?.trim();
    if (clean) params.set(key, clean);
    else params.delete(key);
  }
  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  if (nextUrl !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(window.history.state, '', nextUrl);
  }
}

export function readQueryParams() {
  return new URLSearchParams(window.location.search);
}
