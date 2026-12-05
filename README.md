# NEERAKSHAK – Flood Rescue Resource Optimization Platform

A simple full-stack React project that manages **flood rescue requests, relief resources, resource allocation and rescue operations**.
It was built from the original NEERAKSHAK project and keeps its design (colours, fonts, navbar, cards, tables, banners, footer).

---

## 1. Introduction

During a flood many people ask for help at the same time while boats, food, water and medicine are limited.
This platform keeps everything in one place so officers can see **who needs help**, **what stock is left** and **which team is on the way**.

## 2. Features

| Page | URL | What it does |
|---|---|---|
| Dashboard | `/` | Totals, active operations, boats/food/water/medical stock, recent requests, statistics. Updates automatically. |
| Rescue Requests | `/requests` | List, add, edit, delete. Filter by severity and status (filters are kept in the URL). |
| Request Detail | `/requests/:id` | One request with its allocations and operations (dynamic route). |
| Resources | `/resources` | List, add, delete, update quantity, category filter, low-stock warning. |
| Allocation | `/allocation` | Choose request + resources + quantities. Stock decreases. Cannot go below zero. History table. *(protected page)* |
| Operations | `/operations` | Create operations linked to requests, change status. The request status follows. |
| About | `/about` | Purpose of the project and how it supports coordination. |
| Login | `/login` | Very simple demo login used only to show a protected route. |

## 3. Technology stack

* **Frontend:** React 19, JavaScript, Vite, HTML, CSS, React Router DOM, React Hooks
* **Backend:** Node.js, Express.js
* **Database:** SQLite through `better-sqlite3`
* **Libraries:** Zod (validation), TanStack React Query (server state), Redux Toolkit (global state demo), Zustand (global state demo), Tailwind CSS (small demo on the About page)
* **Communication:** Fetch API + REST (JSON)

## 4. Architecture

```
 Browser (React app)                                   Node.js server                 File
┌──────────────────────────────────────┐   fetch()   ┌───────────────────────┐    ┌───────────────┐
│ Pages  ->  Custom hooks  ->  api.js  │ ──────────► │ Express routes        │ ─► │ SQLite        │
│ (UI)      (React Query)   (fetch)    │ ◄────────── │ (Zod check + SQL)     │ ◄─ │ neerakshak.db │
│                                      │   JSON      └───────────────────────┘    └───────────────┘
│ Context API : officer + toast        │
│ Redux Toolkit: stock filter/limit    │
│ Zustand     : sidebar open/closed    │
└──────────────────────────────────────┘
```

**Three kinds of state (do not mix them):**

| Kind | Tool | What we store | Where |
|---|---|---|---|
| Local state | `useState` | Form text, open modal, quantities being typed | inside one component |
| Global state | Context API | Logged-in officer + toast message | `src/context/AppContext.jsx` |
| Global state | Redux Toolkit | Category filter + low-stock level | `src/store/resourceSlice.js` |
| Global state | Zustand | Sidebar open / closed | `src/store/uiStore.js` |
| Server state | React Query | Requests, resources, allocations, operations | `src/hooks/*.js` |

Each tool has its **own** data. No data is kept in two places.

## 5. Folder structure

```
Neerakshak/
├── public/images/            photographs (hero banners, field photos, footer)
├── server/
│   ├── server.js             Express app, middleware, serves the React build
│   ├── database.js           SQLite connection, tables, starter data
│   ├── helpers.js            HttpError + Zod body check
│   ├── test-api.js           automatic test of every endpoint
│   └── routes/               requests.js  resources.js  allocations.js  operations.js
├── src/
│   ├── main.jsx              entry point + providers
│   ├── App.jsx               routes (lazy loading, protected route)
│   ├── index.css             original design + Tailwind theme/utilities
│   ├── components/           Navbar Sidebar Footer Layout Card StatCard StatusBadge
│   │                         PageHero FormField DataState Modal RequestForm
│   ├── pages/                Dashboard Requests RequestDetail Resources
│   │                         Allocation Operations About Login
│   ├── context/AppContext.jsx
│   ├── hooks/                useRequests useResources useAllocations useOperations usePageTitle
│   ├── services/api.js       all fetch() calls
│   ├── store/                store.js  resourceSlice.js  uiStore.js
│   └── utils/                validation.js (Zod)  helpers.js (pure functions)
├── .env.example
├── vite.config.js
└── package.json
```

