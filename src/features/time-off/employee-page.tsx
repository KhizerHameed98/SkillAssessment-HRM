"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { PageShell } from "@/components/ui/shell";
import type { BatchBalancesResponse } from "@/lib/mock-hcm/types";

import {
  fetchBatchBalances,
  submitTimeOffRequest,
  type ApiError,
} from "@/lib/hcm/client";
import { hcmKeys } from "@/lib/time-off/query-keys";
import { applyOptimisticDeduction } from "@/lib/time-off/optimistic";

import { BalanceTable } from "./balance-table";
import { InfoBanner } from "./status-banners";
import { RequestForm } from "./request-form";

export const DEFAULT_EMPLOYEE = {
  id: "emp-alice",
  name: "Alice Chen",
};

export function EmployeePageInner({
  employeeId,
  employeeName,
}: {
  employeeId: string;
  employeeName: string;
}) {
  const qc = useQueryClient();
  const [formBlocked, setFormBlocked] = useState(false);
  const [trustBanner, setTrustBanner] = useState<string | null>(null);
  const [refreshBanner, setRefreshBanner] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const prevCorpus = useRef<number | null>(null);

  const batchQuery = useQuery({
    queryKey: hcmKeys.batch(employeeId),
    queryFn: () => fetchBatchBalances(employeeId),
    refetchInterval: 25_000,
  });

  useEffect(() => {
    const v = batchQuery.data?.corpusVersion;
    if (v === undefined) return;
    if (
      prevCorpus.current !== null &&
      v > prevCorpus.current &&
      !batchQuery.isFetching
    ) {
      setRefreshBanner(true);
    }
    prevCorpus.current = v;
  }, [batchQuery.data?.corpusVersion, batchQuery.isFetching]);

  const submitMutation = useMutation({
    mutationFn: submitTimeOffRequest,
    onMutate: async (vars) => {
      setSubmitError(null);
      setTrustBanner(null);
      setFormBlocked(true);
      await qc.cancelQueries({ queryKey: hcmKeys.batch(vars.employeeId) });
      const previous = qc.getQueryData(hcmKeys.batch(vars.employeeId));
      qc.setQueryData(hcmKeys.batch(vars.employeeId), (old) =>
        applyOptimisticDeduction(old as BatchBalancesResponse | undefined, vars.locationId, vars.days),
      );
      return { previous };
    },
    onError: (err: ApiError, vars, ctx) => {
      if (ctx?.previous !== undefined) {
        qc.setQueryData(hcmKeys.batch(vars.employeeId), ctx.previous);
      }
      setSubmitError(err.message ?? "Request failed");
      setFormBlocked(false);
    },
    onSuccess: async (data, vars) => {
      if (data.trustWarning) setTrustBanner(data.trustWarning);
      await qc.invalidateQueries({ queryKey: hcmKeys.batch(employeeId) });
      await qc.invalidateQueries({
        queryKey: hcmKeys.cell(vars.employeeId, vars.locationId),
      });
      await qc.invalidateQueries({ queryKey: hcmKeys.pending() });
      setFormBlocked(false);
    },
  });

  return (
    <PageShell
      eyebrow="Employee"
      title="Time off"
      subtitle={`${employeeName} · Balances are owned by HCM and reconciled automatically from batch + cell reads.`}
      navHref="/manager"
      navLabel="Manager approvals →"
    >
      {batchQuery.isError ? (
        <InfoBanner title="Could not load balances" variant="error">
          {(batchQuery.error as Error).message}. ExampleHR keeps trying in the
          background — you can retry once HCM responds.
        </InfoBanner>
      ) : null}

      {refreshBanner ? (
        <InfoBanner
          title="Balances refreshed mid-session"
          onDismiss={() => setRefreshBanner(false)}
        >
          HCM updated one or more locations (for example policy refresh or work
          anniversary credit). We reconciled from the batch corpus — review before
          submitting.
        </InfoBanner>
      ) : null}

      {trustBanner ? (
        <InfoBanner title="Trust warning from HCM" variant="warn">
          {trustBanner}
        </InfoBanner>
      ) : null}

      {submitError ? (
        <InfoBanner title="Request not accepted" variant="error">
          {submitError}
        </InfoBanner>
      ) : null}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Balances by location
          </h2>
          <button
            type="button"
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-md shadow-slate-900/10 ring-1 ring-teal-200/80 transition hover:bg-teal-50 hover:shadow-lg hover:ring-teal-300"
            onClick={() => batchQuery.refetch()}
          >
            Refresh batch
          </button>
        </div>
        <BalanceTable
          rows={batchQuery.data?.balances ?? []}
          loading={batchQuery.isPending}
        />
      </section>

      <RequestForm
        key={employeeId}
        balances={batchQuery.data?.balances ?? []}
        disabled={batchQuery.isPending || formBlocked || submitMutation.isPending}
        onSubmit={(input) =>
          submitMutation.mutate({
            employeeId,
            employeeName,
            locationId: input.locationId,
            days: input.days,
            startDate: input.startDate,
            endDate: input.endDate,
          })
        }
      />

      {submitMutation.isPending ? (
        <p className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-900 ring-1 ring-teal-200/80">
          <span className="h-2 w-2 animate-pulse rounded-full bg-teal-500" />
          Submitting to HCM…
        </p>
      ) : null}
    </PageShell>
  );
}

export function EmployeePage() {
  const params = useSearchParams();
  const employeeId = params.get("employeeId") ?? DEFAULT_EMPLOYEE.id;
  const employeeName = params.get("employeeName") ?? DEFAULT_EMPLOYEE.name;
  return <EmployeePageInner employeeId={employeeId} employeeName={employeeName} />;
}
