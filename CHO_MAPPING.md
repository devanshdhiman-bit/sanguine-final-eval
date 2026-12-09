# CHO ↔ Sanguine Mapping

> **Source of topics.** The CHO PDF itself was not available when this document was written. The topic list below follows the syllabus summary in the project brief (sections A–O). **Before submission, compare it line-by-line with your actual CHO and fix any topic names or lecture numbers.**

**Status key:** ✅ Fully implemented · 🟡 Partially implemented · 📖 Theory only (explained, not built) · ➖ Not applicable / deliberately not used

**CLOs:** CLO01 HTML/CSS/JS & responsive · CLO02 ES6+, DOM & browser APIs · CLO03 React components, hooks, routing · CLO04 State management & reusable UI · CLO05 REST & CRUD · CLO06 Testing, optimisation, deployment, presentation

Paths are relative to `src/`.

---

## A. HTML5 (CLO01)
| CHO concept | Implementation in Sanguine | File / component | Status |
|---|---|---|---|
| Semantic structure | `header`, `nav`, `main`, `section`, `article`, `footer`, `fieldset/legend`, `dl`, `table/caption/th scope` | `components/Layout.jsx`, `Header.jsx`, `Footer.jsx`, `pages/DonorDetailPage.jsx`, `features/camps/MyRegistrations.jsx` | ✅ |
| Forms & input types | `type="email|tel|number|date|password|search|checkbox|radio"`, `select`, `textarea`, `inputMode`, `autocomplete`, `maxLength`, `min/max` | `features/donors/DonorForm.jsx`, `pages/ContactPage.jsx` | ✅ |
| Labels & validation attributes | Every control has a `<label for>`; `noValidate` + custom messages; `aria-invalid`, `aria-describedby` | `components/FormField.jsx` | ✅ |
| Lists & tables | Activity list, compatibility table, requests table | `pages/dashboard/DashboardOverview.jsx`, `pages/CompatibilityPage.jsx` | ✅ |
| Accessible navigation / ARIA | `aria-label` on navs, `aria-current` (NavLink), `aria-expanded/controls` on menu & accordion, `role=dialog/tab/tablist/menu/alert/status`, skip link, focus moved to `<main>` on route change | `components/Header.jsx`, `Modal.jsx`, `Tabs.jsx`, `Dropdown.jsx`, `Layout.jsx` | ✅ |
| Keyboard navigation, alt text | Focus trap, arrow-key tabs/menus, visible focus ring; decorative SVGs `aria-hidden`; placeholder tiles use `role="img"` + `aria-label` | `components/Modal.jsx`, `Tabs.jsx`, `styles/components.css`, `pages/GalleryPage.jsx` | ✅ (no real `<img>` photos exist yet) |

## B. CSS3 (CLO01)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Selectors, box model, positioning, display | Original design system reused; `position: fixed/sticky/absolute` for header, modal, dropdown | `styles/style.css`, `components.css` | ✅ |
| Flexbox / Grid | Nav & toolbars (flex); card grids `grid-2/3/4`, dashboard grid, bar chart | `styles/style.css`, `dashboard.css` | ✅ |
| Responsive, media queries, mobile-first | Breakpoints for nav, grids, forms, tables; verified in Chromium at 375/768/1280 px with no horizontal overflow (16 routes) | `styles/responsive.css`, `components.css` | ✅ |
| Variables, typography, colour system | `:root` tokens (colours, spacing, radius, shadows, fonts); dark theme overrides tokens under `body.dark` | `styles/style.css` | ✅ |
| Transitions, hover, animations | Button/card hovers, bar-chart growth, modal fade-in, pulse loader, reveal-on-scroll | `styles/animations.css`, `components.css` | ✅ |

## C. JavaScript fundamentals (CLO01/02)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Variables, types, operators, conditions, loops | Validators, formatters, stats maths | `utils/validation.js`, `utils/formatters.js`, `features/dashboard/statsService.js` | ✅ |
| Functions & arrow functions | Higher-order validators (`minLen(n)` returns a function); factories | `utils/validation.js`, `services/localAdapter.js` | ✅ |
| Arrays & array methods | `map/filter/reduce/sort/some/every/find/slice` in query engine, stats, lists | `utils/queryEngine.js`, `statsService.js` | ✅ |
| Objects & object methods | `Object.entries/fromEntries`, computed keys, object spread | `utils/queryEngine.js`, `hooks/useForm.js` | ✅ |
| Event handling | React synthetic events (`onChange`, `onSubmit`, `onKeyDown`) plus native `document` listeners | `hooks/useForm.js`, `components/Modal.jsx` | ✅ |
| DOM concepts via React's model | Virtual DOM/rendering explained; the few direct DOM calls (focus, scroll, body class) are inside effects | `components/Modal.jsx`, `context/ThemeContext.jsx` | ✅ |
| Browser Developer Tools | Used for debugging/Network tab inspection of API calls | — | 📖 (usage, not code) |

