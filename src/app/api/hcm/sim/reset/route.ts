import { NextResponse } from "next/server";

import { resetMockHcmStore } from "@/lib/mock-hcm/store";

/** Harness-only: resets mock HCM state */
export async function POST() {
  resetMockHcmStore();
  return NextResponse.json({ ok: true });
}
