import { NextResponse } from "next/server";

import { decideRequest } from "@/lib/mock-hcm/store";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteParams) {
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const decision = b.decision === "approve" || b.decision === "deny" ? b.decision : null;
  const managerId =
    typeof b.managerId === "string" ? b.managerId : "mgr-unknown";
  const employeeId = typeof b.employeeId === "string" ? b.employeeId : "";
  const locationId = typeof b.locationId === "string" ? b.locationId : "";

  if (!decision || !employeeId || !locationId) {
    return NextResponse.json(
      { error: "decision, employeeId, locationId required" },
      { status: 400 },
    );
  }

  const result = await decideRequest({
    requestId: id,
    managerId,
    decision,
    employeeId,
    locationId,
  });

  if (!result.ok) {
    return NextResponse.json(
      { code: result.code, message: result.message },
      { status: result.status },
    );
  }

  return NextResponse.json({ request: result.request });
}
