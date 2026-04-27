# DevBoard

A production-grade React portfolio application combining a **Kanban Board** and a **GitHub Dashboard** in a single app. Built to demonstrate senior-level frontend engineering patterns for a modern React stack.

**Live demo:** _Deploy link here after Vercel deployment_

---

## Features

### Kanban Board
- Create multiple boards, rename and delete them
- Drag-and-drop cards within and across columns (powered by dnd-kit)
- Card details: title, description, priority (low / medium / high), due date, labels
- Overdue detection highlighted in red
- Full-screen card edit modal
- State persisted to `localStorage` — survives page refresh

### GitHub Dashboard
- Search any public GitHub username
- Profile card with bio, location, company, and follow stats
- Language distribution pie chart (Recharts)
- Aggregate stats: total stars, forks, original repos, most-starred repo
- Repository grid with sort (stars / updated / forks / name) and language filter
- 10-minute client-side cache — no redundant API calls

---

## Tech Stack

| Concern | Library | Why |
|---|---|---|
| UI framework | React 18 + TypeScript | Concurrent features, type safety |
| Build tool | Vite 5 | Sub-second HMR, native ESM |
| Routing | React Router v6 | Declarative nested routes |
| Client state | Redux Toolkit + `createEntityAdapter` | Normalized relational state |
| Server state | TanStack Query v5 | Caching, deduplication, background refetch |
| Theme/UI prefs | Zustand + `persist` | Lightweight, no boilerplate |
| Drag & Drop | dnd-kit | Accessible, modular, pointer + keyboard |
| Charts | Recharts | Composable React chart primitives |
| Styling | Tailwind CSS v3 | Utility-first, dark mode via `class` strategy |
| Testing | Vitest + React Testing Library | Fast, Jest-compatible, co-located |
| Deployment | Vercel | Zero-config, SPA rewrites via `vercel.json` |

---

## Architecture Decisions

### 1 · Normalized state with `createEntityAdapter`

**Problem:** A naïve Kanban model stores cards inside columns inside boards — deeply nested objects. Moving a card across columns requires cloning the entire tree.

**Decision:** Three independent entity adapters (`boardsAdapter`, `columnsAdapter`, `cardsAdapter`) with relationships expressed as ID arrays:

```
Board  { id, title, columnIds: string[] }
Column { id, title, cardIds: string[], boardId }
Card   { id, title, columnId, boardId, priority, … }
```

**Result:**
- Cross-column card moves are O(1) — splice one array, push another, update one field
- Selectors (`selectBoardColumns`, `selectColumnCards`) are pure functions with no derived nesting
- Redux DevTools shows flat, readable diffs instead of nested blobs

### 2 · Server state kept out of Redux

**Problem:** Mixing GitHub API responses into Redux creates a second truth: Redux holds cached data while React Query also wants to own it.

**Decision:** All server/async state (GitHub user, repos) lives exclusively in TanStack Query. Redux only owns **local client state** (Kanban data, active board). Zustand owns **UI preferences** (dark mode).

**Result:** Clear ownership boundaries. The GitHub page has zero Redux usage; the Kanban page has zero React Query usage. Each tool does what it is best at.

### 3 · Theme managed by Zustand, not React context

**Problem:** A React context theme provider re-renders every consumer on toggle, even components that only read `isDark` once.

**Decision:** Zustand store with `persist` middleware. `useThemeStore()` uses a stable selector and only re-renders if `isDark` changes.

**Result:** Theme toggle is O(1) — one store update, one `documentElement.classList.toggle`, zero cascading renders.

### 4 · dnd-kit over react-beautiful-dnd

**Problem:** `react-beautiful-dnd` is unmaintained (archived 2023) and does not support React 18 concurrent rendering.

**Decision:** `@dnd-kit/core` + `@dnd-kit/sortable`. Each card and column is wrapped with `useSortable`. The board's `DndContext` handles cross-list moves in `onDragOver` (live preview) and commits the final position in `onDragEnd`.

The `data` field on each sortable item carries `{ type: "card" | "column", columnId }` so the event handlers can distinguish card-to-card, card-to-column, and column-to-column interactions without string parsing.

### 5 · `localStorage` persistence without Redux middleware

**Problem:** `redux-persist` adds significant bundle weight and complex hydration logic.

**Decision:** A lightweight `persist(state)` helper is called at the end of every Immer-based reducer that mutates local state. On init, `buildInitialState()` reads from `localStorage` before falling back to seed data.

**Result:** ~10 lines of code, zero external dependency, identical UX.

### 6 · Test strategy

**Unit tests (kanbanSlice):** Pure reducer logic tested against a real Redux store with no mocks. Each test creates a fresh store with cleared `localStorage` to prevent seed data leakage.

**Component tests (GitHub):** Fetch is mocked via `vi.spyOn(globalThis, "fetch")`. Components are rendered inside a `QueryClient + Provider` wrapper. Tests assert on rendered text and DOM structure, not implementation details like state shape.

