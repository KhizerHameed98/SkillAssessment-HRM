# ExampleHR — Time off (frontend take-home)

Next.js App Router UI for **employee** time-off requests and **manager** approvals against an in-repo **mock HCM** (HTTP route handlers). TanStack Query owns fetching, optimistic updates, invalidation, and reconciliation cues; Storybook captures visual/interaction states; Vitest covers logic and stories.

## Prerequisites

- Node 20+ recommended  
- npm (lockfile-friendly install)

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Next.js app (`/` landing, `/employee`, `/manager`) |
| `npm run storybook` | Storybook at http://localhost:6006 |
| `npm run build-storybook` | Static Storybook build (deploy to Vercel/Chromatic) |
| `npm run build` | Production Next.js build |
| `npm test` | Vitest **unit** project (happy-dom): mock store, optimistic helpers, batch route handler smoke test, `BalanceTable` RTL |
| `npm run test:storybook` | Vitest **storybook** project (Playwright Chromium): story interactions |
| `npm run coverage` | Coverage report for unit project (`coverage/`) |

## Mock HCM (route handlers)

| Endpoint | Role |
| --- | --- |
| `GET /api/hcm/balance` | Authoritative **single cell** read |
| `PUT /api/hcm/balance` | Single cell write with optional optimistic locking (`expectedCorpusVersion`) |
| `GET /api/hcm/balances/batch` | Expensive **full corpus** for employee hydration / reconciliation |
| `POST /api/hcm/requests` | Employee submission (may return trust warnings / simulated faults) |
| `POST /api/hcm/requests/:id/decision` | Manager approve / deny |
| `GET /api/hcm/manager/pending` | Pending queue |
| `POST /api/hcm/sim/*` | Reset / configure simulation / trigger anniversary bonus (harness) |

Implementation details and trade-offs live in [`docs/TRD.md`](docs/TRD.md).

## Seeded personas

- `emp-alice` — Alice Chen (default employee view)  
- `emp-bob` — Bob Martinez (`/employee?employeeId=emp-bob`)

## Deliverables checklist (assignment)

- [x] TRD — `docs/TRD.md`  
- [x] Code — this repo (`examplehr-timeoff/`)  
- [x] Tests — `npm test`, `npm run test:storybook`, `npm run coverage`  
- [x] Storybook — `npm run storybook` (single command)

Push `examplehr-timeoff/` to GitHub as the submission root (or move contents to repository root if preferred).
