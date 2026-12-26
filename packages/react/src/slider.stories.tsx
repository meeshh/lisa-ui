import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FormControl } from "./form-control.tsx";
import { Slider } from "./slider.tsx";

const meta = {
  title: "Forms/Slider",
  component: Slider,
  args: {
    "aria-label": "Length",
    value: 20,
    min: 0,
    max: 60,
    step: 5,
    largeStep: 15,
    showValue: true,
    valueText: (value: number) => `${value} min`,
    disabled: false,
    onValueChange: fn(),
    onValueCommitted: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Arrows, Page Up and Down, Home and End. */
export const Playground: Story = {};
/** The label of the `FormControl` is its name. */
export const InAFormControl: Story = {
  args: { "aria-label": undefined },
  render: (args) => (
    <FormControl label="Length" helperText="Without the break">
      <Slider {...args} />
    </FormControl>
  ),
};
export const WithoutValue: Story = { args: { showValue: false } };
export const Disabled: Story = { args: { disabled: true } };
/** From right to left it starts on the right, for the arrows and the pointer. */
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Slider {...args} />
    </div>
  ),
};
