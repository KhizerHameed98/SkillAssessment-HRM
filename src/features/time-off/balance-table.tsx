import type { BalanceRecord } from "@/lib/mock-hcm/types";

export function BalanceTable({
  rows,
  loading,
  emptyMessage = "No balances for this employee.",
}: {
  rows: BalanceRecord[];
  loading?: boolean;
  emptyMessage?: string;
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-dashed border-teal-200/60 bg-white/80 p-10 text-center shadow-inner shadow-teal-600/5 backdrop-blur-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 animate-pulse items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-emerald-100" />
        <p className="animate-pulse text-sm font-medium text-slate-600">
          Loading balances from HCM…
        </p>
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white/90 p-10 text-center text-sm text-slate-600 shadow-sm backdrop-blur-sm">
        {emptyMessage}
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/10 ring-1 ring-slate-200/80">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-600 text-white">
            <th className="px-5 py-4 font-semibold tracking-wide">Location</th>
            <th className="px-5 py-4 font-semibold tracking-wide">Days available</th>
            <th className="px-5 py-4 font-semibold tracking-wide">Cell version</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {rows.map((r, i) => (
            <tr
              key={r.locationId}
              className={
                i % 2 === 0 ? "bg-white" : "bg-slate-50/70"
              }
            >
              <td className="px-5 py-4 font-medium text-slate-900">{r.locationName}</td>
              <td className="px-5 py-4">
                <span className="inline-flex min-w-[2.5rem] items-center justify-center rounded-lg bg-gradient-to-br from-teal-50 to-emerald-50 px-3 py-1 tabular-nums text-base font-bold text-teal-900 ring-1 ring-teal-100">
                  {r.daysAvailable}
                </span>
              </td>
              <td className="px-5 py-4 tabular-nums text-xs font-medium text-slate-500">
                v{r.corpusVersion}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
