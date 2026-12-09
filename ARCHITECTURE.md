# Sanguine — Architecture

## 1. Big picture
Sanguine is a single-page app (SPA). The browser loads one HTML file; React renders pages and React Router swaps them without reloading. Pages never touch storage or HTTP directly — they call **feature services**, which call a **data adapter**.

```
 Browser
 ┌───────────────────────────────────────────────────────────────────────┐
 │  main.jsx  →  BrowserRouter → AppProviders (Theme, Toast, Auth) → App │
 │                                                                       │
 │  pages/*  ──uses──►  components/* (UI kit)                            │
 │     │                hooks/* (useAsync, useForm, usePaginatedList…)   │
 │     ▼                                                                 │
 │  features/*/xxxService.js   (business rules: seats, status, queries)  │
 │     ▼                                                                 │
 │  services/api.js   ── VITE_DATA_SOURCE ──┬─► localAdapter ─► localStorage
 │   (donorsApi, requestsApi, …)            └─► restAdapter  ─► Axios ─► JSON Server
 └───────────────────────────────────────────────────────────────────────┘
```
Why this shape: swapping the data source is a one-line config change, services are testable without React, and pages stay focused on UI.

## 2. Routing structure
```
<Layout>                     header + <main><Outlet/></main> + footer
 ├─ /                         HomePage
 ├─ /about  /eligibility  /compatibility  /gallery  /faq  /contact
 ├─ /donors                   FindDonorsPage        (?group=B%2B pre-filters)
 ├─ /donors/:donorId          DonorDetailPage       (dynamic)
 ├─ /donors/:donorId/edit     DonorEditPage         🔒 ProtectedRoute
 ├─ /register-donor           DonorRegistrationPage
 ├─ /requests                 BloodRequestPage      (create form + feed)
 ├─ /blood-banks              BloodBanksPage
 ├─ /camps                    CampsPage             (tabs: Upcoming | My registrations)
 ├─ /login  /signup           auth pages
 ├─ /dashboard 🔒            DashboardLayout (sub-nav + <Outlet/>)
 │    ├─ index                DashboardOverview
 │    └─ profile              DashboardProfile
 └─ *                         NotFoundPage
```
All pages are `React.lazy` imports (`app/routes.jsx`) inside one `<Suspense>` in `App.jsx`. `Layout` also resets scroll and focuses `<main>` on every navigation.

## 3. Component hierarchy (simplified)
```
App
└─ Layout
   ├─ Header ── NavLink[], Dropdown(user menu), theme toggle, mobile menu
   ├─ <Outlet/> → page
   │    e.g. BloodRequestPage
   │         ├─ PageHero, DemoNotice
   │         ├─ RequestForm ── FormField[], RadioPills ×2, Button
   │         ├─ filters: select, SearchBar(debounced), Dropdown(sort)
   │         ├─ Loading | ErrorState | EmptyState | RequestCard[] (React.memo)
   │         ├─ Modal ── RequestForm (edit)
   │         └─ ConfirmDialog (delete)
   └─ Footer
```
`ToastProvider` renders the toast container; `Modal` renders through a portal into `<body>`.

## 4. State management
| Kind | Where | Why |
|---|---|---|
| **Local UI state** (filters, open dialog, active tab, form values) | `useState` / `useForm` inside the page/component | Only that component needs it |
| **Auth** (current user, login/logout/signup) | `AuthContext` | Header, route guards and many pages read it |
| **Theme** (dark/light) | `ThemeContext` (persisted; follows OS default) | App-wide, changes `<body>` class |
| **Toasts** | `ToastContext` (`showToast`) | Any component can notify |
| **Server/data state** (lists, records) | `useAsync` / `usePaginatedList` in the page that needs it, re-fetched with `reload()` after changes | Data is cheap to refetch; avoids a stale global cache |
| **Derived data** | `useMemo` or pure functions (`computeStats`) | Never stored twice |

Context values are memoised (`useMemo`/`useCallback`) so consumers re-render only when something real changes. **Redux Toolkit/Zustand were not added**: with no cross-page cache or complex client state, they would add concepts without benefit.

## 5. Data flow — example: "Mark request fulfilled"
```
click ► RequestCard.onToggleStatus(request)          (stable useCallback prop)
      ► BloodRequestPage.toggleStatus
      ► requestService.setRequestStatus(id, 'Fulfilled')
      ► requestsApi.patch(id, {status})              (localAdapter OR restAdapter)
      ► showToast('…')   +   reload()                (useAsync tick++)
      ► useAsync re-runs listRequests(filters)  ► new data ► React re-renders list
```

### Querying
UI filter state → `buildDonorQuery()` → `{filters, like, sort, order, page, limit}`
- `localAdapter` → `utils/queryEngine.applyQuery` (filter/sort/slice an array)
- `restAdapter` → `toParams()` → `?bloodGroup=…&city_like=…&_sort=…&_page=…&_limit=…` (total from `X-Total-Count`)

Both return `{ items, total }`, so pages are identical in either mode.

### Camp seat accounting (`features/camps/campService.js`)
A registration holds a seat unless `Cancelled`. Register: check capacity & duplicates → POST registration → PATCH camp `registered+1`. Status change: only transitions across *Cancelled ↔ active* adjust the counter. Delete frees the seat if active. (Not atomic — a real backend should do this in a transaction; documented limitation.)

## 6. API flow & error handling
```
Axios call ──fail (no response / 5xx)──► withRetry (backoff 400ms, 800ms) ──► friendly Error
          └─4xx─► no retry ─► Error{status}
Error ─► useAsync.error ─► <ErrorState message onRetry={reload}/>
```
Third-party call (`pincodeApi.lookupPincode`) uses `fetch`, the same `withRetry`, and degrades gracefully (user can type the city).

## 7. Auth (demo)
`authService` keeps accounts in `localStorage` and the session in `localStorage` (persistent) or `sessionStorage` (if "keep me signed in" is off). `ProtectedRoute` redirects to `/login` with `state.from`; login navigates back. **This is UI gating, not security**: passwords are stored in plain text and nothing is enforced server-side.
`utils/permissions.canManage(record, user)` decides whether edit/delete buttons appear (owner, or unowned sample/guest record).

## 8. Styling
The original CSS design system (tokens, dark theme, responsive rules) was kept and loaded from `main.jsx`. `components.css` adds styles for the new React components using the same tokens. Mobile-first breakpoints live in `responsive.css`. Radio pills use visually-hidden (not `display:none`) inputs so keyboard users can reach them.

## 9. Build & tooling
- **Vite** for dev server and production build; `manualChunks` puts React/Router in a cached `vendor` chunk; each lazy page becomes its own chunk.
- **Jest** + Babel (`babel.config.cjs`); `appConfig.js` is the only file reading `import.meta.env` and is swapped by a mock in tests (`moduleNameMapper`).
- **Env:** `.env` (local mode), `.env.api` (rest mode via `vite --mode api`).
- **Deploy:** `vercel.json`, `netlify.toml`, `public/_redirects` provide SPA fallback.

## 10. Testing strategy
| Layer | Examples |
|---|---|
| Pure logic | validators, query engine, formatters, `computeStats` |
| Services | local adapter CRUD, camp seat rules, REST adapter (mocked axios), retry, PIN API (mocked fetch) |
| Hooks | `renderHook` for `useAsync`, `usePaginatedList`, `useDebounce` (fake timers) |
| Components | roles/labels/keyboard (Modal, Tabs, Dropdown, FormField, Accordion) |
| Integration | `renderApp(route)` renders the real route table with providers; tests act like a user (`userEvent`) and assert on storage/API afterwards |
