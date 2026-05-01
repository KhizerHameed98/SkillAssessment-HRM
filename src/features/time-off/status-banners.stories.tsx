import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { InfoBanner } from "./status-banners";

const meta = {
  title: "Time off/Status banners",
  component: InfoBanner,
  tags: ["autodocs"],
} satisfies Meta<typeof InfoBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const StaleOrRefreshing: Story = {
  args: {
    title: "Balances refreshed mid-session",
    variant: "info",
    children:
      "HCM applied an off-cycle adjustment while this tab stayed open. We reconciled from the expensive batch corpus — double-check before submitting.",
    onDismiss: () => {},
  },
};

export const OptimisticPendingNote: Story = {
  args: {
    title: "Request submitted — verifying with HCM",
    variant: "info",
    children:
      "The UI deducted optimistically. If HCM disagrees, we roll back and explain why.",
  },
};

export const OptimisticRollback: Story = {
  args: {
    title: "HCM rejected the deduction",
    variant: "error",
    children:
      "Your optimistic update was rolled back because HCM returned insufficient balance for this location.",
  },
};

export const HcmTrustWarning: Story = {
  args: {
    title: "Trust warning from HCM",
    variant: "warn",
    children:
      "HCM acknowledged submission but balance drift detected — totals were refreshed from the cell reader.",
  },
};

export const HcmSilentMismatch: Story = {
  args: {
    title: "Recoverable contradiction",
    variant: "warn",
    children:
      "Success was returned yet balances disagreed with ExampleHR cache — showing authoritative numbers below.",
  },
};
