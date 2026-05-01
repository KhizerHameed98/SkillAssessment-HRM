export function InfoBanner({
  title,
  children,
  variant = "info",
  onDismiss,
}: {
  title: string;
  children: React.ReactNode;
  variant?: "info" | "warn" | "error";
  onDismiss?: () => void;
}) {
  const styles =
    variant === "error"
      ? "border-l-4 border-l-rose-500 bg-gradient-to-r from-rose-50 to-white"
      : variant === "warn"
        ? "border-l-4 border-l-amber-500 bg-gradient-to-r from-amber-50 to-white"
        : "border-l-4 border-l-teal-500 bg-gradient-to-r from-teal-50 to-white";

  return (
    <div
      role="status"
      className={`rounded-xl border border-slate-100 py-4 pl-5 pr-4 text-sm shadow-md shadow-slate-900/8 ring-1 ring-slate-200/60 ${styles}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">{title}</p>
          <div className="mt-1.5 text-pretty leading-relaxed text-slate-600">
            {children}
          </div>
        </div>
        {onDismiss ? (
          <button
            type="button"
            className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-teal-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-teal-50 hover:ring-teal-200"
            onClick={onDismiss}
          >
            Dismiss
          </button>
        ) : null}
      </div>
    </div>
  );
}
