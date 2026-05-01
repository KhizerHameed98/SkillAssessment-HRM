import Link from "next/link";
import type { ReactNode } from "react";

export function PageShell({
  children,
  eyebrow,
  title,
  subtitle,
  navHref,
  navLabel,
}: {
  children: ReactNode;
  eyebrow: string;
  title: string;
  subtitle: string;
  navHref: string;
  navLabel: string;
}) {
  return (
    <div className="relative flex min-h-screen flex-col pb-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-teal-400/10 via-transparent to-transparent" />
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 pt-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700 shadow-sm shadow-teal-600/5 backdrop-blur-sm transition hover:border-teal-300 hover:shadow-md hover:shadow-teal-500/10"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500" />
            ExampleHR
          </Link>
          <Link
            href={navHref}
            className="rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-indigo-700 shadow-sm ring-1 ring-indigo-200/80 backdrop-blur-sm transition hover:bg-indigo-50 hover:ring-indigo-300"
          >
            {navLabel}
          </Link>
        </div>

        <header className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-600">
            {eyebrow}
          </p>
          <h1 className="bg-gradient-to-r from-slate-900 via-teal-900 to-indigo-900 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            {title}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-slate-600">{subtitle}</p>
        </header>

        {children}
      </div>
    </div>
  );
}
