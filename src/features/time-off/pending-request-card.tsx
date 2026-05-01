import type { BalanceRecord, HcmTimeOffRequest } from "@/lib/mock-hcm/types";

export function PendingRequestCard({
  req,
  cell,
  cellLoading,
  disabled,
  onApprove,
  onDeny,
}: {
  req: HcmTimeOffRequest;
  cell?: BalanceRecord & { fetchedAt?: string };
  cellLoading?: boolean;
  disabled?: boolean;
  onApprove: () => void;
  onDeny: () => void;
}) {
  return (
    <li className="rounded-lg border p-4 shadow-sm dark:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-medium">{req.employeeName}</p>
          <p className="text-sm opacity-80">
            {req.locationName} · {req.days} days · {req.startDate} →{" "}
            {req.endDate}
          </p>
          <p className="mt-2 text-xs opacity-60">
            Request ID {req.id.slice(0, 8)}…
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="text-xs uppercase opacity-60">HCM cell (authoritative)</p>
          {cellLoading ? (
            <p className="mt-1 animate-pulse opacity-60">Loading…</p>
          ) : cell ? (
            <p className="mt-1 tabular-nums text-lg font-semibold">
              {cell.daysAvailable} days
              <span className="ml-2 text-xs font-normal opacity-60">
                v{cell.corpusVersion}
              </span>
            </p>
          ) : (
            <p className="mt-1 text-amber-700 dark:text-amber-300">Unavailable</p>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white disabled:opacity-40 dark:bg-emerald-600"
          disabled={disabled}
          onClick={onApprove}
        >
          Approve
        </button>
        <button
          type="button"
          className="rounded-md border px-3 py-2 text-sm font-medium disabled:opacity-40"
          disabled={disabled}
          onClick={onDeny}
        >
          Deny
        </button>
      </div>
    </li>
  );
}
