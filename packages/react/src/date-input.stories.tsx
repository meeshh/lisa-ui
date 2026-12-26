import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DateInput } from "./date-input.tsx";
import { FormControl } from "./form-control.tsx";

const meta = {
  title: "Forms/DateInput",
  component: DateInput,
  args: {
    value: "2026-12-25",
    today: "2026-12-25",
    clearable: true,
    weekStartsOn: 1,
    disabled: false,
    onValueChange: fn(),
  },
  render: (args) => (
    <FormControl label="Valid until" disabled={args.disabled ?? false} className="max-w-xs">
      <DateInput {...args} />
    </FormControl>
  ),
} satisfies Meta<typeof DateInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Without a `FormControl` it needs a name of its own. */
export const Alone: Story = {
  args: { "aria-label": "From", value: "", clearable: false },
  render: (args) => (
    <div className="max-w-48">
      <DateInput {...args} />
    </div>
  ),
};
