import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { fn } from "storybook/test";

import { BalanceTable } from "./balance-table";
import { RequestForm } from "./request-form";
import { InfoBanner } from "./status-banners";
import { fixtureBalances } from "./__fixtures__/balances";

const meta = {
  title: "Time off/Employee shell (composites)",
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const optimisticRows = fixtureBalances.map((b, i) =>
  i === 0
    ? { ...b, daysAvailable: b.daysAvailable - 3, corpusVersion: b.corpusVersion + 1 }
    : b,
);

export const OptimisticPendingOverlay: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <InfoBanner title="Request submitted — verifying with HCM">
        The table reflects an optimistic deduction while we wait for the expensive batch
        reconciliation and per-location cell checks.
      </InfoBanner>
      <BalanceTable rows={optimisticRows} loading={false} />
      <RequestForm balances={optimisticRows} disabled onSubmit={fn()} />
    </div>
  ),
};

export const OptimisticRolledBack: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <InfoBanner title="HCM rejected the deduction" variant="error">
        We rolled back the optimistic cache entry after HCM responded with insufficient balance
        for New York HQ.
      </InfoBanner>
      <BalanceTable rows={fixtureBalances} loading={false} />
      <RequestForm balances={fixtureBalances} disabled={false} onSubmit={fn()} />
    </div>
  ),
};

export const BalanceRefreshedMidSession: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <InfoBanner title="Balances refreshed mid-session" onDismiss={() => {}}>
        Corpus versions jumped while you had the form open — likely policy refresh or a bonus
        grant from HCM.
      </InfoBanner>
      <BalanceTable
        rows={fixtureBalances.map((b) => ({
          ...b,
          daysAvailable: b.daysAvailable + 1,
          corpusVersion: b.corpusVersion + 3,
        }))}
        loading={false}
      />
      <RequestForm
        balances={fixtureBalances.map((b) => ({
          ...b,
          daysAvailable: b.daysAvailable + 1,
          corpusVersion: b.corpusVersion + 3,
        }))}
        onSubmit={fn()}
      />
    </div>
  ),
};

export const HcmRejectedHardStop: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <InfoBanner title="Request not accepted" variant="error">
        HCM rejected: not enough days for this location (409 INSUFFICIENT_BALANCE).
      </InfoBanner>
      <BalanceTable rows={fixtureBalances} loading={false} />
      <RequestForm balances={fixtureBalances} onSubmit={fn()} />
    </div>
  ),
};
