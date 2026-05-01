import { describe, expect, it } from "vitest";

import type { BatchBalancesResponse } from "@/lib/mock-hcm/types";

import { applyOptimisticDeduction } from "./optimistic";

const sample: BatchBalancesResponse = {
  employeeId: "emp-alice",
  balances: [
    {
      employeeId: "emp-alice",
      locationId: "loc-a",
      locationName: "A",
      daysAvailable: 10,
      corpusVersion: 2,
    },
    {
      employeeId: "emp-alice",
      locationId: "loc-b",
      locationName: "B",
      daysAvailable: 5,
      corpusVersion: 2,
    },
  ],
  corpusVersion: 3,
  fetchedAt: new Date().toISOString(),
};

describe("applyOptimisticDeduction", () => {
  it("deducts only the targeted location and bumps versions", () => {
    const next = applyOptimisticDeduction(sample, "loc-a", 4);
    expect(next?.balances.find((b) => b.locationId === "loc-a")?.daysAvailable).toBe(
      6,
    );
    expect(next?.balances.find((b) => b.locationId === "loc-b")?.daysAvailable).toBe(
      5,
    );
    expect(next?.corpusVersion).toBeGreaterThan(sample.corpusVersion);
  });

  it("returns undefined when cache empty", () => {
    expect(applyOptimisticDeduction(undefined, "loc-a", 1)).toBeUndefined();
  });
});
