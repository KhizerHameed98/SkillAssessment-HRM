import { NextResponse } from "next/server";

import { listPendingRequests } from "@/lib/mock-hcm/store";

export async function GET() {
  const pending = listPendingRequests();
  return NextResponse.json({ pending, fetchedAt: new Date().toISOString() });
}
