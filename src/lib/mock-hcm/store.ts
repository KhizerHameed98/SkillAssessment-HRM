import { randomUUID } from "node:crypto";

import type { BalanceRecord, HcmTimeOffRequest } from "./types";

const cellKey = (employeeId: string, locationId: string) =>
  `${employeeId}:${locationId}`;

export interface SimulationConfig {
  /** Every Nth employee submit: return 200 but do not persist request */
  silentFailSubmitEvery: number;
  /** Every Nth employee submit: return 200 but leave balance unchanged while claiming ok */
  silentWrongBalanceSubmitEvery: number;
  /** Every Nth employee submit: reject with insufficient balance */
  insufficientSubmitEvery: number;
  /** Artificial latency for reads/writes */
  slowMs: number;
  /** Bonus days applied on anniversary tick */
  anniversaryBonusDays: number;
}

interface MockStore {
  balances: Map<string, BalanceRecord>;
  requests: HcmTimeOffRequest[];
  simulation: SimulationConfig;
  counters: { submits: number; approvals: number };
}

function seedBalances(): Map<string, BalanceRecord> {
  const balances = new Map<string, BalanceRecord>();
  const locations = [
    { id: "loc-nyc", name: "New York HQ" },
    { id: "loc-remote", name: "Remote — US" },
  ];
  const employees: { id: string; name: string; days: number }[] = [
    { id: "emp-alice", name: "Alice Chen", days: 12 },
    { id: "emp-bob", name: "Bob Martinez", days: 8 },
  ];
  for (const emp of employees) {
    for (const loc of locations) {
      balances.set(cellKey(emp.id, loc.id), {
        employeeId: emp.id,
        locationId: loc.id,
        locationName: loc.name,
        daysAvailable: emp.days,
        corpusVersion: 1,
      });
    }
  }
  return balances;
}

function createStore(): MockStore {
  return {
    balances: seedBalances(),
    requests: [],
    simulation: {
      silentFailSubmitEvery: 9,
      silentWrongBalanceSubmitEvery: 14,
      insufficientSubmitEvery: 11,
      slowMs: 0,
      anniversaryBonusDays: 1,
    },
    counters: { submits: 0, approvals: 0 },
  };
}

let store: MockStore = createStore();

let anniversaryTimer: ReturnType<typeof setInterval> | undefined;

function bumpCorpusVersion(record: BalanceRecord): void {
  record.corpusVersion += 1;
}

export function resetMockHcmStore(): void {
  if (anniversaryTimer) {
    clearInterval(anniversaryTimer);
    anniversaryTimer = undefined;
  }
  store = createStore();
  if (process.env.NODE_ENV !== "test") {
    startAnniversaryTimer();
  }
}

export function configureSimulation(partial: Partial<SimulationConfig>): void {
  store.simulation = { ...store.simulation, ...partial };
}

export function getSimulation(): SimulationConfig {
  return { ...store.simulation };
}

/** Test/demo: apply anniversary bonus to one cell immediately */
export function triggerAnniversaryBonus(
  employeeId = "emp-alice",
  locationId = "loc-nyc",
): BalanceRecord | undefined {
  const rec = store.balances.get(cellKey(employeeId, locationId));
  if (!rec) return undefined;
  rec.daysAvailable += store.simulation.anniversaryBonusDays;
  bumpCorpusVersion(rec);
  return { ...rec };
}

function startAnniversaryTimer(): void {
  if (typeof globalThis === "undefined") return;
  if (anniversaryTimer) clearInterval(anniversaryTimer);
  anniversaryTimer = setInterval(() => {
    triggerAnniversaryBonus();
  }, 45_000);
}

if (process.env.NODE_ENV !== "test") {
  startAnniversaryTimer();
}

async function maybeDelay(): Promise<void> {
  const ms = store.simulation.slowMs;
  if (ms > 0) await new Promise((r) => setTimeout(r, ms));
}

export async function readBalanceCell(
  employeeId: string,
  locationId: string,
): Promise<BalanceRecord | undefined> {
  await maybeDelay();
  const rec = store.balances.get(cellKey(employeeId, locationId));
  return rec ? { ...rec } : undefined;
}

export async function readBatchBalances(
  employeeId: string,
): Promise<{ balances: BalanceRecord[]; corpusVersion: number }> {
  await maybeDelay();
  const balances = [...store.balances.values()].filter(
    (b) => b.employeeId === employeeId,
  );
  const corpusVersion = balances.reduce(
    (max, b) => Math.max(max, b.corpusVersion),
    0,
  );
  return {
    balances: balances.map((b) => ({ ...b })),
    corpusVersion,
  };
}

export async function writeBalanceCell(input: {
  employeeId: string;
  locationId: string;
  deltaDays: number;
  reason: string;
  /** If provided and differs from stored version, respond with conflict */
  expectedCorpusVersion?: number;
}): Promise<
  | { ok: true; record: BalanceRecord }
  | { ok: false; code: "NOT_FOUND" | "CONFLICT" | "INSUFFICIENT"; message: string }
