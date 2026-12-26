import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ToggleChips } from "./toggle-chips.tsx";

const meta = {
  title: "Forms/ToggleChips",
  component: ToggleChips,
  args: {
    "aria-label": "Days",
    value: ["mon", "wed"],
    disabled: false,
    options: [
      { value: "mon", label: "Mon" },
      { value: "tue", label: "Tue" },
      { value: "wed", label: "Wed" },
      { value: "thu", label: "Thu" },
      { value: "fri", label: "Fri" },
    ],
    onValueChange: fn(),
  },
} satisfies Meta<typeof ToggleChips>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The arrows go through them, and Space or Enter turns one. They stay in their order. */
export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("group", { name: "Days" })).toBeVisible();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Mon" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight} ");
    await expect(canvas.getByRole("button", { name: "Tue", pressed: true })).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["mon", "tue", "wed"]);
    await userEvent.click(canvas.getByRole("button", { name: "Mon" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["tue", "wed"]);
  },
};
export const Disabled: Story = { args: { disabled: true } };
/** They go on in the next line. */
export const Narrow: Story = {
  render: (args) => (
    <div className="w-48">
      <ToggleChips {...args} />
    </div>
  ),
};
/** From right to left the arrows still go where they point. */
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ToggleChips {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("button", { name: "Tue" })).toHaveFocus();
  },
};
