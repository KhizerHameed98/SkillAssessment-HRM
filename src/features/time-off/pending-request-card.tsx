import type { BalanceRecord, HcmTimeOffRequest } from "@/lib/mock-hcm/types";

function daysWord(count: number): string {
  return count === 1 ? "day" : "days";
}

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
    <li className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/8 ring-1 ring-indigo-100/50">
      <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-indigo-500 via-teal-500 to-emerald-500" />
      <div className="flex flex-wrap items-start justify-between gap-6 pl-2">
        <div>
          <p className="text-lg font-bold text-slate-900">{req.employeeName}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            <span className="font-medium text-slate-800">{req.locationName}</span>
            {" · "}
            <span className="tabular-nums font-semibold text-teal-700">
              {req.days} {daysWord(req.days)}
            </span>
            {" · "}
            <span className="tabular-nums text-slate-500">
              {req.startDate} → {req.endDate}
            </span>
          </p>
          <p className="mt-3 font-mono text-xs text-slate-400">
            ID {req.id.slice(0, 8)}…
          </p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/80 px-5 py-4 text-right shadow-inner ring-1 ring-slate-100">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-600">
            HCM cell
          </p>
          {cellLoading ? (
            <p className="mt-2 animate-pulse text-sm font-medium text-slate-400">
              Loading…
            </p>
          ) : cell ? (
            <p className="mt-2 tabular-nums text-2xl font-extrabold tracking-tight text-slate-900">
              {cell.daysAvailable}
              <span className="ml-1 text-base font-semibold text-teal-700">
                {daysWord(cell.daysAvailable)}
              </span>
              <span className="mt-1 block text-xs font-normal text-slate-500">
                v{cell.corpusVersion}
              </span>
            </p>
          ) : (
            <p className="mt-2 text-sm font-semibold text-amber-700">Unavailable</p>
          )}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3 pl-2">
        <button
          type="button"
          className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/30 transition hover:from-emerald-600 hover:to-teal-700 hover:shadow-xl disabled:pointer-events-none disabled:opacity-45"
          disabled={disabled}
          onClick={onApprove}
        >
          Approve
        </button>
        <button
          type="button"
          className="rounded-xl border-2 border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-45"
          disabled={disabled}
          onClick={onDeny}
        >
          Deny
        </button>
      </div>
    </li>
  );
}