> {
  await maybeDelay();
  const rec = store.balances.get(cellKey(input.employeeId, input.locationId));
  if (!rec) {
    return { ok: false, code: "NOT_FOUND", message: "Unknown balance cell" };
  }
  if (
    input.expectedCorpusVersion !== undefined &&
    input.expectedCorpusVersion !== rec.corpusVersion
  ) {
    return {
      ok: false,
      code: "CONFLICT",
      message: "Balance changed in HCM — refresh and retry",
    };
  }
  const next = rec.daysAvailable + input.deltaDays;
  if (next < 0) {
    return {
      ok: false,
      code: "INSUFFICIENT",
      message: "Insufficient balance for this deduction",
    };
  }
  rec.daysAvailable = next;
  bumpCorpusVersion(rec);
  return { ok: true, record: { ...rec } };
}

export async function submitEmployeeRequest(input: {
  employeeId: string;
  employeeName: string;
  locationId: string;
  days: number;
  startDate: string;
  endDate: string;
}): Promise<
  | { ok: true; request: HcmTimeOffRequest; trustWarning?: string }
  | { ok: false; status: number; code: string; message: string }
> {
  await maybeDelay();
  store.counters.submits += 1;
  const n = store.counters.submits;
  const sim = store.simulation;

  if (sim.insufficientSubmitEvery > 0 && n % sim.insufficientSubmitEvery === 0) {
    return {
      ok: false,
      status: 409,
      code: "INSUFFICIENT_BALANCE",
      message: "HCM rejected: not enough days for this location",
    };
  }

  if (sim.silentFailSubmitEvery > 0 && n % sim.silentFailSubmitEvery === 0) {
    return {
      ok: false,
      status: 503,
      code: "HCM_UNAVAILABLE",
      message: "HCM timed out — please retry",
    };
  }

  const loc = store.balances.get(cellKey(input.employeeId, input.locationId));
  if (!loc) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_DIMENSION",
      message: "Unknown employee/location pair",
    };
  }

  if (loc.daysAvailable < input.days) {
    return {
      ok: false,
      status: 409,
      code: "INSUFFICIENT_BALANCE",
      message: "Insufficient balance",
    };
  }

  const silentWrong =
    sim.silentWrongBalanceSubmitEvery > 0 &&
    n % sim.silentWrongBalanceSubmitEvery === 0;

  const req: HcmTimeOffRequest = {
    id: randomUUID(),
    employeeId: input.employeeId,
    employeeName: input.employeeName,
    locationId: input.locationId,
    locationName: loc.locationName,
    days: input.days,
    startDate: input.startDate,
    endDate: input.endDate,
    status: "pending",
    submittedAt: new Date().toISOString(),
  };
  req.balanceAdjustedOnSubmit = !silentWrong;
  store.requests.push(req);

  if (!silentWrong) {
    loc.daysAvailable -= input.days;
    bumpCorpusVersion(loc);
  }

  return {
    ok: true,
    request: { ...req },
    trustWarning: silentWrong
      ? "HCM acknowledged submission but balance drift detected — verify totals"
      : undefined,
  };
}

export async function decideRequest(input: {
  requestId: string;
  managerId: string;
  decision: "approve" | "deny";
  /** Fresh read of balance at decision time */
  employeeId: string;
  locationId: string;
}): Promise<
  | { ok: true; request: HcmTimeOffRequest }
  | { ok: false; status: number; code: string; message: string }
> {
  await maybeDelay();
  store.counters.approvals += 1;
  const req = store.requests.find((r) => r.id === input.requestId);
  if (!req || req.status !== "pending") {
    return {
      ok: false,
      status: 404,
      code: "NOT_FOUND",
      message: "Request is not pending",
    };
  }

  const loc = store.balances.get(cellKey(req.employeeId, req.locationId));
  if (!loc) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_DIMENSION",
      message: "Missing balance row",
    };
  }

  if (input.decision === "deny") {
    if (req.balanceAdjustedOnSubmit !== false) {
      loc.daysAvailable += req.days;
      bumpCorpusVersion(loc);
    }
    req.status = "denied";
    return { ok: true, request: { ...req } };
  }

  /** Occasional conflict: simulates HCM disagreeing at approval time */
  if (store.counters.approvals % 19 === 0) {
    return {
      ok: false,
      status: 409,
      code: "INSUFFICIENT_AT_APPROVAL",
      message: "Balance changed since submission — cannot approve as-is",
    };
  }

  if (req.balanceAdjustedOnSubmit === false) {
    if (loc.daysAvailable < req.days) {
      return {
        ok: false,
        status: 409,
        code: "INSUFFICIENT_AT_APPROVAL",
        message: "Insufficient balance at approval after silent mismatch",
      };
    }
    loc.daysAvailable -= req.days;
    bumpCorpusVersion(loc);
  }

  req.status = "approved";
  return { ok: true, request: { ...req } };
}

export function listPendingRequests(): HcmTimeOffRequest[] {
  return store.requests
    .filter((r) => r.status === "pending")
    .map((r) => ({ ...r }));
}

export function findRequest(id: string): HcmTimeOffRequest | undefined {
  const r = store.requests.find((x) => x.id === id);
  return r ? { ...r } : undefined;
}
