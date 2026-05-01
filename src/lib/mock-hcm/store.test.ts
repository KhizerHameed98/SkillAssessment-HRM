import { beforeEach, describe, expect, it } from "vitest";

import {
  configureSimulation,
  decideRequest,
  readBalanceCell,
  resetMockHcmStore,
  submitEmployeeRequest,
} from "./store";

describe("mock HCM store", () => {
  beforeEach(() => {
    resetMockHcmStore();
    configureSimulation({
      silentFailSubmitEvery: 0,
      silentWrongBalanceSubmitEvery: 0,
      insufficientSubmitEvery: 0,
      slowMs: 0,
    });
  });

  it("deducts on submit and refunds on deny", async () => {
    const before = await readBalanceCell("emp-alice", "loc-nyc");
    expect(before?.daysAvailable).toBeDefined();
    const submit = await submitEmployeeRequest({
      employeeId: "emp-alice",
      employeeName: "Alice",
      locationId: "loc-nyc",
      days: 2,
      startDate: "2026-06-01",
      endDate: "2026-06-02",
    });
    expect(submit.ok).toBe(true);
    if (!submit.ok) throw new Error("submit failed");
    const mid = await readBalanceCell("emp-alice", "loc-nyc");
    expect(mid!.daysAvailable).toBe((before!.daysAvailable ?? 0) - 2);

    const denied = await decideRequest({
      requestId: submit.request.id,
      managerId: "mgr",
      decision: "deny",
      employeeId: "emp-alice",
      locationId: "loc-nyc",
    });
    expect(denied.ok).toBe(true);
    const after = await readBalanceCell("emp-alice", "loc-nyc");
    expect(after!.daysAvailable).toBe(before!.daysAvailable);
  });

  it("silent wrong submit skips deduction but approve finalizes", async () => {
    configureSimulation({
      silentWrongBalanceSubmitEvery: 1,
      silentFailSubmitEvery: 0,
      insufficientSubmitEvery: 0,
    });
    const before = await readBalanceCell("emp-alice", "loc-nyc");
    const submit = await submitEmployeeRequest({
      employeeId: "emp-alice",
      employeeName: "Alice",
      locationId: "loc-nyc",
      days: 2,
      startDate: "2026-06-01",
      endDate: "2026-06-02",
    });
    expect(submit.ok).toBe(true);
    if (!submit.ok) throw new Error("submit failed");
    expect(submit.request.balanceAdjustedOnSubmit).toBe(false);
    const mid = await readBalanceCell("emp-alice", "loc-nyc");
    expect(mid!.daysAvailable).toBe(before!.daysAvailable);

    const denied = await decideRequest({
      requestId: submit.request.id,
      managerId: "mgr",
      decision: "deny",
      employeeId: "emp-alice",
      locationId: "loc-nyc",
    });
    expect(denied.ok).toBe(true);
    const afterDeny = await readBalanceCell("emp-alice", "loc-nyc");
    expect(afterDeny!.daysAvailable).toBe(before!.daysAvailable);

    resetMockHcmStore();
    configureSimulation({
      silentWrongBalanceSubmitEvery: 1,
      silentFailSubmitEvery: 0,
      insufficientSubmitEvery: 0,
    });
    const submit2 = await submitEmployeeRequest({
      employeeId: "emp-alice",
      employeeName: "Alice",
      locationId: "loc-nyc",
      days: 2,
      startDate: "2026-06-01",
      endDate: "2026-06-02",
    });
    expect(submit2.ok).toBe(true);
    if (!submit2.ok) throw new Error("submit failed");
    const approved = await decideRequest({
      requestId: submit2.request.id,
      managerId: "mgr",
      decision: "approve",
      employeeId: "emp-alice",
      locationId: "loc-nyc",
    });
    expect(approved.ok).toBe(true);
    const afterApprove = await readBalanceCell("emp-alice", "loc-nyc");
    expect(afterApprove!.daysAvailable).toBe((before!.daysAvailable ?? 0) - 2);
  });
});