## 6. Database tables

```
requests     (id, name, location, people_affected, severity, status, contact_phone, created_at)
resources    (id, name, category, quantity, unit, created_at)          quantity >= 0 (CHECK)
allocations  (id, request_id -> requests, resource_id -> resources, quantity, created_at)
operations   (id, request_id -> requests, team_name, location, status, created_at)
```

* `severity`: Low, Medium, High, Critical · request `status`: Pending, In Progress, Rescued
* operation `status`: Planned, In Progress, Completed
* Deleting a request also deletes its allocations and operations (`ON DELETE CASCADE`).
* A resource that is in allocation history cannot be deleted (`ON DELETE RESTRICT`), so history is never lost.
* An operation changes its request: Planned → Pending, In Progress → In Progress, Completed → Rescued.
* "Active operations" on the dashboard = operations that are not Completed.

## 7. API endpoints

| Method | URL | Purpose |
|---|---|---|
| GET | `/api/health` | Is the server alive? |
| GET | `/api/requests` | All requests (newest first) |
| GET | `/api/requests/:id` | One request (404 if missing) |
| POST | `/api/requests` | Create (201) |
| PUT | `/api/requests/:id` | Update |
| DELETE | `/api/requests/:id` | Delete |
| GET | `/api/resources` | All resources |
| POST | `/api/resources` | Create |
| PUT | `/api/resources/:id` | Update (used to change quantity) |
| DELETE | `/api/resources/:id` | Delete (409 if used in allocation history) |
| GET | `/api/allocations` | Allocation history |
| POST | `/api/allocations` | `{ request_id, items: [{ resource_id, quantity }] }` – runs in a **transaction** |
| GET | `/api/operations` | All operations with request details |
| POST | `/api/operations` | Create |
| PUT | `/api/operations/:id` | Change status `{ status }` |

Errors are JSON: `{ "error": "message", "details": { "field": "message" } }` with status 400 / 404 / 409 / 500.

## 8. Installation

You need **Node.js 20.12 or newer** (22 recommended).

```bash
npm install
```

There is no `package-lock.json` on purpose: with a lockfile some npm versions try to compile `better-sqlite3` from source (needs C++ build tools). Without it npm uses the ready-made binary. If `npm install` still complains about `node-gyp`, update Node.js to 20.12+ / 22 LTS.

## 9–10. Run frontend and backend

```bash
npm run dev          # starts BOTH: React on http://localhost:5173 and API on http://localhost:5000
```

Or separately, in two terminals:

```bash
npm run server       # backend  -> http://localhost:5000
npm run client       # frontend -> http://localhost:5173
```

The SQLite file `server/neerakshak.db` is **created automatically** with sample data the first time the server starts.
To start again from sample data, stop the server and delete that file.

Optional: test every API endpoint (server must be running):

```bash
npm run test:api
```

## 11. Build for production

```bash
npm run build        # creates the dist/ folder (minified, split into small files)
npm start            # Express serves the API AND the dist/ folder on http://localhost:5000
```

Verify the build: open `http://localhost:5000`, click every page, then refresh on `/requests` (it must still open – Express sends `index.html` for unknown URLs so React Router can work). `npm run preview` shows only the frontend.

## 12. Deployment

**Option A – one service (simplest).** Host the whole project on **Render** as a *Web Service*: Build command `npm install && npm run build`, Start command `npm start`. Express serves the API and the React build from one address, so no CORS or `VITE_API_URL` is needed.
SQLite is a file: on Render's free plan the disk is erased on every deploy, so attach a *persistent disk* and set `DATABASE_FILE` to a path on it (for a college demo, sample data after redeploy is acceptable).

**Option B – two services.**
1. Backend on **Render** (Start command `npm start`). Set `CLIENT_ORIGIN=https://your-app.vercel.app`.
2. Frontend on **Vercel** (Framework: Vite, build `npm run build`, output `dist`). Set the environment variable `VITE_API_URL=https://your-api.onrender.com` **before** building.
3. Add a rewrite so refreshing `/requests` works on Vercel: `vercel.json` → `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`.

