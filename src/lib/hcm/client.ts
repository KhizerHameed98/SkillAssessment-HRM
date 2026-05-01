import type { BatchBalancesResponse } from "@/lib/mock-hcm/types";

export type ApiError = {
  status: number;
  code?: string;
  message: string;
};

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Invalid JSON (${res.status})`);
  }
}

export async function apiPostJson<T>(
  path: string,
  body: unknown,
): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<T & ApiError>(res);
  if (!res.ok) {
    const err: ApiError = {
      status: res.status,
      code: (data as ApiError).code,
      message:
        (data as ApiError).message ??
        (data as { error?: string }).error ??
        res.statusText,
    };
    throw err;
  }
  return data as T;
}

export async function fetchBatchBalances(
  employeeId: string,
): Promise<BatchBalancesResponse> {
  const res = await fetch(
    `/api/hcm/balances/batch?employeeId=${encodeURIComponent(employeeId)}`,
    { cache: "no-store" },
  );
  const data = await parseJson<BatchBalancesResponse & ApiError>(res);
  if (!res.ok) {
    throw {
      status: res.status,
      message:
        (data as ApiError).message ??
        (data as { error?: string }).error ??
        "Batch fetch failed",
    } satisfies ApiError;
  }
  return data;
}

export async function fetchBalanceCell(
  employeeId: string,
  locationId: string,
): Promise<import("@/lib/mock-hcm/types").BalanceRecord & { fetchedAt: string }> {
  const res = await fetch(
    `/api/hcm/balance?employeeId=${encodeURIComponent(employeeId)}&locationId=${encodeURIComponent(locationId)}`,
    { cache: "no-store" },
  );
  const data = await parseJson<
    import("@/lib/mock-hcm/types").BalanceRecord & {
      fetchedAt: string;
      error?: string;
    }
  >(res);
  if (!res.ok) {
    throw {
      status: res.status,
      message: data.error ?? "Cell fetch failed",
    } satisfies ApiError;
  }
  return data;
}

export async function submitTimeOffRequest(body: {
  employeeId: string;
  employeeName: string;
  locationId: string;
  days: number;
  startDate: string;
  endDate: string;
}): Promise<{
  request: import("@/lib/mock-hcm/types").HcmTimeOffRequest;
  trustWarning?: string;
}> {
  return apiPostJson(`/api/hcm/requests`, body);
}

export async function fetchPendingRequests(): Promise<{
  pending: import("@/lib/mock-hcm/types").HcmTimeOffRequest[];
  fetchedAt: string;
}> {
  const res = await fetch(`/api/hcm/manager/pending`, { cache: "no-store" });
  const data = await parseJson<{
    pending: import("@/lib/mock-hcm/types").HcmTimeOffRequest[];
    fetchedAt: string;
    error?: string;
  }>(res);
  if (!res.ok) {
    throw {
      status: res.status,
      message: data.error ?? "Pending fetch failed",
    } satisfies ApiError;
  }
  return data;
}

export async function decideTimeOffRequest(
  requestId: string,
  body: {
    decision: "approve" | "deny";
    managerId: string;
    employeeId: string;
    locationId: string;
  },
): Promise<{ request: import("@/lib/mock-hcm/types").HcmTimeOffRequest }> {
  return apiPostJson(`/api/hcm/requests/${requestId}/decision`, body);
}

/** Test harness */
export async function simReset(): Promise<void> {
  await apiPostJson(`/api/hcm/sim/reset`, {});
}

export async function simTriggerAnniversary(
  employeeId?: string,
  locationId?: string,
): Promise<void> {
  await apiPostJson(`/api/hcm/sim/trigger-anniversary`, {
    employeeId,
    locationId,
  });
}
