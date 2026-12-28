<div align="center">
  <img src="./docs/assets/banner.svg" alt="ChroniQ — Calm dark-mode productivity workspace" width="100%" />

  <br />

  <h1>ChroniQ</h1>

  <p>
    A calm, dark-mode productivity workspace that brings daily tasks, interactive Gantt timelines, Kanban boards, meetings, rich-text notes, focus timers, notifications, and friend chat together in one responsive app.
  </p>

  <p>
    <img src="https://img.shields.io/badge/release-v2.0.0--beta-5da87a?style=flat-square" alt="Release v2.0.0-beta" />
    <img src="https://img.shields.io/badge/Next.js-15.3.3-161918?style=flat-square&logo=next.js&logoColor=eef0ef" alt="Next.js 15.3.3" />
    <img src="https://img.shields.io/badge/React-19-161918?style=flat-square&logo=react&logoColor=6e9cc4" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-161918?style=flat-square&logo=typescript&logoColor=6e9cc4" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-161918?style=flat-square&logo=tailwindcss&logoColor=6e9cc4" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Supabase-SSR_%26_Realtime-161918?style=flat-square&logo=supabase&logoColor=5da87a" alt="Supabase" />
  </p>

  <p>
    <a href="#introduction-features-and-uses">Introduction</a> ·
    <a href="#core-features">Features</a> ·
    <a href="#screenshots">Screenshots</a> ·
    <a href="#installation-and-setup">Installation</a> ·
    <a href="#tech-stack">Tech Stack</a> ·
    <a href="#project-structure">Project Structure</a> ·
    <a href="#troubleshooting">Troubleshooting</a>
  </p>
</div>

---

## Introduction, Features, and Uses

### About the Project

**ChroniQ** is a full-stack task and schedule workspace designed around a calm, low-glare dark aesthetic inspired by tools like Notion and Linear. Rather than scattering daily execution across separate to-do lists, Gantt planners, note apps, timers, and chat tools, ChroniQ unifies them behind a single persistent dashboard shell with matte charcoal surfaces, hairline borders, muted sage-emerald accents, and minimal motion.

Every dashboard route renders its frame immediately with layout-matched skeleton placeholders while data loads in the background, keeping tab switches snappy and preventing blank buffering flashes.

### Core Features

- **Unified Task Views (`/u/task`):**
  - **Overview (`All you got today`):** Focuses on active tasks due/starting today with quick completion checkboxes, status/priority pills, and progress percentages.
  - **List:** Compact tabular task rows with priority tags, date ranges, completion percentages, assignees, and contextual actions.
  - **Board (`Columns` & `Gantt Board`):** Drag-and-drop status columns (`Not Started`, `In Progress`, `Completed`) with inline progress strips, priority filtering, search, and a collapsible swimlane Gantt mode sharing the same date/bar utilities.
  - **Timeline (Gantt Chart):** Single-scrollbar horizontal timeline with `Day` / `Week` / `Month` anchored zoom, a `Today` jump button and vertical marker, drag-to-reschedule bars, left/right edge resize handles (4px drag/click threshold), keyboard arrow support, optional finish-to-start SVG dependency connectors, hover tooltips, and a collapsible **Unscheduled Tasks** section.
  - **Completed:** Archive of finished tasks with completion dates and one-click reopening.
- **In-Place Right-Side Edit Drawer:** Clicking or tapping anywhere on a task card, row, calendar item, or Gantt bar opens the shared right-side edit drawer (`SheetContainer`) directly in place without changing the route, isolating nested checkboxes/menus via event guards and restoring keyboard focus on close.
- **Right-Hand Daily Utility Rail (`RightSection`):**
  - **Daily Snapshot Header:** Weekday eyebrow, tabular date, and live `due today · active` counts.
  - **Interactive Mini Calendar & Agenda Strip:** Dimmed out-of-month dates, calm sage-emerald `Today` indicator, timezone-safe task/meeting dots, and an inline selected-day agenda list where clicking any entry opens its edit drawer.
  - **Focus Timer Card:** Dropdown picker synced to saved Supabase `timer` rows, play/pause/reset controls, jitter-free `tabular-nums` readout (`00:00:00 / 00:00:00`), and a subtle bottom progress track.
  - **Compact Notifications Card:** Live top-3 preview linking to `/u/notification`, collapsing gracefully on tablet/mobile (`<xl`) into a toggle bar below the main workspace.
