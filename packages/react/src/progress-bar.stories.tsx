import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ProgressBar } from "./progress-bar.tsx";

const meta = {
  title: "Display/ProgressBar",
  component: ProgressBar,
  args: { label: "Sending", value: 3, max: 8, showValue: true, waitingText: "In progress" },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Sending" });
    await expect(bar).toHaveAttribute("aria-valuenow", "3");
    await expect(bar).toHaveAttribute("aria-valuemax", "8");
    await expect(bar).toHaveAttribute("aria-valuetext", "38%");
    await expect(canvas.getByText("38%")).toBeVisible();
  },
};
/** The value in words of the app. */
export const InWords: Story = {
  args: { valueText: (value: number, max: number) => `${value} of ${max}` },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "3 of 8");
  },
};
/** Nobody knows how long it takes. */
export const Waiting: Story = {
  args: { value: null },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Sending" });
    await expect(bar).not.toHaveAttribute("aria-valuenow");
    await expect(bar).toHaveAttribute("aria-valuetext", "In progress");
  },
};
export const Done: Story = { args: { value: 8 } };
/** Where something else says what it is about. */
export const WithoutWords: Story = {
  args: { label: "", "aria-label": "Sending", showValue: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "Sending" })).toBeVisible();
  },
};
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ProgressBar {...args} />
    </div>
  ),
};