**Environment variables and security**

* `.env` is in `.gitignore`; `.env.example` is committed.
* Vite copies only variables that start with `VITE_` into the browser. They are **public** – never put a password or secret key in them.
* This project has **no secrets** (SQLite is a local file). The server reads `PORT`, `DATABASE_FILE` and `CLIENT_ORIGIN` from `.env` (`process.loadEnvFile()`).
* Always use `import.meta.env.VITE_...` in React and `process.env...` in Node.

## 13. Important React concepts (short answers)

* **SPA vs MPA** – MPA: every link loads a new HTML page from the server. SPA: the browser loads one HTML page once; React Router changes the screen without reloading (`index.html` + `<div id="root">`).
* **React philosophy / declarative UI** – You describe *what the screen should look like for the current state*; React updates the DOM. We never write `document.getElementById(...).innerText = ...`.
* **Component-based architecture** – The UI is built from small reusable functions (`Card`, `StatusBadge`, `FormField`).
* **JSX** – HTML-like syntax inside JavaScript. `{ }` runs any JavaScript expression: `{stats.totalRequests}`.
* **Rendering into the DOM** – `createRoot(document.getElementById('root')).render(<App />)` in `main.jsx`.
* **Render lifecycle** – Render (call the function) → commit (update the DOM) → effects run. A component re-renders when its state or props change, or its parent re-renders.
* **Virtual DOM & reconciliation** – React keeps a light copy of the UI in memory. After a state change it builds a new copy, compares it with the old one (*diffing*) and changes only the real DOM parts that differ. The `key` prop (`key={r.id}`) tells React which list item is which.
* **Props** – Inputs of a component (`<StatCard value={7} label="Boats" />`), read-only.
* **Composition** – `Card` receives `children` and an `action`, so one card shape holds any content.
* **Lifting state up** – `Allocation.jsx` owns `requestId` and `quantities`; the inputs receive values and call handlers.
* **Controlled component** – input value lives in React state (`value` + `onChange`): `RequestForm`.
* **Uncontrolled component** – input keeps its own value (`defaultValue`), read with `FormData` on submit: `QuantityForm` in `Resources.jsx`.
* **Derived state** – values calculated from other state instead of stored: dashboard stats, filtered list, "left after" in allocation.
* **Immutability** – never change state directly. `setForm(prev => ({ ...prev, [name]: value }))` creates a new object.
* **State batching** – React groups several `setState` calls in one event into one re-render. Use the function form (`prev => ...`) when the new value depends on the old one.
* **Optimization awareness** – `React.memo`, `useCallback`, `useMemo` (see below) – use them only when they solve a real problem.

## 14. Every hook used

| Hook | Where | Why |
|---|---|---|
| `useState` | all forms, filters, `LiveClock` | local component state (lazy initializer in `AppContext`, `RequestForm`) |
| `useEffect` | `LiveClock` (timer + cleanup), `Modal` (Escape key + cleanup), `AppContext` (toast timer + cleanup), `usePageTitle`, `About` (manual fetch + abort) | run side effects after render |
| `useContext` | `useApp()` in `AppContext.jsx` | read officer / toast anywhere |
| `useCallback` | `Requests.jsx`, `AppContext.jsx` | keep the same function identity so `React.memo` works |
| `useMemo` | `Dashboard.jsx`, `Requests.jsx`, `AppContext.jsx` | recalculate only when inputs change |
| `useId` | `FormField.jsx` | unique id for every label/input pair |
| `useParams` | `RequestDetail.jsx` | read `:id` from the URL |
| `useSearchParams` | `Requests.jsx` | filters in the URL |
| `useNavigate`, `useLocation` | `Navbar`, `Login`, `App` (ProtectedRoute) | navigation / remember the wanted page |
| `useSelector`, `useDispatch` | `Resources.jsx`, `Dashboard.jsx` | Redux Toolkit |
| `useQuery`, `useMutation`, `useQueryClient` | `src/hooks/*.js` | React Query |
| Custom hooks | `usePageTitle`, `useRequests`, `useResources`, `useAllocations`, `useOperations`, `useApp` | reuse logic |

