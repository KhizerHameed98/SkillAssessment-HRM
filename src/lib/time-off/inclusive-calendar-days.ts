/**
 * Inclusive calendar-day count between two `YYYY-MM-DD` values (both dates count).
 * Returns `null` if inputs are invalid or end is before start.
 */
export function inclusiveCalendarDays(start: string, end: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
    return null;
  }
  const [ys, ms, ds] = start.split("-").map(Number);
  const [ye, me, de] = end.split("-").map(Number);
  const s = Date.UTC(ys, ms - 1, ds);
  const e = Date.UTC(ye, me - 1, de);
  const diff = Math.round((e - s) / (24 * 60 * 60 * 1000));
  if (diff < 0) return null;
  return diff + 1;
}
