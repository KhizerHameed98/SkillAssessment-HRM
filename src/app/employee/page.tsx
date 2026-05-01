import { Suspense } from "react";

import { EmployeePage } from "@/features/time-off/employee-page";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm opacity-70">Loading employee context…</div>
      }
    >
      <EmployeePage />
    </Suspense>
  );
}
