import { NextResponse } from "next/server";

import { readBalanceCell, writeBalanceCell } from "@/lib/mock-hcm/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get("employeeId") ?? "";
  const locationId = searchParams.get("locationId") ?? "";
  if (!employeeId || !locationId) {
    return NextResponse.json(
      { error: "employeeId and locationId are required" },
      { status: 400 },
    );
  }
  const record = await readBalanceCell(employeeId, locationId);
  if (!record) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({
    ...record,
    fetchedAt: new Date().toISOString(),
  });
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const employeeId = typeof b.employeeId === "string" ? b.employeeId : "";
  const locationId = typeof b.locationId === "string" ? b.locationId : "";
  const deltaDays = typeof b.deltaDays === "number" ? b.deltaDays : NaN;
  const reason = typeof b.reason === "string" ? b.reason : "adjustment";
  const expectedCorpusVersion =
    typeof b.expectedCorpusVersion === "number"
      ? b.expectedCorpusVersion
      : undefined;
  if (!employeeId || !locationId || Number.isNaN(deltaDays)) {
    return NextResponse.json(
      { error: "employeeId, locationId, deltaDays required" },
      { status: 400 },
    );
  }

  const result = await writeBalanceCell({
    employeeId,
    locationId,
    deltaDays,
    reason,
    expectedCorpusVersion,
  });

  if (!result.ok) {
    const status =
      result.code === "NOT_FOUND" ? 404 : result.code === "CONFLICT" ? 409 : 409;
    return NextResponse.json(
      { code: result.code, message: result.message },
      { status },
    );
  }
  return NextResponse.json({
    ...result.record,
    fetchedAt: new Date().toISOString(),
  });
}