**Dependency array:** `[]` = run once after the first render; `[title]` = run when `title` changes; no array = after every render.
**Effect cleanup:** the function returned from `useEffect` runs before the next effect and when the component is removed (`clearInterval`, `removeEventListener`, `abort`). Without it timers and listeners pile up (memory leak).
**Rules of Hooks:** call hooks only at the top level of a component or custom hook – never inside `if`, loops or normal functions – and only from React functions.
**Common pitfalls:** forgetting a dependency (stale value), forgetting cleanup, changing state directly, using `useEffect` for something that can be calculated during render (derived state), putting an object/function in a dependency array that is re-created every render, duplicate `id`s in forms (we fixed this with `useId`).

## 15. Context API

`AppContext.jsx` creates a context, a `AppProvider` component that holds `officer` and `toast` in `useState`, and a `useApp()` hook.
`main.jsx` wraps `<App />` in the provider. Navbar, Sidebar, Login and every page can call `useApp()` **without passing props through every level** (no "prop drilling"). The `value` object is created with `useMemo` so consumers do not re-render needlessly.
*Good for:* small, rarely-changing data (theme, user, language). *Not good for:* data that changes very often – every consumer re-renders.

## 16. Redux Toolkit

`src/store/resourceSlice.js` → `createSlice` with `initialState` `{ categoryFilter, lowStockLimit }` and reducers `setCategoryFilter`, `setLowStockLimit`, `resetResourceView`.
`store.js` → `configureStore({ reducer: { resources: resourceReducer } })`. `main.jsx` → `<Provider store={store}>`.
`Resources.jsx` reads with `useSelector((state) => state.resources.lowStockLimit)` and changes with `dispatch(setLowStockLimit(20))`. `Dashboard.jsx` reads the same value – this is real **shared global state** between two pages.
Flow: **component → dispatch(action) → reducer → new state → components using useSelector re-render.**
Redux Toolkit lets you write "mutating" code in reducers because **Immer** turns it into an immutable update.
*Async logic overview:* reducers must be pure, so server calls use `createAsyncThunk` (it creates pending / fulfilled / rejected actions). We did not use it because React Query already handles server data (see the comment at the end of `resourceSlice.js`).

## 17. Zustand

`src/store/uiStore.js` is a store created with `create()`. It holds `sidebarOpen` and the actions `toggleSidebar`, `closeSidebar`. No Provider is needed. `Navbar` uses `useUiStore((s) => s.toggleSidebar)`, `Sidebar` and `Layout` use `sidebarOpen`. The *selector* means a component re-renders only when its selected value changes.

## 18. TanStack React Query

* `useQuery({ queryKey: ['requests'], queryFn: api.getRequests })` fetches data and returns `data`, `isLoading`, `error`.
* **Caching:** same `queryKey` = same cached data. Opening the Dashboard after Requests shows data instantly.
* **staleTime** (5 s in `main.jsx`): how long cached data is "fresh".
* **Background synchronization:** `refetchInterval: 15000` on the Dashboard, and automatic refetch when the browser window gets focus again.
* **useMutation + invalidateQueries:** after adding a request we invalidate `['requests']`; React Query refetches and the Dashboard numbers change by themselves.
* **Why not `useEffect` + `useState`?** Manually you must write: 3 states (data, loading, error), an effect, a cleanup/abort, retry logic, a cache, de-duplication and refetching. See the manual version in `About.jsx` (just for a health check) and compare with `useRequests.js`.
* **Client state vs server state:** client state (form text, open modal) belongs to the browser only. Server state lives in the database, can be changed by others, can become old – so it needs caching and refreshing.

## 19. SQLite

SQLite is a database stored in **one file**. No server to install. `better-sqlite3` runs queries **synchronously**: `db.prepare('SELECT ...').all()`.
* **Parameterized queries** (`WHERE id = ?`) – values are sent separately from the SQL text, which prevents SQL injection.
* **CHECK constraints** and **FOREIGN KEY**s protect data even if the code has a bug.
* **Transaction** (`db.transaction(fn)`) – all steps succeed or none do. Allocation reduces stock and writes history; if any line has not enough stock the error rolls back everything (tested: `server/test-api.js`).
* The stock update is also written as `UPDATE ... SET quantity = quantity - ? WHERE id = ? AND quantity >= ?`, so stock can never become negative.

