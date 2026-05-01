import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-lg flex-1 flex-col justify-center gap-6 p-8">
      <div>
        <p className="text-xs uppercase tracking-wide opacity-60">ExampleHR</p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight">
          Time-off module
        </h1>
        <p className="mt-3 text-sm opacity-80">
          Mock HCM runs inside Next.js route handlers. Use Storybook for isolated
          UI states and Vitest for behavioral coverage.
        </p>
      </div>
      <nav className="flex flex-col gap-3 text-base">
        <Link
          className="rounded-lg border px-4 py-3 font-medium hover:bg-black/5 dark:hover:bg-white/10"
          href="/employee"
        >
          Employee view — balances & requests
        </Link>
        <Link
          className="rounded-lg border px-4 py-3 font-medium hover:bg-black/5 dark:hover:bg-white/10"
          href="/manager"
        >
          Manager view — approvals with cell context
        </Link>
      </nav>
      <p className="text-xs opacity-60">
        Try{" "}
        <code className="rounded bg-black/10 px-1 py-0.5 dark:bg-white/10">
          /employee?employeeId=emp-bob
        </code>{" "}
        for the second seeded employee.
      </p>
    </main>
  );
}