- **Meetings & Calendar (`/u/meeting`, `/u/calendar`):** Manage upcoming and attended meetings alongside a monthly calendar overview.
- **Rich-Text Notes (`/u/notes`):** Tiptap-powered note editor supporting headings, formatting, task lists, links, images, and code blocks.
- **Time Blocking & Pomodoro (`/u/pomodoro`):** Create and manage named focus timers persisted in Supabase and synced live with the sidebar Focus Timer.
- **Live Notifications Center (`/u/notification`):** Real actionable feed derived from overdue/due-today/tomorrow tasks, meetings within 48 hours, pending friend requests (with inline **Accept** / **Decline**), and recent messages, with `localStorage`-persisted read states and category filters.
- **Friends & Real-Time Chat (`/u/friends`):** Username search, friend requests, Supabase Realtime message syncing with deterministic deduplication/merge, safe markdown/code/URL rendering, inline error retry, auto-resizing `Enter` / `Shift+Enter` composer, and smart auto-scroll.
- **Trash & Recovery (`/u/trash`):** Soft-delete workflow for restoring or reviewing deleted items.
- **Profile Settings (`/u/setting`):** Symmetrical image/initials avatar, copyable monospace user ID, in-place profile editing drawer, password update dialog (`supabase.auth.updateUser`), real persisted desk-buddy companion preferences, and an honestly disabled Danger Zone (see [Roadmap](#roadmap)).
- **Interactive 3D Desk-Buddy Companion:** Zero-dependency procedural CSS 3D voxel cube with an 8×5 SVG pixel-LED face matrix, smooth `requestAnimationFrame` cursor tracking, login privacy/peek reactions, action-aware cooldown-throttled micro-comments across tasks/Gantt/board/chat, persistent minimize/mute controls, and a static 2D SVG fallback for `prefers-reduced-motion`.
- **Auth & Optional Local Dev Mode:** Email/password, GitHub OAuth, and Google OAuth support via `@supabase/ssr`, plus a strictly development-only local bypass (`admin` / `admin`) when Supabase env vars are unset in `NODE_ENV !== "production"`.

```mermaid
flowchart LR
  O["Overview (Today)"] --> B["Board (Columns / Swimlanes)"]
  O --> T["Timeline (Gantt Chart)"]
  B --> D["Right-Side Edit Drawer"]
  T --> D
  O --> D
  D --> C["Completed Archive"]
  C --> D
```

### Use Cases / Who It's For

- **Solo daily planning:** Check `"All you got today"` alongside the right-hand calendar agenda to focus on immediate deadlines without visual noise.
- **Milestone & sprint scheduling:** Plot task spans across `Day` / `Week` / `Month` scales, drag bars to reschedule, resize durations, and catch bottlenecks early.
- **Visual task triage:** Drag cards across `Not Started`, `In Progress`, and `Completed`, or toggle `Gantt Board` to inspect schedules grouped by status.
- **Deep work sessions:** Set up time-blocked timers on `/u/pomodoro` and run or reset them directly from the sidebar `Focus Timer` on any view.
- **Lightweight collaboration:** Capture meeting agendas, share formatted notes/snippets in real-time chat, and track friend requests from the Notifications Center.

### Screenshots

<figure align="center">
  <img src="./docs/assets/login.png" alt="ChroniQ login screen with subtle dot-matrix backdrop and 3D voxel desk-buddy mascot" width="900" />
  <figcaption><em>Login screen (`/login`, 1280×800) — subtle micro-pixel backdrop, interactive CSS 3D desk-buddy companion, and calm matte auth card.</em></figcaption>
</figure>

> **Authenticated dashboard screenshots:** Because routes under `/u/*` require a signed-in session, only the unauthenticated `/login` screen was captured automatically via headless Chromium to avoid exposing private account data. See [`docs/assets/README.md`](./docs/assets/README.md) for the exact route, viewport, and filename checklist to drop in `overview.png`, `timeline-gantt.png`, `board.png`, `task-drawer.png`, `profile-settings.png`, `chat-panel.png`, and `mobile-view.png`.

<!-- Uncomment each block after saving the corresponding image in docs/assets/:
| Overview & Utility Rail | Interactive Gantt Timeline |
| :---: | :---: |
| ![Overview](./docs/assets/overview.png) | ![Timeline Gantt](./docs/assets/timeline-gantt.png) |
| **Task Board** | **In-Place Edit Drawer** |
| ![Task Board](./docs/assets/board.png) | ![Task Drawer](./docs/assets/task-drawer.png) |
| **Profile Settings** | **Friends & Chat** |
| ![Profile Settings](./docs/assets/profile-settings.png) | ![Chat Panel](./docs/assets/chat-panel.png) |
-->

---

## Installation and Setup

### Prerequisites

- **Node.js** `>= 20` (tested on `v24.18.0`)
- **npm** (repository uses `package-lock.json`; tested on `11.16.0`)
- **Git**
- **Supabase project** (optional for local UI testing — see local dev mode below; required for real auth, persistence, and Realtime)

### Step-by-Step Local Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/heythere-itsme/chroniq_project.git
   cd chroniq_project
   ```

2. **Install dependencies**

   ```bash
   npm ci
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your values (never commit `.env`):

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   | Variable | Required | Purpose | Example Placeholder |
   | :--- | :---: | :--- | :--- |
   | `NEXT_PUBLIC_SUPABASE_URL` | For live backend | Supabase project REST/Realtime URL | `https://your-project-ref.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | For live backend | Supabase publishable client API key (`NEXT_PUBLIC_SUPABASE_ANON_KEY` is also supported as a fallback in `src/lib/supabase/config.ts`) | `sb_publishable_your_key_here` |
   | `DATABASE_URL` | Optional | Direct Postgres connection string used only by `drizzle.config.ts` (URL-encode special characters like `#` as `%23`) | `postgresql://postgres:your_password@db.your-project-ref.supabase.co:5432/postgres` |

   > **Local dev mode (no Supabase keys):** If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are left unset while running `npm run dev` (`NODE_ENV !== "production"`), ChroniQ enables a local mock session so you can explore the UI with username `admin` and password `admin`. This bypass never activates in production builds or when Supabase env vars are set.

4. **Set up the Supabase database (for live backend)**

   1. Open **Supabase Dashboard → SQL Editor → New query**.
   2. Paste and run the full contents of [`supabase/schema.sql`](./supabase/schema.sql).
      This creates all 8 tables with Row Level Security (`user_info`, `tasks`, `sub_tasks`, `meetings`, `notes`, `timer`, `chat`, `messages`), adds the `on_auth_user_created` profile trigger with backfill, and enables Supabase Realtime on the workspace tables.
   3. Under **Authentication → URL Configuration**, set Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs.
   4. Enable Email (and optionally GitHub / Google OAuth) providers in **Authentication → Providers**.

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open **`http://localhost:3000`** in your browser (unauthenticated users are redirected to `/login`).

### Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `npm run dev` | Starts Next.js 15 dev server with Turbopack on port `3000` |
| `build` | `npm run build` | Creates an optimized production build and validates routes/types |
| `start` | `npm run start` | Serves the production build created by `npm run build` |
| `lint` | `npm run lint` | Runs ESLint (`eslint-config-next`) across the codebase |

### Production Build & Deployment Notes

```bash
npx tsc --noEmit --pretty false
npm run lint
npm run build
npm run start
```

No `Dockerfile` or `docker-compose.yml` is currently included in the repository. ChroniQ deploys as a standard Next.js 15 App Router application (configure the same environment variables in your host and add your production `/auth/callback` URL in Supabase Auth).

### Project Structure

```text
chroniq_project/
├── docs/
│   └── assets/                # README banner, captured login screenshot, and capture checklist
├── public/                    # App icons and logos (chroniq.svg, favicon.svg)
├── supabase/
│   └── schema.sql             # Authoritative schema, RLS policies, auth trigger, Realtime setup
├── drizzle/                   # Legacy SQL snapshot (superseded by supabase/schema.sql)
├── src/
│   ├── app/
│   │   ├── (auth-user)/       # /login, /signUp, /passwordreset, /auth/callback, /api/ensure-user
│   │   ├── u/(dashboard)/     # Protected workspace: home, task, meeting, notes, pomodoro,
│   │   │                      #   calendar, notification, friends, trash, setting, loading.tsx
│   │   ├── globals.css        # Design tokens, subtle dot-matrix textures, motion & skeleton CSS
│   │   ├── layout.tsx         # Fonts, React Query provider, Sonner toaster
│   │   └── tanstackProvider.tsx
│   ├── components/
│   │   ├── AuthPage/          # Login/signup forms with mascot focus/privacy/peek wiring
│   │   ├── Calendar/          # Full calendar view and click-to-edit CalRow
│   │   ├── DashboardPage/     # Sidebar nav, MobileNav, RightSection rail, TabSection
│   │   ├── Friends/           # Friends inbox, search, requests, real-time ChatArea
│   │   ├── HomePage/          # Dashboard summary cards and Create shortcut
│   │   ├── Mascot/            # Mascot3D (CSS 3D voxel rig), AuthMascotHero, MascotCompanion
│   │   ├── Meeting/           # Meeting rows and edit sheet
│   │   ├── Notes/             # Tiptap note editor and display cards
│   │   ├── Settings/          # Redesigned Profile Settings, ProfileAvatar, CopyIdButton, Password dialog
│   │   ├── Sidebar/           # DailyHeader, SidebarCalendar, TimerRow, SideNotifi
│   │   ├── Timer/             # Time-blocking segment clock and timer form
│   │   ├── Trash/             # Soft-delete trash list and restore controls
│   │   ├── task/              # GanttTimeline, GanttBar, TaskBoard, taskrowOver, SheetContainer, skeletons
│   │   └── ui/                # Radix/shadcn primitives, SpotIllustration, skeleton, async-state
│   ├── lib/
│   │   ├── (fetchings)/       # Server cached fetch + React Query/Realtime client hooks
│   │   ├── friends/           # Friends & messages helpers + deterministic message merge
│   │   ├── supabase/          # SSR/browser clients, middleware, config, localDevClient
│   │   └── utils/             # Task/meeting mutations, SheetContext, mascotStore, timerStore, useNotifications
│   ├── index.d.ts             # Shared TypeScript domain models
│   └── middleware.ts          # Session guard redirecting unauthenticated requests to /login
├── .env.example               # Synthetic environment variable template
├── next.config.ts             # Image remotePatterns configuration
├── package.json               # Dependencies and scripts
└── tsconfig.json              # Strict TypeScript compiler configuration
```

### Troubleshooting

- **Port `3000` already in use:** Stop the existing process or run `npm run dev -- -p 3001` (remember to update your Supabase Redirect URL if testing OAuth on a different port).
- **Missing Supabase URL / API key error:** Check that `.env` contains `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (with no empty duplicate lines), or remove both during `npm run dev` to use local `admin`/`admin` mode. Restart the dev server after editing `.env`.
- **`tasks_user_id_fkey` foreign key error when creating a task:** Ensure [`supabase/schema.sql`](./supabase/schema.sql) has been run in full so the `on_auth_user_created` trigger and backfill populate `public.user_info` for every `auth.users` account.
- **Database URL parse error with `#` in password:** URL-encode reserved characters in `DATABASE_URL` (for example, `#` → `%23`).
- **Stale build or route cache after pulling changes:** Delete `.next/` and restart `npm run dev` (or run `npm run build` after stopping the dev server so `.next` isn't locked).

---

## Tech Stack

### Frontend & Routing

| Technology | Version | Role in This Project | How It Helps |
| :--- | :---: | :--- | :--- |
| **Next.js (App Router)** | `15.3.3` | Routing, SSR layouts, middleware, route handlers | Enables instant route shells, `loading.tsx`, dynamic code-splitting for `Board`/`Timeline`, and cookie-based auth middleware |
| **React / React DOM** | `^19.0.0` | Component rendering | Drives interactive views, Suspense streaming, and smooth client transitions |
| **TypeScript** | `^5` | Static typing across UI and data layers | Catches schema mismatches and prop errors before runtime |

### Styling, UI & Icons

| Technology | Version | Role in This Project | How It Helps |
| :--- | :---: | :--- | :--- |
| **Tailwind CSS** | `^4.1.10` | Utility styling & `@theme inline` tokens | Keeps matte charcoal surfaces, hairline borders, and sage-emerald accents consistent with small CSS output |
| **Radix UI Primitives** | `^1.x–2.x` | Accessible Dialog, Sheet, Popover, Select, Switch, Dropdown, Tooltip | Provides built-in focus management, Escape handling, keyboard nav, and ARIA semantics |
| **lucide-react** | `^0.515.0` | Single standardized icon family | Consistent stroke weights and optical alignment across nav, toolbar, and cards |
| **tw-animate-css** | `^1.3.4` | Subtle CSS enter/exit utilities | Supports restrained transitions while respecting `prefers-reduced-motion` |
| **Sonner** | `^2.0.5` | Non-blocking toast notifications | Delivers save, copy, and error feedback cleanly at `top-center` away from the mascot |

### State Management & Data Fetching

| Technology | Version | Role in This Project | How It Helps |
| :--- | :---: | :--- | :--- |
| **Zustand** | `^5.0.6` | Client UI stores (`SheetContext`, `timerStore`, `mascotStore`, subtasks) | Lightweight, boilerplate-free shared state for the right-side drawer, timer ticks, and companion reactions |
| **TanStack React Query** | `^5.81.2` | Server-state caching, optimistic updates, retries | Keeps tasks/meetings/notes cached across tab switches (`stale-while-revalidate`) with safe rollback on failed Gantt/Board drags |
| **React Hook Form + Zod** | `^7.58.0` / `^3.25.67` | Form state and schema validation | Validates task, meeting, auth, profile, and password forms with clear inline field errors |
| **date-fns** | `^4.1.0` | Date arithmetic and formatting | Powers Gantt zooming, duration math, calendar grids, and notification relative timestamps |
| **react-day-picker** | `^9.8.0` | Date-range selection popovers | Smooth range picking inside the task creation/edit drawer |

### Animation, Rich Text & Visuals

| Technology | Version | Role in This Project | How It Helps |
| :--- | :---: | :--- | :--- |
| **Procedural CSS 3D + SVG** | Built-in | `Mascot3D` voxel desk-buddy & `SpotIllustration` | Zero extra bundle weight or WebGL context overhead; instant paint and crisp 2D fallback |
| **Tiptap** | `^2.26.1` | Rich-text notes editor | Extensible editor with task lists, headings, links, images, highlights, and code blocks |
| **GSAP** | `^3.13.0` | Minimal helper transitions | Subtle motion utilities respecting `prefers-reduced-motion` |

### Backend, Auth & Database

| Technology | Version | Role in This Project | How It Helps |
| :--- | :---: | :--- | :--- |
| **Supabase SSR & JS** | `^0.6.1` / `^2.52.1` | Auth, Postgres REST API, Realtime channels | Cookie-based SSR sessions, Row Level Security enforcement, and live multi-tab updates for tasks, meetings, notes, timers, and chat |
| **PostgreSQL** | Managed (Supabase) | Primary relational data store | Enforces foreign keys, unique chat pairs, and RLS ownership policies |
| **Drizzle ORM / Kit** | `^0.44.2` / `^0.31.1` | Optional SQL tooling (`drizzle.config.ts`) | Retained in repository config for optional schema inspection |

### Tooling & Build

| Technology | Version | Role in This Project | How It Helps |
| :--- | :---: | :--- | :--- |
| **Turbopack** | via Next.js 15 | Local dev bundler | Fast startup and incremental HMR during development |
| **ESLint** | `^9` (`eslint-config-next`) | Static code analysis | Flags React Hook issues, unused imports, and Next.js pitfalls |
| **nanoid** | `^5.1.5` | Client-side temp IDs & random usernames | Guarantees unique optimistic chat keys and generated handles |

### Architecture & Data Flow

```mermaid
flowchart LR
  subgraph Client["Browser Client (Next.js App Router)"]
    UI["Workspace Views (Home, Task, Board, Timeline, Notes, Chat, Settings)"]
    Store["Zustand Stores (SheetContext, Timer, Mascot)"]
    RQ["TanStack React Query Cache"]
  end

  subgraph Edge["Next.js Server & Middleware"]
    MW["middleware.ts (Session Guard)"]
    RSC["Server Layouts & Cached Fetches"]
  end

  subgraph Backend["Supabase Platform (or Local Dev Mock)"]
    Auth["Supabase Auth (Email / OAuth)"]
    DB["PostgreSQL + RLS Policies"]
    RT["Supabase Realtime Channels"]
  end

  UI --> Store
  UI --> RQ
  UI --> MW
  MW --> Auth
  RSC --> DB
  RQ <--> DB
  RT -->|"postgres_changes"| RQ
  RT -->|"messages / chat"| UI
```

---

## Contributing, License & Roadmap

### Contributing

1. Fork the repository and create a feature branch (`git checkout -b feat/your-change`).
2. Keep changes focused and run verification checks before opening a PR:

   ```bash
   npx tsc --noEmit --pretty false
   npm run lint
   npm run build
   ```

3. Never commit `.env`, credentials, or personal screenshots.

### License

No `LICENSE` file is currently set in this repository. All rights remain with the repository owner until a license is added.

### Roadmap

Based on existing stubs and repository configuration:

- Deploy a `delete_user` Supabase Edge Function to enable the currently disabled **Delete Account** button in `/u/setting`.
- Complete Google Cloud OAuth credentials in Supabase Auth Providers (Email and GitHub are supported).
- Reconcile `drizzle/0000_redundant_toxin.sql` and `src/lib/supabase/schema.ts` with the authoritative [`supabase/schema.sql`](./supabase/schema.sql).
- Capture and add the authenticated dashboard screenshots listed in [`docs/assets/README.md`](./docs/assets/README.md).
- Align the password eye-toggle position with the `max-w-[320px]` input width on `/login`.