## 20. Other required topics

**Routing** (`App.jsx`): `BrowserRouter` in `main.jsx`; `Routes`/`Route`; `Link` and `NavLink` (the active link gets the `active` class); layout route `Layout` with `<Outlet />`; dynamic route `/requests/:id`; query parameters `?severity=High&status=Pending`; protected route `ProtectedRoute`; `lazy()` + `Suspense` (each page is a separate small file downloaded when opened – see `dist/assets`).

**Styling:** the original CSS is kept in `src/index.css` (same tokens: `--navy-deep`, `--river-blue`, fonts Poppins + Plus Jakarta Sans). **Tailwind** is imported *without* its reset (`theme.css` + `utilities.css` only), so it cannot change the old design; it is used on the **About** page (`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4`, `rounded-xl`, `hover:shadow-md`) and for `sr-only`. Tailwind is *utility-first*: styling by combining small classes instead of writing CSS; breakpoints `md:` / `lg:` are mobile-first.

**Accessibility:** semantic tags (`header`, `nav`, `main`, `footer`, `table` + `caption`), skip link, every input has a `<label>`, errors use `role="alert"` and `aria-invalid`, toast uses `aria-live`, modal has `role="dialog"`, images have `alt`, visible focus outline.

**JavaScript used for real:** arrow functions everywhere; `const`/`let` (`let hasStockError` in `Allocation.jsx`); `map` (render lists), `filter` (filters, low stock), `reduce` (`countBy`, `sumBy`), `forEach` (`Allocation.jsx` stock check, `validation.js`); destructuring (`const { name, value } = event.target`); spread `{ ...previous, [name]: value }`; rest `({ id, ...body })` in `api.js` and `sumAll(...numbers)`; ES modules (`import`/`export`); immutability; pure functions (`helpers.js`); shallow copy (spread); **deep copy** (`structuredClone` in `RequestForm.jsx`); **referential equality** (`React.memo` + `useCallback`; `{} === {}` is false); **state comparison** (`isSameObject` keeps "Save" disabled until something changed; React skips a re-render when `setState` gets the same value by `Object.is`).

**Forms:** controlled forms for requests, resources, allocation, operations, login; uncontrolled quantity box; reusable `FormField`; conditional fields (status only when editing, phone note for Critical); Zod schemas in `src/utils/validation.js`, used by **both** React and Express.

## 21. Debugging and performance (React DevTools + Profiler)

1. Install the **React Developer Tools** browser extension. Open F12 → **Components** tab: select a component to see its props, state and hooks; you can edit them live.
2. **Profiler** tab: press ● Record, use the app (for example type in a form), press Stop. Each bar is one render; wide/yellow bars are slow, grey components did not render.
3. Settings (⚙) → *Highlight updates when components render* shows a flash around re-rendering components.
4. **Experiment 1 – small components:** the clock in the navbar ticks every second. Because `LiveClock` is its own component, only it re-renders. Move `useState` for the time into `Navbar` and watch the whole navbar flash.
5. **Experiment 2 – `React.memo`:** on the Requests page, in the Profiler change a filter: `RequestRow` rows that did not change stay grey (memo + `useCallback`). Remove `memo` and every row re-renders.
6. Typical *unnecessary re-render* causes: new object/function created in the parent and passed as a prop; state kept too high in the tree; context value that changes often.
7. Other optimizations used: `lazy` pages, `useMemo` for calculations, `loading="lazy"` on photos, compressed images, React Query cache.
8. Note: in development `StrictMode` renders twice on purpose to find bugs; this does not happen in the production build.

## 22. Syllabus-to-code mapping

