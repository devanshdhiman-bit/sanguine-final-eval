# Sanguine — Viva Preparation

## 1. Your 60-second explanation
> "Sanguine is a blood-donation portal. Donors register, and people who need blood can search donors by group, city and availability, post and manage blood requests, find blood banks, and book seats at donation camps. I migrated my original HTML/CSS/vanilla-JS site to **React with Vite**. The UI is built from reusable components, routing is done with **React Router**, shared things like login, theme and notifications use the **Context API**, and the data layer is a small set of **services** that can store data in **localStorage** or talk to a **mock REST API** (JSON Server) through **Axios**. I tested it with **Jest and React Testing Library** — 123 tests — and prepared it for Vercel/Netlify. It is a front-end demo: there is no real backend, so nobody is actually notified and the login isn't secure."

## 2. Suggested 5-minute demo script
1. **Home** — stats are computed from data; dismiss the critical-request banner (sessionStorage).
2. **Find Donor** — filter by group, type a city (debounced), tick *Available only*, change sort, *Load more* (pagination). Open a profile (dynamic route `/donors/:id`).
3. **Register as donor** — submit empty (errors + focus on first invalid field), then fill it in (try *Find city from PIN*).
4. **Log in** with the demo account → redirected back. Show **protected route** by opening `/dashboard` while logged out.
5. **Requests** — post, **edit in modal (PUT)**, **mark fulfilled (PATCH)**, **delete with confirm (DELETE)**.
6. **Camps** — register (modal form) → *My registrations* tab → change status (seat count updates) → delete.
7. **Dashboard** — charts/numbers come from the data; toggle dark mode.
8. **Terminal** — `npm test` (123 passing), `npm run build`; optionally `npm run api` + `npm run dev:api` and show `mock-api/db.json` changing.

## 3. Technical decisions (and the "why")
| Decision | Reason |
|---|---|
| React + Vite | Component reuse, fast dev server, simple production build |
| Plain CSS, reused from the original | Kept the existing design; no framework needed; shows CSS skills |
| Context API only (no Redux/Zustand) | Only auth/theme/toasts are truly global; data is fetched per page. A store would add complexity without benefit |
| Service layer + adapters | Pages don't know where data lives; swapping localStorage ↔ REST is one env variable; services are easy to test |
| JSON Server for the REST demo | No real backend available; it gives real GET/POST/PUT/PATCH/DELETE over HTTP |
| Axios for the app API, Fetch for the 3rd-party API | Shows both; Axios gives cleaner errors/params, Fetch is built in |
| `React.lazy` per page | Smaller first download (code splitting) |
| Accessible custom components (Modal, Tabs, Dropdown) | Keyboard + screen-reader support is part of good HTML5/ARIA |

## 4. React concepts — where to point in the code
| Concept | Show this |
|---|---|
| Component & props | `DonorCard` (props: `donor`), `Button` |
| State | `BloodRequestPage` (`group`, `city`, `editing`…) |
| Controlled input | `useForm` → `value={values[name]} onChange={handleChange}` |
| `useEffect` + cleanup + dependency array | `hooks/useAsync.js` (cancel flag), `Modal.jsx` (keydown listener) |
| `useRef` | `Modal.jsx` (dialog element, focus), `SearchBar.jsx` (latest callback) |
| `useMemo` | `BloodBanksPage` filtered list; context values |
| `useCallback` + `React.memo` | `BloodRequestPage` handlers → `RequestCard` |
| Custom hook | `useAsync`, `usePaginatedList`, `useForm`, `useDebounce` |
| Context | `AuthContext`, `ThemeContext`, `ToastContext` |
| Lifting state up | `CampsPage` owns registrations and passes `alreadyRegistered` down to `CampCard` |
| Conditional rendering | loading → error → empty → list in `FindDonorsPage` |
| Lists & keys | `items.map(d => <DonorCard key={d.id} …/>)` |
| Router | `App.jsx` (nested + dynamic + protected + 404), `Layout.jsx` (`Outlet`) |

