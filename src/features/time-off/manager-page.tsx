"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { PageShell } from "@/components/ui/shell";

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
    <PageShell
      eyebrow="Manager"
      title="Approvals"
      subtitle="Authoritative per-location balance is fetched for each row before you approve or deny."
      navHref="/employee"
      navLabel="Employee view →"
    >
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

      <section className="space-y-4">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          Pending requests
        </h2>
        {pendingQuery.isPending ? (
          <div className="rounded-2xl border border-dashed border-indigo-200/70 bg-white/90 p-12 text-center shadow-inner backdrop-blur-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 animate-pulse rounded-full bg-gradient-to-br from-indigo-100 to-violet-100" />
            <p className="animate-pulse text-sm font-medium text-slate-600">
              Loading queue…
            </p>
          </div>
        ) : pending.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/95 p-12 text-center text-slate-600 shadow-sm backdrop-blur-sm">
            <p className="text-lg font-semibold text-slate-800">All caught up</p>
            <p className="mt-2 text-sm text-slate-500">No pending requests right now.</p>
          </div>
        ) : (
          <ul className="space-y-5">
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
    </PageShell>
  );
}
