import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { fn } from "storybook/test";

import { fixtureBalances, fixturePendingRequest } from "./__fixtures__/balances";
import { PendingRequestCard } from "./pending-request-card";

const meta = {
  title: "Time off/Pending request card",
  component: PendingRequestCard,
  args: {
    onApprove: fn(),
    onDeny: fn(),
    req: fixturePendingRequest,
  },
  tags: ["autodocs"],
} satisfies Meta<typeof PendingRequestCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CellLoading: Story = {
  args: {
    cellLoading: true,
    cell: undefined,
  },
};

export const CellLoaded: Story = {
  args: {
    cellLoading: false,
    cell: fixtureBalances[0],
  },
};

export const CellUnavailable: Story = {
  args: {
    cellLoading: false,
    cell: undefined,
  },
};

export const DecidingDisabled: Story = {
  args: {
    disabled: true,
    cell: fixtureBalances[0],
  },
};
