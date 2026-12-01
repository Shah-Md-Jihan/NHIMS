<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project

NHIMS hospital-management client: Next.js 16.4.6 App Router, React 19.3, TypeScript strict, Tailwind v4 + daisyUI 5, better-auth 1.7 on MongoDB. All code is in `src/app`; shared API types are in `src/app/Components/Type/type.ts`. The root `README.md` is the untouched create-next-app template and is wrong.

Two data sources: auth/user records in MongoDB via better-auth, and everything else (doctors, patients, bookings, records, hospitals) from an external REST API at `NEXT_PUBLIC_BASE_URL`. There are no local route handlers or models for the latter.

## Commands

- `npm run dev` — dev server on :3000; Turbopack is the default (do not pass `--turbopack`).
- `npm run build` — production build and the only full typecheck. **On this machine the plain command OOMs** during "Collecting page data" (`paging file is too small`); prefix `NODE_OPTIONS=--max-old-space-size=4096` (PowerShell: `$env:NODE_OPTIONS="--max-old-space-size=4096"`).
- The build currently fails at `/dashboard/admin/doctors`: uncached `fetch` (`cache: "no-store"`) awaited outside `<Suspense>`. Fix it in place when relevant, but do not assume it is the last prerender failure.
- `npm run lint` — bare `eslint` over the repo. It is **not clean today**: an `@typescript-eslint/no-explicit-any` error in `dashboard/doctor-application/page.tsx:186` and an unused-import warning in `src/app/page.tsx`. Single file: `npx eslint <path>`; autofix: `npm run lint -- --fix`.
- `npx tsc --noEmit` needs extra heap and reads generated `.next/dev/types`: `node --max-old-space-size=4096 node_modules/typescript/bin/tsc --noEmit`. Run `npx next typegen` after adding/moving routes if `PageProps`/`RouteContext` types are missing.
- No tests, CI, formatter, or pre-commit hooks. `next dev` writes `.next/dev`, `next build` writes `.next`, so both can run concurrently.

## External backend API

- Server components call the API directly; the only local API route is the better-auth catch-all. **No `Authorization` header or cookie is sent to this backend** — the better-auth session only gates UI. Don't assume an endpoint is authorized.
- Reads: `GET /doctors` (supports `page`, `limit`, `search`, `specialization`, `hospital`, `experience`, `availableToday`, `acceptingNewPatients`, `charge`, `rating`, `sort`; returns `{ success, data, hospitals, pagination }`), `GET /doctors/:id`, `GET /doctors/user/:userId`, `GET /patients`, `GET /doctors-applications`, `GET /bookings/:id`, `GET /my-patients/:doctorId`, `GET /patient-records/:patientId`, `GET /patient-history/:patientId`, `GET /hospitals-registration`.
- Writes: `POST /booking` (**singular**; the read is `GET /bookings/:id`), `POST /doctor` (doctor application), `POST /hospitals`, `POST /contact`, `POST /patient-records/:patientId/tests`, `POST /patient-records/:patientId/notes`, `PATCH /my-patients/:bookingId/status`, `PATCH /bookings/:bookingId/medical`, `PATCH /hospitals-registration/:id`.
- Responses are loosely typed `{ success, data, pagination? }`; there is no generated client, and a few flows still `console.log` payloads.
- A doctor account's backend id is not in the session: doctor pages resolve it with `GET /doctors/user/:session.user.id`, then use the returned `_id` as `doctorId` for `/my-patients/...`.
- `dashboard/admin/patients/page.tsx` is the only place using `NEXT_PUBLIC_API_URL || NEXT_PUBLIC_BASE_URL`; everywhere else uses `NEXT_PUBLIC_BASE_URL`. `hospital-register/page.tsx` falls back to `http://localhost:5000` when it is unset — elsewhere an unset value produces `undefined/...` URLs.

## Auth (better-auth + MongoDB)