## D. Modern JavaScript ES6+ (CLO02)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| `let/const`, template literals, destructuring, spread/rest | Used throughout (e.g. `{ ...existing, ...changes }`, `const { name, type, checked } = event.target`) | `services/localAdapter.js`, `hooks/useForm.js` | ✅ |
| Modules (import/export) | Every file; barrel-free named/default exports | all of `src/` | ✅ |
| Promises & chaining | `.then/.catch` in hooks; `Promise.all` | `hooks/useAsync.js`, `features/dashboard/statsService.js` | ✅ |
| `async/await` + error handling | All services and handlers, `try/catch/finally` | `features/camps/campService.js`, `pages/BloodRequestPage.jsx` | ✅ |
| Fetch API | Third-party PIN lookup with retry and `AbortSignal` support | `services/pincodeApi.js` | ✅ (mock-tested; see limitations) |
| JSON parse/stringify | Storage wrapper | `services/storage.js` | ✅ |
| LocalStorage | App data + preferences + persistent login | `services/storage.js`, `services/localAdapter.js` | ✅ |
| SessionStorage | Non-persistent login ("keep me signed in" off); dismissed emergency banner | `features/auth/authService.js`, `pages/HomePage.jsx` | ✅ |
| Browser APIs | `IntersectionObserver` (reveal), `requestAnimationFrame` (count-up), `matchMedia` (dark mode / reduced motion) | `hooks/useInView.js`, `hooks/useCountUp.js`, `context/ThemeContext.jsx` | ✅ |

## E. React fundamentals (CLO03)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Functional components, JSX | All components | `components/`, `pages/` | ✅ |
| Props, composition, reuse | `Button`, `FormField`, `Modal` (children), `PageHero`, `DonorForm` reused for create **and** edit | `components/`, `features/donors/DonorForm.jsx` | ✅ |
| State | `useState` for filters, dialogs, tabs | `pages/BloodRequestPage.jsx` | ✅ |
| List rendering (keys), conditional rendering | Cards/rows with stable `key`; loading → error → empty → data pattern | `pages/FindDonorsPage.jsx` | ✅ |
| Event handling, controlled components | All inputs are controlled via `useForm` | `hooks/useForm.js` | ✅ |

## F. React Hooks (CLO03)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| `useState` | Throughout | `pages/*` | ✅ |
| `useEffect` + dependency arrays + cleanup | Fetching with cancel flag; listeners added/removed; theme sync | `hooks/useAsync.js`, `components/Modal.jsx`, `context/ThemeContext.jsx` | ✅ |
| `useRef` | Focus management, latest-callback ref, timers/ids | `components/Modal.jsx`, `components/SearchBar.jsx`, `components/Layout.jsx` | ✅ |
| `useMemo` | Filtered lists, derived sets, stable context values | `pages/BloodBanksPage.jsx`, `pages/CampsPage.jsx`, `context/*.jsx` | ✅ |
| `useCallback` | Stable handlers for memoised cards; stable context functions | `pages/BloodRequestPage.jsx`, `context/AuthContext.jsx` | ✅ |
| Custom hooks | `useAsync`, `usePaginatedList`, `useForm`, `useDebounce`, `useOnClickOutside`, `useInView`, `useCountUp`, `useDocumentTitle` | `hooks/` | ✅ |
| `useId`, `useContext` | Unique ids for label/aria links; consuming contexts | `components/FormField.jsx`, `context/*.jsx` | ✅ |
| Rules of Hooks | Hooks only at top level; enforced by structure (early returns come after all hooks) | `pages/DonorDetailPage.jsx` | ✅ |
| Lifecycle concepts | Mount/update/unmount mapped to effects + cleanup | `hooks/useAsync.js` | ✅ |
| Lifting state up / prop drilling & alternatives | Filters lifted into pages; shared data moved to Context | `pages/CampsPage.jsx` → `CampCard`, `context/` | ✅ |
| Composition / key-based reset | `key` remount to reset the create form | `pages/BloodRequestPage.jsx` | ✅ |

