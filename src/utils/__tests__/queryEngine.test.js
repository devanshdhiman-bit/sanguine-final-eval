import { applyQuery } from '../queryEngine';

const rows = [
  { id: 1, name: 'Zoya', city: 'Mohali', bloodGroup: 'O+', available: true, n: 3 },
  { id: 2, name: 'Aman', city: 'Delhi', bloodGroup: 'A+', available: false, n: 9 },
  { id: 3, name: 'Meera', city: 'Mohali', bloodGroup: 'A+', available: true, n: 1 },
];

describe('applyQuery', () => {
  test('exact filters (booleans compared as text) and empty values are ignored', () => {
    expect(applyQuery(rows, { filters: { bloodGroup: 'A+', available: true } }).items.map((r) => r.id)).toEqual([3]);
    expect(applyQuery(rows, { filters: { bloodGroup: '', available: '' } }).total).toBe(3);
  });
  test('"like" is a case-insensitive contains', () => {
    expect(applyQuery(rows, { like: { city: 'MOH' } }).items).toHaveLength(2);
    expect(applyQuery(rows, { like: { name: 'ee' } }).items[0].name).toBe('Meera');
  });
  test('sorting asc/desc for strings and numbers', () => {
    expect(applyQuery(rows, { sort: 'name' }).items.map((r) => r.name)).toEqual(['Aman', 'Meera', 'Zoya']);
    expect(applyQuery(rows, { sort: 'n', order: 'desc' }).items.map((r) => r.n)).toEqual([9, 3, 1]);
  });
  test('pagination returns a page and the full total', () => {
    const page2 = applyQuery(rows, { sort: 'name', page: 2, limit: 2 });
    expect(page2.items.map((r) => r.name)).toEqual(['Zoya']);
    expect(page2.total).toBe(3);
  });
});
