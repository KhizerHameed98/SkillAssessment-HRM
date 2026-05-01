import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BalanceTable } from "./balance-table";
import { fixtureBalances } from "./__fixtures__/balances";

describe("BalanceTable", () => {
  it("renders loading skeleton", () => {
    render(<BalanceTable rows={[]} loading />);
    expect(screen.getByText(/loading balances/i)).toBeInTheDocument();
  });

  it("renders rows", () => {
    render(<BalanceTable rows={fixtureBalances} loading={false} />);
    expect(screen.getByText("New York HQ")).toBeInTheDocument();
    expect(screen.getByText("Remote — US")).toBeInTheDocument();
    expect(screen.getAllByText("12").length).toBe(2);
  });
});