## G. React Router (CLO03)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| `BrowserRouter` | App entry | `main.jsx` | ✅ |
| `Routes`/`Route`, shared layout (`Outlet`) | `<Layout>` wraps every page | `app/App.jsx`, `components/Layout.jsx` | ✅ |
| `Link` / `NavLink` | `NavLink` gives `aria-current` + active styling | `components/Header.jsx`, `pages/dashboard/DashboardLayout.jsx` | ✅ |
| Nested routes | `/dashboard` → index + `profile` | `app/App.jsx` | ✅ |
| Dynamic routes & params | `/donors/:donorId`, `/donors/:donorId/edit` via `useParams` | `pages/DonorDetailPage.jsx`, `DonorEditPage.jsx` | ✅ |
| Query params | `/donors?group=B%2B` via `useSearchParams` | `pages/FindDonorsPage.jsx` | ✅ |
| Protected routes | `ProtectedRoute` + redirect with `state.from`, return after login | `components/ProtectedRoute.jsx`, `pages/LoginPage.jsx` | ✅ (front-end only — not security) |
| 404 | `path="*"` | `pages/NotFoundPage.jsx` | ✅ |
| Programmatic navigation | `useNavigate`, `<Navigate>` | `pages/LoginPage.jsx` | ✅ |
| SPA navigation | No page reloads; scroll/focus reset on route change | `components/Layout.jsx` | ✅ |

## H. State management (CLO04)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Local vs global state | Local in pages/forms; global in contexts | `context/` | ✅ |
| Context API, Provider, `useContext` | Auth, Theme, Toast contexts + `AppProviders` | `context/*.jsx` | ✅ |
| Loading & error states | `useAsync`/`usePaginatedList` → `Loading` / `ErrorState` (with retry) | `hooks/`, `components/` | ✅ |
| Redux Toolkit / Zustand | **Deliberately not used.** Context + hooks cover every shared concern; adding a store would be complexity without benefit. Concepts explained in `VIVA_PREPARATION.md` | — | ➖ / 📖 |

## I. Forms & validation (CLO04)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Forms: donor, login, signup, request, camp, contact | All six implemented and persisted | `features/donors/DonorForm.jsx`, `pages/LoginPage.jsx`, `SignupPage.jsx`, `features/requests/RequestForm.jsx`, `features/camps/CampRegistrationForm.jsx`, `pages/ContactPage.jsx` | ✅ |
| Controlled inputs, form state, submit | `useForm` | `hooks/useForm.js` | ✅ |
| Required/email/password/phone/range/date/match validation | Composable validators; first error wins; focus moves to first invalid field | `utils/validation.js` | ✅ |
| Error + success messages | Inline errors (`role=alert`), toasts, success text | `components/FormField.jsx`, `context/ToastContext.jsx` | ✅ |
| Reusable form components | `FormField`, `RadioPills`, `CheckboxField` | `components/` | ✅ |

## J. UI components & interaction patterns (CLO04)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Modals, confirmation dialogs | Portal, focus trap, Esc, focus restore; used for edit/register/delete | `components/Modal.jsx`, `ConfirmDialog.jsx` | ✅ |
| Tabs | WAI-ARIA tabs (camps views, gallery filter) | `components/Tabs.jsx` | ✅ |
| Dropdowns | Sort menus, status menu, user menu | `components/Dropdown.jsx` | ✅ |
| Toasts | Global notifications | `context/ToastContext.jsx` | ✅ |
| Search bars, filters, sorting | Debounced `SearchBar`; filters on donors/requests/banks; sorts on donors/requests | `components/SearchBar.jsx`, `pages/FindDonorsPage.jsx` | ✅ |
| Empty & loading states, accordion | `EmptyState`, `Loading`, `Accordion` | `components/` | ✅ |

## K. REST API integration (CLO05)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| GET / POST / PUT / PATCH / DELETE | Implemented in both adapters; **verified live** against JSON Server in a browser (data changed in `db.json`) | `services/restAdapter.js`, `localAdapter.js` | ✅ |
| Fetch API **and** Axios | Axios for the app API; Fetch for the third-party API | `services/restAdapter.js`, `pincodeApi.js` | ✅ |
| Async requests, JSON | `async/await`, JSON bodies | `services/` | ✅ |
| Loading & error handling | Hooks + friendly messages ("Cannot reach the mock API…") — verified with the API stopped | `hooks/useAsync.js`, `services/restAdapter.js` | ✅ |
| Retry mechanism | Exponential backoff, transient errors only (no retry on 4xx) | `services/retry.js` | ✅ |
| Third-party API | India Post PIN-code → city | `services/pincodeApi.js` | 🟡 (mock-tested; not exercised against the live service) |
| Pagination | `_page/_limit` + `X-Total-Count`; "Load more" | `hooks/usePaginatedList.js`, `FindDonorsPage.jsx` | ✅ |
| Infinite scrolling | Not built (button-based pagination chosen for accessibility) | — | 🟡 |
| Debouncing | `useDebounce` inside `SearchBar` | `hooks/useDebounce.js` | ✅ |
| Mock REST API | JSON Server, seeded from the same data as the browser | `mock-api/` | ✅ |

