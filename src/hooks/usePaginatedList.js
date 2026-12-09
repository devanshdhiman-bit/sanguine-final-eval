import { useCallback, useEffect, useState } from 'react';

/**
 * "Load more" pagination. `fetchPage(page)` must resolve to { items, total }.
 * Changing `deps` (e.g. filters) automatically starts again from page 1;
 * loadMore() appends the next page.
 */
export function usePaginatedList(fetchPage, deps = []) {
  const depsKey = JSON.stringify(deps);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);
  // Remember which filters the current page number belongs to; a different key means "page 1".
  const [pageState, setPageState] = useState({ key: depsKey, page: 1 });
  const page = pageState.key === depsKey ? pageState.page : 1;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchPage(page)
      .then(({ items: next, total: count }) => {
        if (cancelled) return;
        setItems((prev) => (page === 1 ? next : [...prev, ...next]));
        setTotal(count);
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, depsKey, tick]);

  const loadMore = useCallback(() => setPageState({ key: depsKey, page: page + 1 }), [depsKey, page]);
  // After add/edit/delete: back to page 1 and fetch again.
  const reload = useCallback(() => {
    setPageState({ key: depsKey, page: 1 });
    setTick((t) => t + 1);
  }, [depsKey]);

  return { items, total, loading, error, hasMore: items.length < total, loadMore, reload };
}
