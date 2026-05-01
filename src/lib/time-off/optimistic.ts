import type { BatchBalancesResponse } from "@/lib/mock-hcm/types";

export function applyOptimisticDeduction(
  data: BatchBalancesResponse | undefined,
  locationId: string,
  days: number,
): BatchBalancesResponse | undefined {
  if (!data) return data;
  return {
    ...data,
    balances: data.balances.map((b) =>
      b.locationId === locationId
        ? {
            ...b,
            daysAvailable: Math.max(0, b.daysAvailable - days),
            corpusVersion: b.corpusVersion + 1,
          }
        : b,
    ),
    corpusVersion: data.corpusVersion + 1,
  };
}
