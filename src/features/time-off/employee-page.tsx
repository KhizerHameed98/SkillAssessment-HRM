"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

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
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide opacity-60">
            Employee
          </p>
          <h1 className="text-2xl font-semibold">Time off</h1>
          <p className="mt-1 text-sm opacity-80">
            {employeeName} · balances owned by HCM, reconciled automatically.
          </p>
        </div>
        <Link className="text-sm underline" href="/manager">
          Switch to manager view
        </Link>
      </header>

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

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-medium">Balances by location</h2>
          <button
            type="button"
            className="text-sm underline"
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
        <p className="text-sm opacity-70">Submitting to HCM…</p>
      ) : null}
    </div>
  );
}

export function EmployeePage() {
  const params = useSearchParams();
  const employeeId = params.get("employeeId") ?? DEFAULT_EMPLOYEE.id;
  const employeeName = params.get("employeeName") ?? DEFAULT_EMPLOYEE.name;
  return <EmployeePageInner employeeId={employeeId} employeeName={employeeName} />;
}
