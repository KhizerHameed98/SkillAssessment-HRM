import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { fireEvent } from "@testing-library/react";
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
    /* Programmatic events only set `target.value`; parse from string (not valueAsNumber) */
    fireEvent.change(canvas.getByLabelText(/days requested/i), {
      target: { value: "3" },
    });
    fireEvent.change(canvas.getByLabelText(/start date/i), {
      target: { value: "2026-07-01" },
    });
    fireEvent.change(canvas.getByLabelText(/end date/i), {
      target: { value: "2026-07-03" },
    });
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
