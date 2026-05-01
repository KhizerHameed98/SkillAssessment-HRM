import { NextResponse } from "next/server";

import { submitEmployeeRequest } from "@/lib/mock-hcm/store";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const employeeId = typeof b.employeeId === "string" ? b.employeeId : "";
  const employeeName =
    typeof b.employeeName === "string" ? b.employeeName : "Employee";
  const locationId = typeof b.locationId === "string" ? b.locationId : "";
  const days = typeof b.days === "number" ? b.days : NaN;
  const startDate = typeof b.startDate === "string" ? b.startDate : "";
  const endDate = typeof b.endDate === "string" ? b.endDate : "";

  if (
    !employeeId ||
    !locationId ||
    Number.isNaN(days) ||
    days <= 0 ||
    !startDate ||
    !endDate
  ) {
    return NextResponse.json(
      {
        error:
          "employeeId, locationId, days (>0), startDate, endDate are required",
      },
      { status: 400 },
    );
  }

  const result = await submitEmployeeRequest({
    employeeId,
    employeeName,
    locationId,
    days,
    startDate,
    endDate,
  });

  if (!result.ok) {
    return NextResponse.json(
      { code: result.code, message: result.message },
      { status: result.status },
    );
  }

  return NextResponse.json({
    request: result.request,
    trustWarning: result.trustWarning,
  });
}
