// Applies a "query" to an array: exact filters, "contains" filters, sorting, pagination.
// Used by the localStorage adapter. The REST adapter sends the same query to JSON Server,
// so the UI code never needs to know which one is active.
//
// query = { filters: {bloodGroup:'A+'}, like: {city:'moh'}, sort:'name', order:'asc', page:1, limit:9 }
const isEmpty = (v) => v === undefined || v === null || v === '';

export function cleanObject(obj = {}) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => !isEmpty(v)));
}

export function applyQuery(items, query = {}) {
  const filters = cleanObject(query.filters);
  const like = cleanObject(query.like);

  let result = items.filter(
    (item) =>
      Object.entries(filters).every(([key, value]) => String(item[key]) === String(value)) &&
      Object.entries(like).every(([key, value]) =>
        String(item[key] ?? '').toLowerCase().includes(String(value).toLowerCase())
      )
  );

  if (query.sort) {
    const dir = query.order === 'desc' ? -1 : 1;
    result = [...result].sort((a, b) => {
      const x = a[query.sort];
      const y = b[query.sort];
      if (x === y) return 0;
      if (x === undefined || x === null) return 1;
      if (y === undefined || y === null) return -1;
      if (typeof x === 'string' && typeof y === 'string') return x.localeCompare(y) * dir;
      return (x < y ? -1 : 1) * dir;
    });
  }

  const total = result.length;
  if (query.limit) {
    const page = query.page || 1;
    result = result.slice((page - 1) * query.limit, page * query.limit);
  }
  return { items: result, total };
}