---

## Project Structure

```
src/
├── app/
│   ├── store.ts          # Redux store, typed RootState / AppDispatch
│   └── hooks.ts          # useAppSelector, useAppDispatch
├── features/
│   ├── kanban/
│   │   ├── slices/
│   │   │   └── kanbanSlice.ts   # Three EntityAdapters, all actions, selectors
│   │   ├── components/
│   │   │   ├── KanbanBoard.tsx  # DndContext, handleDragStart/Over/End
│   │   │   ├── KanbanColumn.tsx # useSortable (type: column), add/rename/delete
│   │   │   ├── KanbanCard.tsx   # useSortable (type: card), priority badge
│   │   │   ├── CardModal.tsx    # Edit modal: title, desc, priority, due date, labels
│   │   │   └── BoardSidebar.tsx # Board list, create/rename/delete board
│   │   └── __tests__/
│   │       └── kanbanSlice.test.ts  # 16 unit tests, pure reducer coverage
│   └── github/
│       ├── types/
│       │   └── github.types.ts  # GitHubUser, GitHubRepo, SortOption
│       ├── hooks/
│       │   ├── useGitHubUser.ts  # useQuery wrapping /users/:username
│       │   └── useGitHubRepos.ts # useQuery with client-side sort/filter
│       ├── store/
│       │   └── themeStore.ts    # Zustand dark/light + persist
│       ├── components/
│       │   ├── SearchBar.tsx    # Debounced input (500 ms) + Enter key
│       │   ├── ProfileCard.tsx  # Avatar, bio, stats grid
│       │   ├── StatsGrid.tsx    # Stars, forks, original repos, top repo
│       │   ├── LanguageChart.tsx # Recharts PieChart donut
│       │   └── RepoCard.tsx     # Language dot, stars, forks, topics, link
│       └── __tests__/
│           └── github.test.tsx  # 16 tests: components + hook behaviour
├── shared/
│   ├── components/
│   │   ├── Navbar.tsx       # Sticky nav, active NavLink, ThemeToggle
│   │   ├── ThemeToggle.tsx  # Sun/Moon icon, calls Zustand toggle
│   │   └── Spinner.tsx      # Accessible loading indicator
│   └── hooks/
│       ├── useDebounce.ts      # Generic debounce hook
│       └── useLocalStorage.ts  # Typed localStorage hook with storage events
├── pages/
│   ├── HomePage.tsx    # Feature cards + tech stack grid
│   ├── KanbanPage.tsx  # Collapsible sidebar + board area
│   └── GitHubPage.tsx  # Search + profile + repos
├── App.tsx      # BrowserRouter, Routes, dark mode class effect
├── main.tsx     # Redux Provider + QueryClientProvider mount
└── index.css    # Tailwind directives + Inter font + custom scrollbar
```

---

## Getting Started

```bash
# Install
npm install

# Dev server (http://localhost:5173)
npm run dev

# Run all tests
npm test

# Test with coverage report
npm run test:coverage

# Production build
npm run build
```

---

## Deployment (Vercel)

1. Push the repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo
3. Framework preset: **Vite** (auto-detected)
4. No environment variables needed — the app uses GitHub's public unauthenticated API
5. Click **Deploy**

The `vercel.json` at the project root configures SPA routing so direct URL access (e.g. `/kanban`) doesn't 404.

> **GitHub API rate limit:** The unauthenticated GitHub API allows 60 requests/hour per IP. TanStack Query's 10-minute stale time means each username lookup costs at most 2 requests (user + repos) per 10 minutes — well within limits for a portfolio demo. To raise the limit, add a `VITE_GITHUB_TOKEN` env var and pass it as `Authorization: Bearer <token>` in the fetch calls.

---

## Scripts Reference

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | TypeScript check + Vite production build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest in watch mode |
| `npm run test:coverage` | Run tests once + generate coverage report |
| `npm run lint` | ESLint across all `.ts` / `.tsx` files |

---

## What This Demonstrates for 26 LPA Interviews

| Skill | Where it appears |
|---|---|
| Redux Toolkit (normalized state, EntityAdapter, thunks) | `kanbanSlice.ts` — three adapters, 10+ actions |
| TanStack Query (caching, enabled, staleTime) | `useGitHubUser`, `useGitHubRepos` |
| Zustand | `themeStore.ts` with persist middleware |
| dnd-kit drag & drop | `KanbanBoard`, `KanbanColumn`, `KanbanCard` |
| TypeScript (strict mode) | Entire codebase, typed selectors, generic hooks |
| React Testing Library | 16 kanban reducer tests + 16 component tests |
| Recharts data visualization | `LanguageChart.tsx` |
| Tailwind CSS + dark mode | `tailwind.config.ts`, class strategy |
| Clean architecture | Feature-based folder structure, shared layer |
| Deployment | Vercel + `vercel.json` SPA rewrites |
