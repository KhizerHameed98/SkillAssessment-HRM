import Link from "next/link";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-8">
      <div className="pointer-events-none absolute -left-32 top-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-32 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="relative w-full max-w-lg space-y-10">
        <div className="text-center sm:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-white/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-teal-700 shadow-md shadow-teal-600/10 backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-gradient-to-br from-teal-400 to-emerald-500" />
            ExampleHR
          </p>
          <h1 className="mt-6 bg-gradient-to-br from-slate-900 via-teal-800 to-indigo-800 bg-clip-text text-4xl font-extrabold leading-[1.1] tracking-tight text-transparent sm:text-5xl">
            Time off
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-slate-600 sm:mx-0">
            Balances and approvals with instant UX — reconciled honestly against mock HCM.
          </p>
        </div>

        <nav className="flex flex-col gap-4">
          <Link
            href="/employee"
            className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-xl shadow-slate-900/8 ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-teal-500/15 hover:ring-teal-300/60"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 via-transparent to-indigo-500/10 opacity-0 transition group-hover:opacity-100" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
                  For employees
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  View balances & submit requests
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-lg font-bold text-white shadow-lg shadow-teal-600/30 transition group-hover:scale-105">
                →
              </span>
            </div>
          </Link>

          <Link
            href="/manager"
            className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-xl shadow-slate-900/8 ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-indigo-500/15 hover:ring-indigo-300/60"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-violet-500/10 opacity-0 transition group-hover:opacity-100" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  For managers
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  Approve with live HCM cell context
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white shadow-lg shadow-indigo-600/30 transition group-hover:scale-105">
                →
              </span>
            </div>
          </Link>
        </nav>

        <p className="rounded-xl border border-dashed border-slate-200 bg-white/70 px-4 py-3 text-center text-sm text-slate-600 backdrop-blur-sm sm:text-left">
          Tip: try{" "}
          <code className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-teal-800">
            /employee?employeeId=emp-bob
          </code>
        </p>
      </div>
    </main>
  );
}
