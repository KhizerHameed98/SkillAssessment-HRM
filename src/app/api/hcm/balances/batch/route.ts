import { NextResponse } from "next/server";

import { readBatchBalances } from "@/lib/mock-hcm/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get("employeeId") ?? "";
  if (!employeeId) {
    return NextResponse.json({ error: "employeeId required" }, { status: 400 });
  }
  const { balances, corpusVersion } = await readBatchBalances(employeeId);
  return NextResponse.json({
    employeeId,
    balances,
    corpusVersion,
    fetchedAt: new Date().toISOString(),
  });
}
