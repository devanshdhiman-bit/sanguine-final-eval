import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an async function and tracks { data, loading, error }.
 * - Re-runs when anything in `deps` changes (the dependency array).
 * - Ignores results from stale requests (the `cancelled` flag in the cleanup function).
 * - `reload()` re-runs it on demand (used by "Try again" buttons and after CRUD actions).
 * Old data stays on screen while reloading, so lists do not flash empty.
 */
export function useAsync(asyncFn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    asyncFn()
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch((error) => !cancelled && setState({ data: null, loading: false, error }));
    return () => {
      cancelled = true; // cleanup runs before the next effect and on unmount
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
