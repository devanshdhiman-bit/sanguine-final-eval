# 🩸 Sanguine — Blood Donation Portal

**Tagline:** Connecting Every Drop to Every Life.

Sanguine is a front-end web application that helps potential blood donors and people who need blood find each other. It is the final project for **Front-End Engineering-II (FEE-II)**, migrated from a vanilla HTML/CSS/JS site to a **React + Vite** single-page application.

> ⚠️ **Academic demo.** All donors, requests, blood banks and camps are **sample data** stored in your browser (or a local mock API). Nobody is notified, nothing is verified, and the login is **not secure**. In a real emergency call **112** or the hospital directly. Eligibility and compatibility pages are general educational information, not medical advice.

---

## 1. Problem statement
When someone urgently needs blood, finding a matching donor usually means phone calls, social-media forwards and guesswork. Information about donors, requests, blood banks and camps is scattered. Sanguine explores how one portal could organise that information.

## 2. Objectives
- Let people register as donors and search for them by blood group, city, name and availability.
- Let people record and manage blood requests.
- Provide a blood-bank directory, camp listings with seat booking, and plain-language compatibility/eligibility guides.
- Show useful, data-derived metrics on a dashboard.
- Demonstrate the FEE-II syllabus (HTML5/CSS3/ES6+/React/Hooks/Router/Context/REST/CRUD/Testing/Performance/Deployment) in a real, explainable codebase — see [`CHO_MAPPING.md`](CHO_MAPPING.md).

## 3. Features
| Area | What works |
|---|---|
| **Donors** | Register, search (group / name / city / availability), sort, "Load more" pagination, detail page, edit, delete, availability toggle, PIN-code → city lookup (3rd-party API) |
| **Blood requests** | Post, filter by group/city/status, sort by newest/urgency/units, edit (modal), mark fulfilled/reopen, delete (with confirmation) |
| **Camps** | Upcoming camps with seat progress, registration form (modal), **My registrations** tab, status updates (Registered/Confirmed/Attended/Cancelled) that keep seat counts in sync, delete |
| **Blood banks** | Sample directory with in-memory search, group and 24/7 filters |
| **Guides** | Compatibility table (interactive), eligibility info + self-check, FAQ with search, gallery with category tabs |
| **Accounts** | Demo sign-up / login / logout, "keep me signed in" (localStorage vs sessionStorage), protected routes, redirect back after login |
| **Dashboard** | Nested routes: Overview (stats, charts, recent requests/camps/activity) and My donor profile |
| **UX** | Light/dark theme (saved, follows OS default), toasts, loading/error/empty states, keyboard-accessible dialogs/tabs/menus, skip link, responsive mobile-first layout |

## 4. Technology stack
React 18 · Vite 6 · React Router 6 · Context API · Axios (+ Fetch) · plain CSS (custom properties, Grid, Flexbox) · JSON Server (mock REST API) · Jest 29 + React Testing Library.
No UI framework, no Redux/Zustand (Context was enough — see `ARCHITECTURE.md`).

## 5. Quick start
```bash
npm install
npm run dev          # http://localhost:5173  (data in browser localStorage)
npm test             # 123 tests
npm run build        # production build -> dist/
npm run preview      # serve the production build locally
```

### Run with the mock REST API (optional)
```bash
# terminal 1
npm run api          # JSON Server on http://localhost:3001 (creates mock-api/db.json from seed data)
# terminal 2
npm run dev:api      # app in "rest" mode (Axios -> http://localhost:3001)
```
`npm run api:reset` restores the sample data in `mock-api/db.json`.

### Demo credentials
`demo@sanguine.app` / `demo1234` (or create your own account on the Sign-up page).

## 6. Data storage
| Mode | Where data lives | Used when |
|---|---|---|
| `local` (default) | Browser **localStorage** (`bc_donors`, `bc_requests`, …) — seeded on first visit | `npm run dev`, `npm run build`, Vercel/Netlify |
| `rest` | JSON Server → `mock-api/db.json` | `npm run dev:api` |

Set by `VITE_DATA_SOURCE` (`.env`, `.env.api`). Accounts and the login session are **always** browser-local. Records are **not shared between users or devices**. Use **Dashboard → Reset demo data** to restore samples.

## 7. API documentation (mock REST API)
Base URL `http://localhost:3001`. Resources: `donors`, `requests`, `camps`, `registrations`, `banks`, `messages`.

| Verb | Endpoint | Used for |
|---|---|---|
| GET | `/donors?bloodGroup=A%2B&available=true&city_like=moh&name_like=a&_sort=name&_order=asc&_page=1&_limit=6` | Search/filter/sort/paginate (total in `X-Total-Count` header) |
| GET | `/donors/:id` | Donor detail |
| POST | `/donors` | Register donor |
| PUT | `/donors/:id` | Replace donor (edit form) |
| PATCH | `/donors/:id` | Partial update (availability) |
| DELETE | `/donors/:id` | Delete donor |

