import axios from 'axios';
import appConfig from '../appConfig';
import { cleanObject } from '../utils/queryEngine';
import { withRetry } from './retry';

// Same interface as localAdapter, but talks to a REST API (JSON Server) with Axios.
//   list   -> GET    /donors?bloodGroup=A%2B&city_like=moh&_sort=name&_page=1&_limit=9
//   get    -> GET    /donors/:id
//   create -> POST   /donors
//   update -> PUT    /donors/:id      (replace)
//   patch  -> PATCH  /donors/:id      (partial update)
//   remove -> DELETE /donors/:id
const http = axios.create({ baseURL: appConfig.apiUrl, timeout: 8000 });

const makeId = (name) => `${name}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Only retry things that might succeed next time: no response (network) or a 5xx.
const isTransient = (error) => !error.response || error.response.status >= 500;
const retryOptions = () => ({ ...appConfig.retry, shouldRetry: isTransient });

// Translate our query object into JSON Server's query-string conventions.
export function toParams({ filters, like, sort, order, page, limit } = {}) {
  const params = { ...cleanObject(filters) };
  Object.entries(cleanObject(like)).forEach(([key, value]) => {
    params[`${key}_like`] = escapeRegex(value);
  });
  if (sort) {
    params._sort = sort;
    params._order = order || 'asc';
  }
  if (limit) {
    params._page = page || 1;
    params._limit = limit;
  }
  return params;
}

// Turn Axios errors into friendly, consistent messages.
function friendly(error) {
  if (!error.response) {
    return Object.assign(new Error('Cannot reach the mock API. Is it running? (npm run api)'), { status: 0 });
  }
  return Object.assign(new Error(`Request failed (${error.response.status})`), { status: error.response.status });
}

export function createRestCollection(name) {
  const url = `/${name}`;
  const call = async (fn) => {
    try {
      return await fn();
    } catch (error) {
      throw friendly(error);
    }
  };

  return {
    list: (query = {}) =>
      call(async () => {
        const res = await withRetry(() => http.get(url, { params: toParams(query) }), retryOptions());
        // JSON Server reports the unpaginated count in a header when paginating.
        const total = Number(res.headers['x-total-count']) || res.data.length;
        return { items: res.data, total };
      }),
    get: (id) => call(async () => (await withRetry(() => http.get(`${url}/${id}`), retryOptions())).data),
    create: (data) =>
      call(async () =>
        (await http.post(url, { ...data, id: data.id || makeId(name), createdAt: data.createdAt || new Date().toISOString() })).data
      ),
    update: (id, data) => call(async () => (await http.put(`${url}/${id}`, { ...data, id })).data),
    patch: (id, changes) => call(async () => (await http.patch(`${url}/${id}`, changes)).data),
    remove: (id) => call(async () => { await http.delete(`${url}/${id}`); return true; }),
  };
}
