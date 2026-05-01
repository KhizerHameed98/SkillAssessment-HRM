# ExampleHR — Time off

Next.js (App Router) take-home: **employee** balances & requests, **manager** approvals, mock **HCM** APIs, TanStack Query, Storybook, and Vitest. Technical write-up: [`docs/TRD.md`](docs/TRD.md).

---

## Prerequisites

- **Node.js 20+**
- **npm** (comes with Node)

---

## Quick start (run the app)

1. **Get the code and go into this folder** (repo root is usually `examplehr-timeoff/`):

   ```bash
   git clone <your-repo-url>
   cd examplehr-timeoff
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

   This runs **`postinstall`**, which downloads **Playwright Chromium + Chromium Headless Shell** (needed for `npm run test:storybook`).  
   If you installed with **`npm install --ignore-scripts`**, run **`npm run setup:playwright`** before Storybook browser tests.

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Open the app** in a browser using the URL Next prints (often **http://localhost:3000**).

| Route | What it is |
| --- | --- |
| `/` | Landing / navigation |
| `/employee` | Employee: balances & new request |
| `/employee?employeeId=emp-bob` | Same flow, second seeded user |
| `/manager` | Manager: pending queue & approve/deny |

5. **Optional — production-style run:**

   ```bash
   npm run build
   npm run start
   ```

---

## Storybook

```bash
npm run storybook
```

Then open **http://localhost:6006** (configured with `-p 6006`).

Static export for hosting:

```bash
npm run build-storybook
```

Output folder: `storybook-static/`.

---

## Tests & lint

```bash
npm test                 # unit tests (Vitest, happy-dom)
npm run test:storybook   # story interactions (installs browsers first if needed)
npm run coverage         # unit coverage → coverage/
npm run lint             # ESLint
```

---

## Mock HCM (API overview)

These routes are implemented under `src/app/api/hcm/`. Data is **in-memory** and resets when the server restarts (unless you keep it warm).

| Method / path | Purpose |
| --- | --- |
| `GET /api/hcm/balance` | Single cell (employee + location) |
| `PUT /api/hcm/balance` | Cell write (`deltaDays`, optional `expectedCorpusVersion`) |
| `GET /api/hcm/balances/batch` | Full balance corpus for an employee |
| `POST /api/hcm/requests` | Employee submits time off |
| `POST /api/hcm/requests/[id]/decision` | Manager approve / deny |
| `GET /api/hcm/manager/pending` | Pending queue |
| `POST /api/hcm/sim/reset` | **Reset** store: clear queue, re-seed balances |
| `POST /api/hcm/sim/configure` | Tune simulation counters (JSON body) |
| `POST /api/hcm/sim/trigger-anniversary` | Force anniversary-style bump (optional body) |

**Reset mock data without restarting** (dev server must be running; change host/port if needed):

```bash
curl -X POST http://localhost:3000/api/hcm/sim/reset
```

---

## Seeded users

| Query / default | Name |
| --- | --- |
| Default on `/employee` | Alice Chen (`emp-alice`) |
| `?employeeId=emp-bob` | Bob Martinez |

---

## Assignment deliverables (checklist)

- [x] TRD — [`docs/TRD.md`](docs/TRD.md)
- [x] Application — Next.js App Router in this repo
- [x] Tests — `npm test`, `npm run test:storybook`, `npm run coverage`
- [x] Storybook — `npm run storybook`

Submit **this folder** (or its contents) as the GitHub repo root for the take-home.