## 5. Major pieces explained
- **`services/api.js`** — creates `donorsApi`, `requestsApi`, … from either `createLocalCollection` or `createRestCollection`. Same methods: `list/get/create/update/patch/remove`.
- **`utils/queryEngine.js`** — filter/search/sort/paginate an array. The REST adapter converts the same query into JSON-Server URL params.
- **`hooks/useAsync.js`** — runs an async function, tracks `{data, loading, error}`, ignores stale responses, exposes `reload()`.
- **`hooks/useForm.js`** — values/errors/touched/submitting; validates on blur then live; focuses first invalid field.
- **`features/camps/campService.js`** — seat rules: full-camp check, duplicate check, cancel frees seat, re-activate takes seat.
- **`components/Modal.jsx`** — portal, `role="dialog"`, Esc to close, focus trap, restores focus.
- **`context/AuthContext.jsx` + `features/auth/authService.js`** — demo login; session in local- or sessionStorage.
- **`features/dashboard/statsService.js`** — `computeStats` pure function builds every dashboard number.

## 6. Likely viva questions & answers

**Q1. What is React and why use it instead of plain JS?**
A UI library for building interfaces from components. You describe *what* the UI should look like for the current state and React updates the DOM. It removed my manual `getElementById`/`innerHTML` code and let me reuse components (e.g. one `DonorForm` for create and edit).

**Q2. What is the virtual DOM?**
A lightweight JavaScript copy of the UI. On a state change React builds a new virtual tree, compares ("diffs") it with the old one, and applies only the differences to the real DOM.

**Q3. Props vs state?**
Props are inputs passed from parent to child (read-only). State is data owned by a component that can change and triggers a re-render. Example: `DonorCard` gets `donor` as a prop; `FindDonorsPage` owns the filter state.

**Q4. Explain `useEffect` and the dependency array.**
It runs side effects after render. The array lists values it depends on; the effect re-runs only when they change. `[]` = once on mount. The returned function is cleanup (runs before the next effect and on unmount). In `useAsync` the cleanup sets `cancelled = true` so an old request can't overwrite newer data.

**Q5. Why `useMemo`/`useCallback`/`React.memo` — and did you overuse them?**
`React.memo` skips re-rendering a component if props are unchanged; for that to work, function props must keep the same identity, which `useCallback` ensures; `useMemo` caches a computed value. I used them where they matter: cards in lists that re-render on every filter change, and context values. I did not wrap everything.

**Q6. What are the Rules of Hooks?**
Call hooks only at the top level of a component/custom hook (not in loops/conditions) and only from React functions. Why: React tracks hooks by call order. In my pages, early `return`s for loading/error come *after* all hook calls.

**Q7. What is a custom hook?**
A function starting with `use` that composes other hooks to reuse stateful logic, e.g. `useDebounce` (state + effect + timer cleanup).

**Q8. Why Context API, and when would you use Redux?**
Context avoids prop drilling for app-wide values (user, theme, toasts). I memoise the value so consumers don't re-render needlessly. Redux/Zustand help when many components share complex, frequently changing state or need devtools/time-travel; Sanguine doesn't, since page data is fetched where it's used.

**Q9. How does routing work in your app?**
`BrowserRouter` listens to the URL; `<Routes>` picks the matching `<Route>`. `Layout` is a layout route rendering `<Outlet/>`. I use `NavLink` for active styling, `useParams` for `/donors/:donorId`, `useSearchParams` for `?group=`, nested routes under `/dashboard`, a `*` route for 404, and `ProtectedRoute` which redirects to `/login` and remembers where the user was going.

**Q10. Is your login secure?**
No — and the app says so. Accounts/passwords live in localStorage in plain text, and route guards only hide pages in the UI. Real security needs a server: hashed passwords, tokens/cookies, and server-side authorization for every request.

**Q11. What is a controlled component?**
An input whose value is stored in React state (`value` + `onChange`). React is the single source of truth, which makes validation and resetting easy.

**Q12. How does your form validation work?**
Validators are small functions returning `''` or an error message (`required`, `email`, `phone`, `numberRange`, `strongPassword`, `matchesField`). `validateForm` runs a list per field and keeps the first error. `useForm` shows errors after a field is blurred, re-validates live, validates everything on submit, and focuses the first invalid field. Messages are linked with `aria-describedby` for screen readers.

**Q13. Explain GET, POST, PUT, PATCH, DELETE with your app.**
GET list/read donors; POST create donor/request/registration; PUT replace the donor/request from the edit form; PATCH change one field (availability, status, seat count); DELETE remove a record.

