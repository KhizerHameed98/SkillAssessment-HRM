# Technical Requirements Document — ExampleHR Time Off

## 1. Problem framing

ExampleHR surfaces time-off balances and workflows while **Workday-class HCM remains the source of truth**. The frontend must feel responsive without pretending it owns the numbers: optimistic UX is allowed only when paired with **honest reconciliation**, rollback paths, and clear messaging when HCM contradicts the UI.

Personas:

- **Employee** — needs immediate confirmation that a request was filed, but must never be misled into believing HCM finalized state until receipts align with authoritative reads.
- **Manager** — needs **fresh balance context at decision time**, because approvals carry accountability and downstream payroll impact.

## 2. Challenges called out by the prompt

1. **External mutations** — anniversaries and fiscal resets change balances while tabs stay open.
2. **Two HCM access patterns** — cheap authoritative **cell** reads vs expensive **batch corpus** hydration.
3. **Ambiguous failures** — occasional silent inconsistency after apparent success.
4. **Per employee × per location** rows — multi-dimensional balances.

## 3. Proposed architecture

### 3.1 Network surface (mock HCM)

Mock HCM implements the behaviors requested by the spec:

- Single-cell `GET/PUT` balance endpoints.
- Batch corpus endpoint returning all rows for an employee plus an aggregate `corpusVersion`.
- Submit endpoint simulating **deterministic fault injection** via counters (insufficient, silent HTTP failures, “silent wrong” success without balance movement).
- Manager decision endpoint simulating rare **409 conflicts** at approval time.
- Background **anniversary bonus** timer in non-test environments (`NODE_ENV !== "test"`), plus explicit `sim/trigger-anniversary` for demos/tests.
- `sim/reset` + `sim/configure` so automated tests pin behaviors deterministically.

Silent wrong submissions stamp `balanceAdjustedOnSubmit: false` so **deny does not refund balance that was never removed**, while **approve finalizes the deduction** once HCM truth catches up.

### 3.2 Client data layer

**TanStack Query** backs remote state because it ships primitives that map cleanly to the assignment:

- declarative cache keys (`['hcm','batch', employeeId]`, `['hcm','cell', employeeId, locationId]`, `['hcm','pending']`);
- first-class **optimistic updates** with snapshot rollback via `onMutate` context;
- **invalidation** after mutations to converge with cell/batch truth;
- configurable **refetch intervals** (employee batch + manager queue) to reconcile mid-session drift without spamming HCM on every render.

**Alternatives considered**

| Option | Why not chosen |
| --- | --- |
| Redux + manual fetch | Boilerplate-heavy for cache staleness + invalidation concerns; easy to desync “loading vs reconciled”. |
| SWR | Fewer ergonomic helpers for multi-query orchestration + transactional rollback patterns vs TanStack Query mutations. |
| Apollo Client | GraphQL assumption absent; REST endpoints match prompt wording. |
| Zustand-only remote cache | Reinvents invalidation, deduping, and retry semantics already solved by TanStack Query. |

### 3.3 Optimistic vs pessimistic strategy

- **Employee submission** uses **optimistic deduction** on the batch cache for instant feedback.
  - On failure, Query rolls back to the snapshot captured in `onMutate`.
  - On success, queries invalidate so authoritative batch + pending queue converge.
  - If HCM returns `trustWarning`, UI surfaces a banner explaining potential drift.
- **Manager approvals** stay **pessimistic on the decision mutation** (buttons disable while posting) because approving/denying must align with **fresh cell reads** already shown beside each row; still leverage TanStack Query invalidation after decisions propagate.

### 3.4 Cache invalidation & reconciliation

1. **Hydration** — employee view loads batch corpus once, then periodically refetches (`refetchInterval` ~25s).
2. **Authoritative nuance** — manager view pairs pending queue entries with **cell reads** (`fetchBalanceCell`) so decisions reference HCM’s smallest atomic truth window.
3. **Mid-session refresh UX** — employee page tracks prior `corpusVersion`; when batch refetch bumps version, show dismissible “Balances refreshed mid-session”.
4. **Background refresh vs in-flight actions** — optimistic mutations snapshot batch cache before writes; background refetch cannot silently discard in-flight optimistic layers because rollback paths restore snapshots on failure and invalidation runs after settle.

### 3.5 Component mapping

| Concern | Components / modules |
| --- | --- |
| Remote orchestration | `employee-page.tsx`, `manager-page.tsx` |
| Presentation | `balance-table.tsx`, `request-form.tsx`, `pending-request-card.tsx`, `status-banners.tsx` |
| Cache helpers | `optimistic.ts`, `query-keys.ts` |
| Transport | `src/lib/hcm/client.ts` |
| SoT simulation | `src/lib/mock-hcm/store.ts` + `/api/hcm/*` routes |

## 4. Testing strategy (what guards what)

| Layer | Tools | Guards against |
| --- | --- | --- |
| Domain simulation | Vitest (`store.test.ts`) | Incorrect silent-wrong accounting, refund semantics, approve-finalize flows |
| Route wiring | Vitest (`route.test.ts` next to batch handler) | Batch endpoint contract vs mock store |
| Presentational UI | Vitest (`balance-table.test.tsx`) | Regression on loading vs populated table rendering |
| Optimistic math | Vitest (`optimistic.test.ts`) | Wrong row mutation / version bumps in UI cache helper |
| Interaction contracts | Storybook stories + Vitest browser (`storybook/test`) | Form accessibility regressions, manager card loading states |
| Visual/documented states | Storybook composites (`employee-shell.stories.tsx`) | Missing UX paths (rollback banner, mid-session refresh, HCM rejection) |

Integration tests intentionally lean on the **mock store** directly instead of spinning HTTP servers — deterministic and fast while still exercising production logic used by route handlers.

Storybook browser tests are heavier (Playwright); run them via `npm run test:storybook` in CI selectively.

## 5. Operational notes

- Deploy Storybook statically via `npm run build-storybook`.
- Deploy Next.js app via Vercel/`next build`; mock HCM travels with the deployment for demos (clearly labeled simulation endpoints).
- Keep `sim/*` routes disabled or auth-wrapped if this pattern ever reaches production — here they exist purely as a harness.

## 6. Known limitations / future work

- No authn/z — personas chosen via query params for demo speed.
- Deterministic fault injection uses modulo counters; real systems would expose trace IDs + observability hooks instead.
- PUT balance endpoint is exposed for completeness but not wired into UI flows yet — reserved for admin tooling or reconciliation jobs.