- Server config: `src/lib/auth.ts`. Email+password only, `mongodbAdapter` with database name hardcoded to `"user"`; `MONGODB_URI` is read at module scope, so a missing value breaks the auth route/build.
- `role` is an additional user field (`admin | patient | doctor`) with `input: false` and default `patient`; a `databaseHooks.user.create.before` hook coerces any invalid/missing role to `patient`. Promote users server-side/in the DB.
- All auth endpoints are served by `src/app/api/auth/[...all]/route.ts` via `toNextJsHandler`. Don't add separate auth API routes.
- `src/lib/auth-client.ts` exports `authClient` plus `signIn`/`signUp`/`signOut`/`useSession` from one configured client. Don't create a second `createAuthClient()` — it silently drops the additional-field types.
- That client's `baseURL` reads `BETTER_AUTH_URL` (no `NEXT_PUBLIC_` prefix), so the browser bundle has no value and auth requests go to same-origin `/api/auth`. Keep that in mind before changing the base URL.
- `.env` is gitignored and required. Keys actually consumed: `MONGODB_URI`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_IMGBB_API_KEY`, `NEXT_PUBLIC_BASE_URL`. `MONGODB_USER`/`MONGODB_PASSWORD` are present but unused; `resend` is installed but imported nowhere.
- Avatar (sign-up), doctor credential documents, and hospital documents upload straight from the browser to imgBB with `NEXT_PUBLIC_IMGBB_API_KEY`; the returned URLs go to better-auth or the backend. There is no server-side upload route.

## Routes and UI

- Route groups don't affect URLs: `src/app/(authentication)/sign-in` → `/sign-in`, `(Dashboard)/dashboard/...`, and `(hospital)/hospital-register` → `/hospital-register`. All share the root layout.
- Built pages: `/`, `/sign-in`, `/sign-up`, `/doctors`, `/doctors/[id]`, `/booking/[id]`, `/about`, `/contact`, `/hospital-register`, `/dashboard/{admin,doctor,patient}`, `/dashboard/admin/{doctors,hospitals,patients}`, `/dashboard/doctor/{appointments,my-patients,records,profile}`, `/dashboard/patient/profile`, `/dashboard/profile`.
- Stubs: the three role overview pages are a heading only; `/dashboard/admin/hospitals` returns an empty `<div>`. Hospital application review actually lives in an admin-only section of the `/hospital-register` page (Footer links it as "Register your hospital").
- `/dashboard/profile` is a client-side redirect by role; the real pages are `[role]/profile`, which render the shared `Components/Profile/ProfileView.tsx`.
- Intentionally dead links — don't "fix" these 404s unless the task is to build the page: `/hospitals`, `/specialties`, `/diagnostic-centers`, `/pharmacies`, `/provider/sign-in`, `/appointments/book`, and sidebar children `admin/{diagnostic-centers,pharmacies,users,reports,settings,audit-logs}`, `doctor/{prescriptions,lab-reports}`, `patient/{doctors,appointments,records,prescriptions,lab-reports}`.
- Visual-only controls: the admin search/filter inputs and the status `<select>` in `Components/Admin/DoctorList.tsx` never call the API. In contrast, `/doctors` filters/pagination are live (`Components/DoctorDirectory.tsx` refetches `/doctors` with query params).
- `src/app/layout.tsx` renders `Header`, `ToastContainer`, and `Footer` (Footer wrapped in `HideOnDashboard`). `Header` returns null for `/dashboard/*`; the dashboard shell is `(Dashboard)/dashboard/layout.tsx` + `Components/Sidebar.tsx` (role links, `localStorage` key `nhims.sidebar.collapsed`, mobile drawer). Signed-out users get the patient nav.
- Auth form primitives live in `(authentication)/_components`; validation in `(authentication)/_lib/validation.ts` (client-side only: password ≥8 chars with a letter and digit, names allow Latin/Bangla, photo ≤2 MB of JPEG/PNG/WebP). Reuse these instead of duplicating rules.
- Styling: theme tokens/typography in `src/app/globals.css` (`@theme inline`, `@layer base`, `@plugin "daisyui"`). Teal palette; primary controls use `#0d8a76`, logo `#1aa38b`. Icons are hand-written inline SVGs — no icon package. Print styles for `/booking/[id]` live in `globals.css`.

## Config quirks (important)

`next.config.ts` opts into three non-default behaviors:

- **Cache Components** (`cacheComponents` + `partialPrefetching`): data fetching is dynamic by default; uncached I/O or `cookies()`/`headers()`/`params` must sit under a `<Suspense>` boundary or the build fails. Cache explicitly with `"use cache"` (+ `cacheLife`/`cacheTag`) or `next: { revalidate }`, which is why some pages await fetches in the page body and others wrap them. Node runtime only — do **not** add `export const runtime`.
- **React Compiler** (`reactCompiler`): memoization is automatic; don't add `useMemo`/`useCallback`/`React.memo` by default.
- **Tailwind v4 via Turbopack loader** (`@tailwindcss/turbopack` rule in `next.config.ts`): there is no `postcss.config.*`. Don't add `@tailwindcss/postcss` or a PostCSS config.

Other gotchas:

- `LayoutProps<"/">` / `PageProps<"/...">` are generated global types; never import them.
- Every `layout.tsx` must export a default component.
- `Footer` computes its year inside a `"use cache"` function with `cacheLife("days")`; Cache Components rejects `new Date()` during prerender, so don't move that back into the component body.
- Moving/renaming routes can leave stale references in `.next/dev/types`, making `build`/`tsc` report missing modules for the old paths; delete `.next/dev` (generated) and rebuild.
- `.gitignore` ignores `.env*`, `next-env.d.ts`, `*.tsbuildinfo`, `.next/`, and `node_modules/`; never edit or commit those.
- `next/image` remote images are allowlisted for `i.ibb.co` only in `next.config.ts`; other hosts need a config change.
