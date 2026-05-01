import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BalanceTable } from "./balance-table";
import { fixtureBalances } from "./__fixtures__/balances";

const meta = {
  title: "Time off/Balance table",
  component: BalanceTable,
  tags: ["autodocs"],
} satisfies Meta<typeof BalanceTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  args: { rows: [], loading: true },
};

export const Empty: Story = {
  args: { rows: [], loading: false },
};

export const Populated: Story = {
  args: { rows: fixtureBalances, loading: false },
};
