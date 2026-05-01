import { beforeEach, describe, expect, it } from "vitest";

import { resetMockHcmStore } from "@/lib/mock-hcm/store";

import { GET } from "./route";

describe("GET /api/hcm/balances/batch", () => {
  beforeEach(() => {
    resetMockHcmStore();
  });

  it("returns seeded balances for employeeId", async () => {
    const res = await GET(
      new Request(
        "http://local.test/api/hcm/balances/batch?employeeId=emp-alice",
      ),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      employeeId: string;
      balances: { locationId: string }[];
      corpusVersion: number;
    };
    expect(body.employeeId).toBe("emp-alice");
    expect(body.balances.length).toBe(2);
    expect(body.corpusVersion).toBeGreaterThan(0);
  });

  it("rejects missing employeeId", async () => {
    const res = await GET(new Request("http://local.test/api/hcm/balances/batch"));
    expect(res.status).toBe(400);
  });
});
