import { NextResponse } from "next/server";

import { configureSimulation } from "@/lib/mock-hcm/store";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  configureSimulation({
    silentFailSubmitEvery:
      typeof b.silentFailSubmitEvery === "number"
        ? b.silentFailSubmitEvery
        : undefined,
    silentWrongBalanceSubmitEvery:
      typeof b.silentWrongBalanceSubmitEvery === "number"
        ? b.silentWrongBalanceSubmitEvery
        : undefined,
    insufficientSubmitEvery:
      typeof b.insufficientSubmitEvery === "number"
        ? b.insufficientSubmitEvery
        : undefined,
    slowMs: typeof b.slowMs === "number" ? b.slowMs : undefined,
    anniversaryBonusDays:
      typeof b.anniversaryBonusDays === "number"
        ? b.anniversaryBonusDays
        : undefined,
  });
  return NextResponse.json({ ok: true });
}
