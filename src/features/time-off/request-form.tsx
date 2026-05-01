"use client";

import { useMemo, useState } from "react";

import type { BalanceRecord } from "@/lib/mock-hcm/types";

export function RequestForm({
  balances,
  disabled,
  onSubmit,
}: {
  balances: BalanceRecord[];
  disabled?: boolean;
  onSubmit: (input: {
    locationId: string;
    days: number;
    startDate: string;
    endDate: string;
  }) => void;
}) {
  const [locationId, setLocationId] = useState(balances[0]?.locationId ?? "");
  const [days, setDays] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const selected = useMemo(
    () => balances.find((b) => b.locationId === locationId),
    [balances, locationId],
  );

  const overBudget = selected ? days > selected.daysAvailable : false;

  return (
    <form
      className="space-y-4 rounded-lg border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!locationId || overBudget || disabled) return;
        onSubmit({ locationId, days, startDate, endDate });
      }}
    >
      <h2 className="text-lg font-semibold">New request</h2>
      <label className="block text-sm">
        <span className="mb-1 block opacity-80">Location</span>
        <select
          aria-label="Location for request"
          className="w-full rounded-md border bg-transparent px-3 py-2"
          value={locationId}
          onChange={(e) => setLocationId(e.target.value)}
        >
          {balances.map((b) => (
            <option key={b.locationId} value={b.locationId}>
              {b.locationName}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block opacity-80">Days</span>
        <input
          aria-label="Days requested"
          type="number"
          min={1}
          className="w-full rounded-md border bg-transparent px-3 py-2 tabular-nums"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        />
        {overBudget ? (
          <span className="mt-1 block text-xs text-amber-700 dark:text-amber-300">
            More days than HCM shows for this location — submission will likely be
            rejected.
          </span>
        ) : null}
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block opacity-80">Start</span>
          <input
            aria-label="Start date"
            type="date"
            required
            className="w-full rounded-md border bg-transparent px-3 py-2"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block opacity-80">End</span>
          <input
            aria-label="End date"
            type="date"
            required
            className="w-full rounded-md border bg-transparent px-3 py-2"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={disabled || !locationId || overBudget}
        className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-40"
      >
        Submit request
      </button>
    </form>
  );
}
