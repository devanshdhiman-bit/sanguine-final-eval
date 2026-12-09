// Mock axios so no network is needed; we test params, headers and retry logic.
jest.mock('axios', () => {
  const http = { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() };
  return { __esModule: true, default: { create: () => http } };
});

import axios from 'axios';
import { createRestCollection, toParams } from '../restAdapter';
import { withRetry } from '../retry';

const mockHttp = axios.create(); // the same fake client the adapter received

beforeEach(() => Object.values(mockHttp).forEach((fn) => fn.mockReset()));

describe('toParams (query -> JSON Server query string)', () => {
  test('maps filters, like, sort and pagination', () => {
    expect(toParams({ filters: { bloodGroup: 'A+', available: true, city: '' }, like: { name: 'a.b' }, sort: 'name', order: 'desc', page: 2, limit: 6 }))
      .toEqual({ bloodGroup: 'A+', available: true, name_like: 'a\\.b', _sort: 'name', _order: 'desc', _page: 2, _limit: 6 });
  });
  test('no limit -> no pagination params', () => {
    expect(toParams({})).toEqual({});
  });
});

describe('REST collection', () => {
  const donors = createRestCollection('donors');

  test('GET list reads total from X-Total-Count', async () => {
    mockHttp.get.mockResolvedValue({ data: [{ id: 1 }], headers: { 'x-total-count': '14' } });
    const res = await donors.list({ limit: 1 });
    expect(mockHttp.get).toHaveBeenCalledWith('/donors', { params: { _page: 1, _limit: 1 } });
    expect(res).toEqual({ items: [{ id: 1 }], total: 14 });
  });

  test('POST / PUT / PATCH / DELETE hit the right URLs', async () => {
    mockHttp.post.mockResolvedValue({ data: { id: 'x' } });
    mockHttp.put.mockResolvedValue({ data: { id: 'x' } });
    mockHttp.patch.mockResolvedValue({ data: { id: 'x', city: 'Y' } });
    mockHttp.delete.mockResolvedValue({ data: {} });
    await donors.create({ name: 'A' });
    expect(mockHttp.post.mock.calls[0][0]).toBe('/donors');
    expect(mockHttp.post.mock.calls[0][1]).toMatchObject({ name: 'A' });
    expect(mockHttp.post.mock.calls[0][1].id).toBeTruthy();
    await donors.update('x', { name: 'B' });
    expect(mockHttp.put).toHaveBeenCalledWith('/donors/x', { name: 'B', id: 'x' });
    expect((await donors.patch('x', { city: 'Y' })).city).toBe('Y');
    expect(await donors.remove('x')).toBe(true);
    expect(mockHttp.delete).toHaveBeenCalledWith('/donors/x');
  });

  test('retries transient network failures, then succeeds', async () => {
    mockHttp.get.mockRejectedValueOnce(new Error('Network Error')).mockResolvedValue({ data: [], headers: {} });
    await expect(donors.list()).resolves.toEqual({ items: [], total: 0 });
    expect(mockHttp.get).toHaveBeenCalledTimes(2);
  });

  test('gives a friendly message when the API is unreachable', async () => {
    mockHttp.get.mockRejectedValue(new Error('Network Error'));
    await expect(donors.get('1')).rejects.toThrow(/Cannot reach the mock API/);
    expect(mockHttp.get).toHaveBeenCalledTimes(3); // 1 try + 2 retries
  });

  test('does NOT retry a 404', async () => {
    mockHttp.get.mockRejectedValue({ response: { status: 404 } });
    await expect(donors.get('1')).rejects.toMatchObject({ status: 404 });
    expect(mockHttp.get).toHaveBeenCalledTimes(1);
  });
});

describe('withRetry', () => {
  test('stops after the retry limit', async () => {
    const task = jest.fn().mockRejectedValue(new Error('boom'));
    await expect(withRetry(task, { retries: 2, delayMs: 1 })).rejects.toThrow('boom');
    expect(task).toHaveBeenCalledTimes(3);
  });
});
