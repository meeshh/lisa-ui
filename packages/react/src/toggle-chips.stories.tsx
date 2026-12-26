import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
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
export const Playground: Story = {};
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
};
