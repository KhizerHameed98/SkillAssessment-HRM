import { NextResponse } from "next/server";

import { triggerAnniversaryBonus } from "@/lib/mock-hcm/store";

export async function POST(request: Request) {
  let employeeId = "emp-alice";
  let locationId = "loc-nyc";
  try {
    const body = await request.json();
    const b = body as Record<string, unknown>;
    if (typeof b.employeeId === "string") employeeId = b.employeeId;
    if (typeof b.locationId === "string") locationId = b.locationId;
  } catch {
    /* defaults */
  }
  const record = triggerAnniversaryBonus(employeeId, locationId);
  if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ record });
}
