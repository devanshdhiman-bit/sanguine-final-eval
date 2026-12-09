import { renderHook, act, waitFor } from '@testing-library/react';
import { useDebounce } from '../useDebounce';
import { useAsync } from '../useAsync';
import { usePaginatedList } from '../usePaginatedList';

describe('useDebounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('only updates after the delay with no further changes', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    rerender({ v: 'abc' });
    expect(result.current).toBe('a');
    act(() => { jest.advanceTimersByTime(299); });
    expect(result.current).toBe('a');
    act(() => { jest.advanceTimersByTime(1); });
    expect(result.current).toBe('abc');
  });
});

describe('useAsync', () => {
  test('loading -> data, then reload() runs the function again', async () => {
    const fn = jest.fn().mockResolvedValueOnce('first').mockResolvedValueOnce('second');
    const { result } = renderHook(() => useAsync(fn, []));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toBe('first'));
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.data).toBe('second'));
    expect(fn).toHaveBeenCalledTimes(2);
  });

  test('exposes errors', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.reject(new Error('nope')), []));
    await waitFor(() => expect(result.current.error?.message).toBe('nope'));
    expect(result.current.loading).toBe(false);
  });

  test('re-runs when dependencies change', async () => {
    const fn = jest.fn((id) => Promise.resolve(`item-${id}`));
    const { result, rerender } = renderHook(({ id }) => useAsync(() => fn(id), [id]), { initialProps: { id: 1 } });
    await waitFor(() => expect(result.current.data).toBe('item-1'));
    rerender({ id: 2 });
    await waitFor(() => expect(result.current.data).toBe('item-2'));
  });
});

describe('usePaginatedList', () => {
  const all = Array.from({ length: 5 }, (_, i) => ({ id: i }));
  const fetchPage = (q) => (page) => Promise.resolve({ items: all.slice((page - 1) * 2, page * 2).filter(() => q !== 'none'), total: q === 'none' ? 0 : 5 });

  test('appends pages with loadMore and resets when filters change', async () => {
    const { result, rerender } = renderHook(({ q }) => usePaginatedList(fetchPage(q), [q]), { initialProps: { q: 'x' } });
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    expect(result.current.hasMore).toBe(true);
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.items).toHaveLength(4));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.items).toHaveLength(5));
    expect(result.current.hasMore).toBe(false);

    rerender({ q: 'none' });
    await waitFor(() => expect(result.current.items).toHaveLength(0));
    expect(result.current.total).toBe(0);
  });
});