## L. CRUD (CLO05)
| Entity | Create | Read | Update | Delete | Files |
|---|---|---|---|---|---|
| Donors | `DonorRegistrationPage` | `FindDonorsPage`, `DonorDetailPage` | `DonorEditPage` (PUT), availability toggle (PATCH) | `DonorDetailPage`, `DashboardProfile` | `features/donors/donorService.js` ✅ |
| Blood requests | `RequestForm` | feed with filters | edit modal (PUT), fulfil/reopen (PATCH) | confirm dialog | `features/requests/requestService.js` ✅ |
| Camps / registrations | register modal | camps + "My registrations" | status menu (PATCH, keeps seat count in sync) | confirm dialog | `features/camps/campService.js` ✅ |
| Camps themselves | — | list | — (seat count only) | — | Camps are read-only sample data 🟡 |

UI refreshes after every operation (`reload()` re-runs the data hooks).

## M. Testing (CLO06)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Jest + React Testing Library | 14 suites, 123 tests, all passing; ≈90 % statement coverage | `**/__tests__/*` | ✅ |
| Rendering, interactions, conditional rendering | Components and full pages via `renderApp()` | `components/__tests__`, `pages/__tests__` | ✅ |
| Form validation | Unit (validators) + UI (error messages, focus) | `utils/__tests__/validation.test.js`, `pages/__tests__/donors.test.jsx` | ✅ |
| Search/filter, CRUD, routing | Through real pages and adapters | `pages/__tests__/*` | ✅ |
| Loading/error states | `jest.spyOn` forced failure + retry | `pages/__tests__/donors.test.jsx` | ✅ |
| Mocking | `axios`, `fetch`, config module | `services/__tests__/*` | ✅ |
| E2E / cross-browser | Chromium smoke test run manually (not a committed test) | — | 🟡 |

## N. Performance (CLO06)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Lazy loading / code splitting | Every page is `React.lazy`; build emits one chunk per page + a vendor chunk | `app/routes.jsx`, `vite.config.js` | ✅ |
| `React.memo` | `DonorCard`, `RequestCard`, `CampCard` | `features/*/` | ✅ |
| `useMemo` / `useCallback` | Stable props for memoised cards; derived data | `pages/BloodRequestPage.jsx` | ✅ |
| Efficient lists | Stable keys, server-side pagination, debounced search | `pages/FindDonorsPage.jsx` | ✅ |
| Dependency management | Minimal dependencies (4 runtime) | `package.json` | ✅ |
| Profiling / Lighthouse / Core Web Vitals | Not measured | — | 📖 |

## O. Build & deployment (CLO06)
| CHO concept | Implementation | File | Status |
|---|---|---|---|
| Vite production build | `npm run build` → `dist/` (~500 KB, code-split) | `vite.config.js` | ✅ (run and verified) |
| Env variables | `VITE_DATA_SOURCE`, `VITE_API_URL`; no secrets | `.env`, `.env.api`, `src/appConfig.js` | ✅ |
| Vercel / Netlify compatibility | SPA rewrites configured | `vercel.json`, `netlify.toml`, `public/_redirects` | 🟡 Configured, **not deployed or verified on either platform** |
| Git/GitHub structure | `.gitignore`, clean tree, repo initialised | `.gitignore` | 🟡 You still need to push to your GitHub and commit incrementally |

## Beyond-syllabus topics
| Topic | Status |
|---|---|
| Suspense | 🟡 Used (with `React.lazy`) for route-level loading only |
| React Server Components, Concurrent features, React Compiler, Next.js, SSR/SSG/ISR, PWA/Service Workers, TypeScript | ➖ Not implemented, by design |
| Core Web Vitals / Lighthouse | 📖 Not measured |

---

## CLO summary
| CLO | Where it is demonstrated |
|---|---|
| CLO01 | Semantic/accessible markup, CSS design system, responsive layouts, JS fundamentals (`utils/`, `styles/`) |
| CLO02 | ES6+ modules, async/await, Fetch, storage APIs, IntersectionObserver/rAF/matchMedia (`services/`, `hooks/`) |
| CLO03 | Components, hooks, Router (nested, dynamic, protected) (`components/`, `pages/`, `app/`) |
| CLO04 | Context (auth/theme/toast), `useForm`, reusable UI kit (`context/`, `components/`) |
| CLO05 | Dual-adapter data layer, Axios/Fetch, full CRUD for donors/requests/registrations (`services/`, `features/`) |
| CLO06 | 123 tests, memo/lazy/code-splitting, Vite build, deployment config (`__tests__/`, `vite.config.js`) |