| Syllabus topic | Concept | File name | Where it is implemented | Simple viva explanation |
|---|---|---|---|---|
| JavaScript | Arrow functions | `src/utils/helpers.js` | `countBy`, `sumBy`, every handler | Short function syntax: `(a) => a + 1`. |
| JavaScript | `let` and `const` | `src/pages/Allocation.jsx` | `let hasStockError`, `const` elsewhere | `const` cannot be reassigned, `let` can. We use `const` by default. |
| JavaScript | `map`, `filter`, `reduce`, `forEach` | `helpers.js`, `Dashboard.jsx`, `Allocation.jsx` | `countBy` (reduce), low stock (filter), tables (map), stock check (forEach) | They process arrays without manual loops and without changing the original. |
| JavaScript | Destructuring | `Requests.jsx` | `RequestRow` props, `const { name, value } = event.target` | Take values out of objects/arrays in one line. |
| JavaScript | Spread and rest | `RequestForm.jsx`, `api.js`, `helpers.js` | `{ ...previous }`; `({ id, ...body })`; `sumAll(...numbers)` | Spread copies/expands; rest collects the remaining items. |
| JavaScript | ES modules | every file | `import` / `export default` | Split code into files; Vite bundles them. |
| JavaScript | Immutability, shallow copy | `RequestForm.jsx`, `Allocation.jsx` | `setQuantities(prev => ({ ...prev, [id]: v }))` | We create a new object so React can see the change. |
| JavaScript | Deep copy | `RequestForm.jsx` | `structuredClone(request)` | Copies nested data fully; editing the copy cannot change the cached original. |
| JavaScript | Functional programming | `src/utils/helpers.js` | `getDashboardStats` and friends | Pure functions: same input → same output, no side effects. |
| JavaScript | Referential equality, state comparison | `Requests.jsx`, `helpers.js`, `RequestForm.jsx` | `memo` + `useCallback`; `isSameObject` | `===` on objects compares memory address, so we compare values when needed. |
| React fundamentals | SPA vs MPA | `index.html`, `App.jsx` | one `index.html`, routes in React | SPA loads once and swaps screens in the browser. |
| React fundamentals | JSX, expressions in JSX | all pages | `{stats.totalRequests}` | JSX is JavaScript that looks like HTML; `{}` holds expressions. |
| React fundamentals | Rendering into DOM, Vite setup | `src/main.jsx`, `vite.config.js` | `createRoot(...).render(<App />)` | Vite is the dev server and build tool. |
| React fundamentals | Declarative UI, functional components | all components | `Card`, `StatCard` | UI = function of state. |
| React fundamentals | Render lifecycle, virtual DOM, reconciliation | `Navbar.jsx` (`LiveClock`), README §13 | clock re-renders alone; `key` on lists | React diffs old vs new virtual tree and updates only changes. |
| Components | Props, reuse, composition | `Card.jsx`, `StatusBadge.jsx`, `PageHero.jsx` | `<Card title action>children</Card>` | Props in, UI out. Children let the parent fill the card. |
| Components | Conditional rendering | `RequestForm.jsx`, `Requests.jsx`, `DataState.jsx` | `isEdit && ...`, `formMode && <Modal>` | Show parts of the UI depending on state. |
| Components | Lifting state up | `Allocation.jsx` | `requestId`, `quantities` | Parent owns state, children get value + handler. |
| Components | Responsibility boundaries | `components/` vs `pages/` vs `hooks/` vs `services/` | UI / data / API separated | Each file has one job. |
| Styling | CSS in React, preserved design | `src/index.css` | original tokens and classes | Same look as the original portals. |
| Styling | Tailwind, utility-first, breakpoints | `pages/About.jsx`, `index.css` | `grid-cols-1 md:grid-cols-2 lg:grid-cols-4` | Style with small classes; `md:` applies from a width up. |
| Styling | Semantic HTML, accessibility | `Layout.jsx`, `FormField.jsx`, `DataState.jsx` | labels, `role="alert"`, skip link | Works for keyboard and screen-reader users. |
| State and events | Event handling, `useState` | `RequestForm.jsx` | `handleChange`, `handleSubmit` | Handlers run on user actions and call `setState`. |
| State and events | Batching, re-render triggers, immutability | `RequestForm.jsx` | `setForm(prev => ...)` | Several updates → one render; new object → re-render. |
| State and events | Derived state | `Dashboard.jsx`, `Requests.jsx` | `stats`, `visibleRequests`, "left after" | Calculate, do not store duplicates. |
| Hooks | `useEffect`, cleanup, dependency array | `Navbar.jsx`, `Modal.jsx`, `AppContext.jsx`, `About.jsx` | timer, key listener, toast timer, fetch+abort | Effects sync with the outside world; cleanup undoes them. |
| Hooks | `useContext` | `AppContext.jsx` | `useApp()` | Read shared data without prop drilling. |
| Hooks | `useCallback`, `useMemo`, `memo` | `Requests.jsx`, `Dashboard.jsx` | stable handlers, cached lists | Avoid repeated work and re-renders. |
| Hooks | Custom hooks, Rules of Hooks | `src/hooks/*.js` | `usePageTitle`, `useRequests` | Reusable logic in a `use...` function. |
| Hooks | `useId` | `FormField.jsx` | unique label ids | Prevents duplicate ids (bug found in testing). |
| Forms | Controlled, uncontrolled | `RequestForm.jsx`, `Resources.jsx` | `value/onChange`; `defaultValue + FormData` | Controlled = React owns the value; uncontrolled = the DOM does. |
| Forms | Reusable inputs, conditional forms | `FormField.jsx`, `RequestForm.jsx` | status only in edit mode; Critical phone | One input component for all forms. |
| Forms | Zod validation + error messages | `src/utils/validation.js` | `requestSchema`, `validate()` | A schema describes valid data; same rules on client and server. |
| Client-server | HTTP methods, REST, Fetch API | `src/services/api.js`, `server/routes/*` | GET/POST/PUT/DELETE | URL = thing, method = action. |
| Client-server | Loading, error, empty states | `DataState.jsx` | used on every list | Always show what is happening. |
| Client-server | `useEffect` side effect for fetching | `About.jsx` (`ServerStatus`) | manual fetch + abort | Shows how much code React Query saves. |
| Client-server | React Query, caching, background sync | `src/hooks/*.js`, `main.jsx`, `Dashboard.jsx` | `useQuery`, `invalidateQueries`, `refetchInterval` | Server state manager. |
| Client-server | SQLite, parameterized SQL, transaction | `server/database.js`, `routes/allocations.js` | `db.transaction`, `?` placeholders | Safe, all-or-nothing stock update. |
| Routing | BrowserRouter, Routes, Route | `main.jsx`, `App.jsx` | route table | Maps URL → component. |
| Routing | Link, NavLink | `Sidebar.jsx`, `Footer.jsx` | `NavLink` with `active` class | Navigation without page reload. |
| Routing | Dynamic route, params | `RequestDetail.jsx` | `/requests/:id`, `useParams` | `:id` is a variable part of the URL. |
| Routing | Query parameters | `Requests.jsx` | `useSearchParams` | Filters live in the URL, shareable. |
| Routing | Layout / nested routes | `Layout.jsx`, `App.jsx` | `<Outlet />` | Shared navbar/footer around pages. |
| Routing | Protected route | `App.jsx`, `Login.jsx` | `ProtectedRoute` on `/allocation` | Redirect to login if no officer. (Demo – not real security.) |
| Routing | Lazy loading, Suspense | `App.jsx`, `Layout.jsx` | `lazy(() => import(...))` | Page code is downloaded only when needed. |
| Unit VI | Context API | `src/context/AppContext.jsx` | officer + toast | Shared UI/user info. |
| Unit VI | Redux Toolkit (`configureStore`, `createSlice`, actions, reducers, `dispatch`, `useSelector`) | `src/store/store.js`, `resourceSlice.js`, `Resources.jsx` | category filter + low-stock level | Predictable global store; actions describe changes. |
| Unit VI | Zustand | `src/store/uiStore.js` | sidebar open/close | Tiny global store, no Provider. |
| Unit VI | Local vs global vs server state | README §4 | table | Right tool for each kind of data. |
| Unit VI | React DevTools, Profiler, re-renders | README §21 | `LiveClock`, `RequestRow` | Measure first, then optimize. |
| Unit VI | Vite production build | `package.json`, `server/server.js` | `npm run build`, `npm start` | Minified, split bundles in `dist/`. |
| Unit VI | Environment variables | `.env.example`, `api.js`, `server.js` | `VITE_API_URL`, `PORT` | `VITE_` values are public. |
| Unit VI | Deployment (Vercel, Render) | README §12 | two options | Frontend on Vercel, backend on Render, or both on Render. |

