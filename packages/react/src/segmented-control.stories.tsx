import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDays, LayoutGrid, List } from "lucide-react";
import { fn } from "storybook/test";
import { FormControl } from "./form-control.tsx";
import { SegmentedControl } from "./segmented-control.tsx";

const meta = {
  title: "Forms/SegmentedControl",
  component: SegmentedControl,
  args: {
    "aria-label": "Show",
    value: "week",
    iconOnly: false,
    disabled: false,
    options: [
      { value: "day", label: "Day" },
      { value: "week", label: "Week" },
      { value: "month", label: "Month" },
    ],
    onValueChange: fn(),
  },
} satisfies Meta<typeof SegmentedControl>;
export default meta;
type Story = StoryObj<typeof meta>;

const VIEWS = [
  { value: "list", label: "List", icon: <List aria-hidden /> },
  { value: "board", label: "Board", icon: <LayoutGrid aria-hidden /> },
  { value: "calendar", label: "Calendar", icon: <CalendarDays aria-hidden /> },
];

/** One stop for Tab; the arrows choose. Nothing moves when another one is chosen. */
export const Playground: Story = {};
export const Icons: Story = { args: { value: "board", options: VIEWS } };
/** The label is the name of each, and its tooltip. */
export const IconOnly: Story = {
  args: { value: "board", options: VIEWS, iconOnly: true },
};
/** The label of the `FormControl` is its name. */
export const InAFormControl: Story = {
  args: { "aria-label": undefined },
  render: (args) => (
    <FormControl label="Repeat" helperText="Starting today" className="max-w-sm">
      <SegmentedControl {...args} />
    </FormControl>
  ),
};
export const Disabled: Story = { args: { disabled: true } };
export const OneDisabled: Story = {
  args: {
    options: [
      { value: "day", label: "Day" },
      { value: "week", label: "Week" },
      { value: "month", label: "Month", disabled: true },
    ],
  },
};
/** From right to left the arrows still go where they point. */
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SegmentedControl {...args} />
    </div>
  ),
};
