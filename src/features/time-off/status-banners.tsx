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
      ? "border-red-500/40 bg-red-500/10"
      : variant === "warn"
        ? "border-amber-500/40 bg-amber-500/10"
        : "border-blue-500/40 bg-blue-500/10";
  return (
    <div
      role="status"
      className={`rounded-lg border px-4 py-3 text-sm ${styles}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{title}</p>
          <div className="mt-1 text-balance opacity-90">{children}</div>
        </div>
        {onDismiss ? (
          <button
            type="button"
            className="shrink-0 rounded px-2 py-1 text-xs underline"
            onClick={onDismiss}
          >
            Dismiss
          </button>
        ) : null}
      </div>
    </div>
  );
}