The same verbs apply to `/requests` (PATCH = status), `/registrations` (PATCH = status) and `/camps` (PATCH = seat count). `POST /messages` stores contact messages.

**Third-party API:** `https://api.postalpincode.in/pincode/<PIN>` (India Post, no key) fills the city from a PIN code on the donor form. It is optional: failures show a message and the user can type the city. *(See Known limitations — not verified against the live service in this build environment.)*

All adapters share one interface (`list/get/create/update/patch/remove`) — see `src/services/`.

## 8. Project structure
```text
sanguine/
├── public/                 favicon, _redirects (Netlify SPA fallback)
├── mock-api/               JSON Server: reset-db.mjs generates db.json from seed data
├── src/
│   ├── app/                App.jsx (route table), routes.jsx (lazy pages), routerFuture.js
│   ├── components/         reusable UI: Header, Footer, Layout, Modal, ConfirmDialog, Tabs,
│   │                       Dropdown, SearchBar, FormField, RadioPills, Accordion, Loading, ...
│   ├── pages/              one component per route (+ pages/dashboard/ nested routes)
│   ├── features/           domain code: donors/ requests/ camps/ auth/ dashboard/
│   │                       (service = data logic, cards/forms = UI)
│   ├── context/            ThemeContext, ToastContext, AuthContext, AppProviders
│   ├── hooks/              useAsync, usePaginatedList, useForm, useDebounce, useInView, useCountUp ...
│   ├── services/           storage, localAdapter, restAdapter, api (switch), retry, pincodeApi
│   ├── utils/              validation, formatters, queryEngine, permissions, constants
│   ├── data/               seed.js (sample data), content.js (FAQ, nav, compat table)
│   ├── styles/             style.css, forms.css, dashboard.css, animations.css,
│   │                       components.css (new), responsive.css  — original design system reused
│   ├── test/               Jest setup + test helpers
│   └── main.jsx
├── index.html  vite.config.js  jest.config.cjs  babel.config.cjs
├── vercel.json  netlify.toml
└── README.md  CHO_MAPPING.md  ARCHITECTURE.md  VIVA_PREPARATION.md
```

## 9. Testing
```bash
npm test                 # run everything
npm run test:coverage    # with coverage report
```
14 suites / **123 tests** (Jest + React Testing Library) covering validators, query engine, local & REST adapters (axios mocked, retry logic), camp seat accounting, custom hooks, accessible components (modal focus-trap, tabs keyboard, dropdown), routing & protected routes, form validation, donor/request/camp CRUD through the real UI, search/filter/sort/pagination, loading & error states, theme persistence. Statement coverage ≈ 90 % (branches ≈ 80 %).

## 10. Deployment
Both platforms need only the build command and the SPA fallback, which are already configured:
- **Vercel:** import the repo → framework "Vite" (settings come from `vercel.json`).
- **Netlify:** import the repo → settings come from `netlify.toml` (+ `public/_redirects`).
- **GitHub Pages:** `npx vite build --base=/<repo-name>/` (and use a 404.html redirect trick for deep links).

The deployed site runs in `local` mode (no backend). *Deployment itself has not been performed or verified in this submission — the build output and configs are ready.*

## 11. Known limitations
- **No real backend.** Data is per-browser; there is no notification, matching service or live blood inventory. Blood-bank listings, hospital names and phone numbers are fictional samples.
- **Demo authentication is not secure.** Passwords are stored in plain text in `localStorage`. Front-end route guards and "who can edit" checks (`canManage`) are convenience only; a server must enforce access.
- Sample donors/requests have contact buttons disabled on purpose.
- PIN-code lookup depends on a third-party service; it was unit-tested with a mocked `fetch` but **not exercised against the live API** here (no outbound network in the build sandbox).
- Pagination is "Load more", not automatic infinite scroll. No Lighthouse audit has been run. Gallery uses placeholder tiles.
- Passing tests show behaviour in jsdom plus a Chromium smoke test; cross-browser/device testing was not done.
- Beyond-syllabus topics (TypeScript, SSR/Next.js, PWA/service workers, Server Components) are intentionally **not** implemented.

## 12. Screenshots
Screenshots are in `docs/screenshots/`:
`home.png` · `dashboard.png` · `find-donors.png` · `camp-registration-modal.png` · `mobile-menu.png`

## 13. Documentation index
[`CHO_MAPPING.md`](CHO_MAPPING.md) — syllabus ↔ code · [`ARCHITECTURE.md`](ARCHITECTURE.md) — design & data flow · [`VIVA_PREPARATION.md`](VIVA_PREPARATION.md) — explanations and Q&A
