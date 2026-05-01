import type { BalanceRecord, HcmTimeOffRequest } from "@/lib/mock-hcm/types";

export const fixtureBalances: BalanceRecord[] = [
  {
    employeeId: "emp-alice",
    locationId: "loc-nyc",
    locationName: "New York HQ",
    daysAvailable: 12,
    corpusVersion: 4,
  },
  {
    employeeId: "emp-alice",
    locationId: "loc-remote",
    locationName: "Remote — US",
    daysAvailable: 12,
    corpusVersion: 4,
  },
];

export const fixturePendingRequest: HcmTimeOffRequest = {
  id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
  employeeId: "emp-alice",
  employeeName: "Alice Chen",
  locationId: "loc-nyc",
  locationName: "New York HQ",
  days: 2,
  startDate: "2026-06-02",
  endDate: "2026-06-03",
  status: "pending",
  submittedAt: new Date("2026-05-01T12:00:00Z").toISOString(),
  balanceAdjustedOnSubmit: true,
};
