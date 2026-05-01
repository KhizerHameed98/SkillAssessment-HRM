import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { expect, fn, userEvent, within } from "storybook/test";

import { RequestForm } from "./request-form";
import { fixtureBalances } from "./__fixtures__/balances";

const meta = {
  title: "Time off/Request form",
  component: RequestForm,
  args: {
    onSubmit: fn(),
    balances: fixtureBalances,
  },
  tags: ["autodocs"],
} satisfies Meta<typeof RequestForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InteractiveDefault: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const days = canvas.getByLabelText(/days requested/i);
    await userEvent.clear(days);
    await userEvent.type(days, "3");
    await userEvent.type(canvas.getByLabelText(/start date/i), "2026-07-01");
    await userEvent.type(canvas.getByLabelText(/end date/i), "2026-07-03");
    await userEvent.click(canvas.getByRole("button", { name: /submit request/i }));
    await expect(args.onSubmit).toHaveBeenCalled();
  },
};

export const DisabledWaitingOnHcm: Story = {
  args: { disabled: true },
};

export const OverBudgetVisual: Story = {
  args: {
    balances: fixtureBalances.map((b, i) =>
      i === 0 ? { ...b, daysAvailable: 1 } : b,
    ),
  },
};
