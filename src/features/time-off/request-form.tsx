"use client";

import { useMemo, useState } from "react";

import type { BalanceRecord } from "@/lib/mock-hcm/types";
import { inclusiveCalendarDays } from "@/lib/time-off/inclusive-calendar-days";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-inner shadow-slate-900/5 outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-400/25";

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
  /** Null = “use default row”; avoids stale "" when balances hydrate after mount */
  const [manualLocationId, setManualLocationId] = useState<string | null>(null);
  const [days, setDays] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const locationId = useMemo(() => {
    if (balances.length === 0) return "";
    const picked =
      manualLocationId != null &&
      balances.some((b) => b.locationId === manualLocationId);
    return picked ? manualLocationId! : balances[0]!.locationId;
  }, [balances, manualLocationId]);

  const selected = useMemo(
    () => balances.find((b) => b.locationId === locationId),
    [balances, locationId],
  );

  const overBudget = selected ? days > selected.daysAvailable : false;

  const calendarSpan = useMemo(() => {
    if (!startDate || !endDate) return undefined;
    return inclusiveCalendarDays(startDate, endDate);
  }, [startDate, endDate]);

  const invalidDateOrder =
    Boolean(startDate && endDate && calendarSpan === null);
  const daysMismatchCalendar =
    typeof calendarSpan === "number" && calendarSpan !== days;

  const canSubmit =
    Boolean(locationId) &&
    !overBudget &&
    !invalidDateOrder &&
    !daysMismatchCalendar &&
    !disabled;

  return (
    <form
      className="space-y-5 rounded-2xl border border-slate-200/80 bg-white/95 p-6 shadow-xl shadow-slate-900/10 ring-1 ring-white backdrop-blur-md sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSubmit) return;
        onSubmit({ locationId, days, startDate, endDate });
      }}
    >
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-lg shadow-lg shadow-teal-600/25">
          ✦
        </span>
        <div>
          <h2 className="text-xl font-bold text-slate-900">New request</h2>
          <p className="text-sm text-slate-500">File time off against HCM</p>
        </div>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        <span className="mb-2 block">Location</span>
        <select
          aria-label="Location for request"
          className={`${inputClass} cursor-pointer appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10`}
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%230d9488'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
          }}
          value={locationId}
          onChange={(e) => setManualLocationId(e.target.value)}
        >
          {balances.map((b) => (
            <option key={b.locationId} value={b.locationId}>
              {b.locationName}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-slate-700">
        <span className="mb-2 block">Days</span>
        <input
          aria-label="Days requested"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          className={`${inputClass} tabular-nums`}
          value={days}
          onChange={(e) => {
            const raw = e.target.value.trim();
            if (raw === "") return;
            const n = Number.parseInt(raw, 10);
            if (Number.isNaN(n)) return;
            setDays(Math.max(1, Math.floor(n)));
          }}
        />
        {overBudget ? (
          <span className="mt-2 block text-xs font-medium text-amber-700">
            More days than HCM shows for this location — submission will likely be
            rejected.
          </span>
        ) : null}
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          <span className="mb-2 block">Start</span>
          <input
            aria-label="Start date"
            type="date"
            required
            className={inputClass}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          <span className="mb-2 block">End</span>
          <input
            aria-label="End date"
            type="date"
            required
            className={inputClass}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>
      </div>
      {invalidDateOrder ? (
        <p className="text-sm font-medium text-amber-800">
          End date must be on or after start date.
        </p>
      ) : null}
      {daysMismatchCalendar && typeof calendarSpan === "number" ? (
        <p className="text-sm font-medium text-amber-800">
          These dates span{" "}
          <span className="tabular-nums">{calendarSpan}</span> calendar{" "}
          {calendarSpan === 1 ? "day" : "days"}, but you entered{" "}
          <span className="tabular-nums">{days}</span>. Match them before submitting.
        </p>
      ) : null}
      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full rounded-xl bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 px-5 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-teal-600/35 transition hover:from-teal-600 hover:via-teal-700 hover:to-emerald-700 hover:shadow-xl hover:shadow-teal-600/40 disabled:pointer-events-none disabled:opacity-45 sm:w-auto sm:min-w-[200px]"
      >
        Submit request
      </button>
    </form>
  );
}
