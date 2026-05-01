"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import {
  decideTimeOffRequest,
  fetchBalanceCell,
  fetchPendingRequests,
  type ApiError,
} from "@/lib/hcm/client";
import { hcmKeys } from "@/lib/time-off/query-keys";

import { InfoBanner } from "./status-banners";
import { PendingRequestCard } from "./pending-request-card";

const MGR_ID = "mgr-dana";

export function ManagerPage() {
  const qc = useQueryClient();
  const [decisionError, setDecisionError] = useState<string | null>(null);

  const pendingQuery = useQuery({
    queryKey: hcmKeys.pending(),
    queryFn: fetchPendingRequests,
    refetchInterval: 15_000,
  });

  const pending = pendingQuery.data?.pending ?? [];

  const cellQueries = useQueries({
    queries: pending.map((p) => ({
      queryKey: hcmKeys.cell(p.employeeId, p.locationId),
      queryFn: () => fetchBalanceCell(p.employeeId, p.locationId),
      staleTime: 5_000,
    })),
  });

  const decideMutation = useMutation({
    mutationFn: (vars: {
      requestId: string;
      decision: "approve" | "deny";
      employeeId: string;
      locationId: string;
    }) =>
      decideTimeOffRequest(vars.requestId, {
        decision: vars.decision,
        managerId: MGR_ID,
        employeeId: vars.employeeId,
        locationId: vars.locationId,
      }),
    onMutate: () => setDecisionError(null),
    onSuccess: async (_, vars) => {
      await qc.invalidateQueries({ queryKey: hcmKeys.pending() });
      await qc.invalidateQueries({ queryKey: hcmKeys.batch(vars.employeeId) });
      await qc.invalidateQueries({
        queryKey: hcmKeys.cell(vars.employeeId, vars.locationId),
      });
    },
    onError: (e: ApiError) =>
      setDecisionError(e.message ?? "Decision failed — balances may have moved."),
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide opacity-60">Manager</p>
          <h1 className="text-2xl font-semibold">Approvals</h1>
          <p className="mt-1 text-sm opacity-80">
            Authoritative per-location balance is fetched again before you decide.
          </p>
        </div>
        <Link className="text-sm underline" href="/employee">
          Switch to employee view
        </Link>
      </header>

      {pendingQuery.isError ? (
        <InfoBanner title="Pending queue unavailable" variant="error">
          {(pendingQuery.error as Error).message}
        </InfoBanner>
      ) : null}

      {decisionError ? (
        <InfoBanner title="Decision blocked by HCM" variant="warn">
          {decisionError}
        </InfoBanner>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Pending requests</h2>
        {pendingQuery.isPending ? (
          <div className="animate-pulse rounded-lg border border-dashed p-6 text-sm opacity-70">
            Loading queue…
          </div>
        ) : pending.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-sm opacity-80">
            No pending requests.
          </div>
        ) : (
          <ul className="space-y-4">
            {pending.map((req, idx) => {
              const cell = cellQueries[idx]?.data;
              const cellLoading = cellQueries[idx]?.isPending;
              return (
                <PendingRequestCard
                  key={req.id}
                  req={req}
                  cell={cell}
                  cellLoading={cellLoading}
                  disabled={decideMutation.isPending}
                  onApprove={() =>
                    decideMutation.mutate({
                      requestId: req.id,
                      decision: "approve",
                      employeeId: req.employeeId,
                      locationId: req.locationId,
                    })
                  }
                  onDeny={() =>
                    decideMutation.mutate({
                      requestId: req.id,
                      decision: "deny",
                      employeeId: req.employeeId,
                      locationId: req.locationId,
                    })
                  }
                />
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
