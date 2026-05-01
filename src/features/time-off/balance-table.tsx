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
      <div className="animate-pulse space-y-2 rounded-lg border border-dashed p-6 text-sm opacity-70">
        Loading balances from HCM…
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-sm opacity-80">
        {emptyMessage}
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead className="bg-black/5 dark:bg-white/5">
          <tr>
            <th className="px-4 py-3 font-medium">Location</th>
            <th className="px-4 py-3 font-medium">Days available</th>
            <th className="px-4 py-3 font-medium">Cell version</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.locationId} className="border-t border-black/10 dark:border-white/10">
              <td className="px-4 py-3">{r.locationName}</td>
              <td className="px-4 py-3 tabular-nums">{r.daysAvailable}</td>
              <td className="px-4 py-3 tabular-nums text-xs opacity-70">
                {r.corpusVersion}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