**Q14. Fetch vs Axios?**
Both make HTTP requests. Fetch is built in but doesn't reject on 4xx/5xx and needs manual JSON parsing; Axios parses JSON, supports params/timeouts/interceptors and rejects on error statuses. I use Axios for the mock API and Fetch for the PIN-code API.

**Q15. How do async/await and Promises work?**
A Promise represents a future value (pending → fulfilled/rejected). `async` functions return Promises; `await` pauses *that function* until it settles, so code reads top-to-bottom, with `try/catch` for errors. `Promise.all` runs the five dashboard requests in parallel.

**Q16. What is debouncing and where did you use it?**
Delaying an action until the user stops triggering it. `SearchBar` waits 350 ms after typing before filtering, avoiding one request per keystroke.

**Q17. What is a retry mechanism?**
`withRetry` repeats a failed request with exponential backoff (400 ms, 800 ms) but only for network/5xx errors, never 4xx (a 404 won't fix itself).

**Q18. How is pagination implemented?**
The query includes `page` and `limit`. The server (or query engine) returns one page plus `total`. `usePaginatedList` appends pages on "Load more" and resets to page 1 when filters change. JSON Server returns the total in the `X-Total-Count` header.

**Q19. How did you do CRUD without a backend?**
Two interchangeable adapters. `localAdapter` stores arrays in localStorage; `restAdapter` calls JSON Server. After each change I call `reload()` so the list re-fetches and the UI updates.

**Q20. Why code splitting and how did you do it?**
So users download only the code for the page they open. Each page is imported with `React.lazy` and wrapped in `<Suspense fallback=…>`; Vite emits a separate JS file per page.

**Q21. What did you test and how?**
Jest runs tests; React Testing Library renders components and queries them like a user would (by role/label/text). I test validators, services, hooks, accessibility behaviour, and complete user flows through the real route table (register donor, filter donors, create/edit/delete requests, camp registration, login/protected routes). Axios/fetch are mocked for unit tests; for the REST mode I also ran the app in a browser against JSON Server and confirmed the changes in `db.json`.

**Q22. Did the tests find real bugs?**
Yes. A test for sign-up exposed that a "redirect if already logged in" rule fired right after sign-up and sent new users to the dashboard instead of the donor-registration page. I fixed it by remembering whether the user was already signed in when the page opened.

**Q23. How is the app accessible?**
Semantic HTML, labels on every control, `aria-invalid/describedby` for errors, `aria-live` for toasts and results, skip link, visible focus, keyboard-operable modal/tabs/menu, focus moved to the main area on navigation, `prefers-reduced-motion` respected for the count-up animation.

**Q24. What is responsive design here?**
Mobile-first CSS with media queries; grids collapse from 4/3/2 columns to 1; the nav becomes a hamburger menu; tables scroll inside their own container. I checked 375, 768 and 1280 px widths in Chromium.

**Q25. localStorage vs sessionStorage?**
Both store strings per origin. localStorage persists until cleared; sessionStorage lasts for the tab. "Keep me signed in" picks which one holds the session; the dismissed emergency banner uses sessionStorage.

**Q26. How would you deploy it?**
`npm run build` creates `dist/`. On Vercel/Netlify I connect the repo; `vercel.json`/`netlify.toml` set the build command, output folder and a rewrite of all paths to `index.html` so deep links work on refresh. *(Say honestly: I have prepared but not yet deployed it.)*

**Q27. Why does the app avoid making medical claims?**
It's a student demo with sample data. Compatibility/eligibility pages are labelled general information, blood-bank data is fictional, sample donors can't be called, and the UI repeatedly says to call 112/hospitals in emergencies.

## 7. Limitations & future improvements
- Real backend (Node/Express + database), real authentication (hashed passwords, JWT/cookies), server-side authorization and transactions for seat booking.
- Real notifications (SMS/email/push) and verified blood-bank inventory via official sources (e.g. e-RaktKosh).
- Map/geolocation search, donor reminders, admin role for camps.
- Auto infinite scroll, TypeScript, PWA/offline support, Lighthouse/Core Web Vitals tuning, end-to-end tests (Playwright/Cypress), CI pipeline.
- Actual deployment and cross-browser/device testing.

## 8. Be ready to be honest about
- Which parts are demo-only (auth, data, notifications).
- That the PIN-code API call was tested with mocks but not against the live service in my build environment.
- That Redux/TypeScript/PWA/SSR were deliberately left out — and why.
