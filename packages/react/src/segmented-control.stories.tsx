import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDays, LayoutGrid, List } from "lucide-react";
import { expect, fn } from "storybook/test";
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
export const Playground: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const group = canvas.getByRole("radiogroup", { name: "Show" });
    // The bold letters may still be on their way.
    await canvasElement.ownerDocument.fonts.ready;
    const width = group.getBoundingClientRect().width;
    for (const word of ["Day", "Week", "Month"]) {
      const { scrollWidth, clientWidth } = canvas.getByText(word);
      await expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    }
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Week" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "Month" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("month");
    await userEvent.click(canvas.getByRole("radio", { name: "Day" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("day");
    await expect(group.getBoundingClientRect().width).toBeCloseTo(width, 0);
  },
};
export const Icons: Story = { args: { value: "board", options: VIEWS } };
/** The label is the name of each, and its tooltip. */
export const IconOnly: Story = {
  args: { value: "board", options: VIEWS, iconOnly: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Calendar" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("calendar");
  },
};
/** The label of the `FormControl` is its name. */
export const InAFormControl: Story = {
  args: { "aria-label": undefined },
  render: (args) => (
    <FormControl label="Repeat" helperText="Starting today" className="max-w-sm">
      <SegmentedControl {...args} />
    </FormControl>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup", { name: "Repeat" })).toBeVisible();
  },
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
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("radio", { name: "Month" })).toBeChecked();
  },
};