## 23. Viva questions and answers

1. **What is React?** A JavaScript library for building user interfaces from components.
2. **SPA vs MPA?** SPA loads one HTML page and updates the screen with JavaScript; MPA asks the server for a new page on every click.
3. **What is JSX?** A syntax that lets us write HTML-like code in JavaScript; Vite/Babel convert it to function calls.
4. **What is the virtual DOM?** A lightweight in-memory copy of the UI. React compares old and new copies (reconciliation) and updates only the changed parts of the real DOM.
5. **Why do list items need `key`?** So React can match items between renders. We use the database `id`.
6. **Props vs state?** Props come from the parent and are read-only; state belongs to the component and changes with `setState`.
7. **Why not change state directly?** React compares references; if the object is the same, it will not re-render. So we create a new object (`{ ...old, x }`).
8. **What is state batching?** React groups multiple state updates in one event into one re-render.
9. **What is derived state?** A value calculated from existing state/data (the dashboard numbers), so we do not store it twice.
10. **Controlled vs uncontrolled?** Controlled: React state holds the value. Uncontrolled: the DOM holds it and we read it when needed (`QuantityForm`).
11. **What does `useEffect` do? What is the dependency array?** It runs code after render. The array decides when it runs again. Cleanup removes timers/listeners.
12. **`useMemo` vs `useCallback`?** `useMemo` remembers a calculated value; `useCallback` remembers a function.
13. **What does `React.memo` do?** Skips re-rendering a component if its props did not change.
14. **Rules of Hooks?** Call hooks at the top level, not in conditions/loops; only in components or custom hooks.
15. **What is a custom hook?** A function starting with `use` that uses other hooks to reuse logic (`useRequests`).
16. **Why Zod?** It validates data with a schema and gives readable error messages; we reuse one schema on client and server.
17. **What is REST?** Using URLs for resources and HTTP methods for actions: GET read, POST create, PUT update, DELETE remove.
18. **Why React Query instead of `useEffect`?** It gives loading/error states, caching, refetching, retries and cache invalidation with very little code.
19. **Client state vs server state?** Client state is local UI data; server state is stored on the server, shared, and can become old.
20. **What is Context API? Its drawback?** Shares data without prop drilling. Every consumer re-renders when the value changes, so use it for slow-changing data.
21. **Redux Toolkit flow?** Component dispatches an action → reducer creates new state → `useSelector` components re-render.
22. **Why does Redux Toolkit allow "mutating" code?** It uses Immer, which turns it into immutable updates.
23. **Why Zustand here?** Very small API for simple global UI state, no Provider and no boilerplate.
24. **Why three tools? Do they hold the same data?** No. Context = officer/toast, Redux = stock filter/limit, Zustand = sidebar. Each is a separate demo.
25. **How do you stop allocation above stock?** Browser check for fast feedback; server check inside a SQLite transaction with `UPDATE ... WHERE quantity >= ?`, plus `CHECK (quantity >= 0)` in the table.
26. **What is a transaction?** A group of database steps that all succeed or are all rolled back.
27. **What is SQL injection and how do we avoid it?** Attacker text becomes part of the SQL. We use `?` placeholders so input is only data.
28. **What is a protected route?** A route that redirects to login when the user is not logged in. Ours is only a demo; real security must be checked on the server.
29. **What is lazy loading?** Loading a page's code only when it is opened (`lazy` + `Suspense`), so the first load is faster.
30. **Why is `import.meta.env.VITE_API_URL` safe/unsafe?** It is copied into the browser, so it is public – never put secrets in it.
31. **How do you find unnecessary re-renders?** React DevTools Profiler / "highlight updates"; fix with smaller components, `memo`, `useCallback`, `useMemo`.
32. **What is CORS?** A browser rule blocking calls to another domain unless the server allows it. In development the Vite proxy avoids it; in production we set `CLIENT_ORIGIN`.
33. **Why is Tailwind imported without the reset?** Its reset would change the existing design; we only need its utility classes.
34. **What happens on page refresh at `/requests` in production?** Express sends `index.html` for unknown URLs, then React Router shows the right page.

---

*Photographs are the project's own rescue images (public/images). To add more (for example a medical-supplies or relief-camp photo), put the file in `public/images/` and use `/images/your-file.jpg` in `PageHero` or the Dashboard photo strip.*
