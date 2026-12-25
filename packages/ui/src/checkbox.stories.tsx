import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Checkbox, Radio } from "./checkbox.tsx";

const meta = {
  title: "Forms/Checkbox",
  component: Checkbox,
  args: {
    label: "Send a copy",
    helperText: "To whoever made it",
    checked: false,
    indeterminate: false,
    disabled: false,
    onChange: fn(),
  },
  parameters: { live: { checked: "onChange" } },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: /Send a copy/ });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};
/** Some of what it stands for is chosen. */
export const Indeterminate: Story = { args: { label: "All of them", indeterminate: true } };
export const Disabled: Story = { args: { label: "Not possible", disabled: true } };
/** One of a few that share a `name`, in a `fieldset` with a `legend`. */
export const Radios: Story = {
  render: () => (
    <fieldset className="grid gap-2">
      <legend className="mb-2">Send it</legend>
      <Radio name="when" label="Now" defaultChecked />
      <Radio name="when" label="Tomorrow" helperText="At nine" />
    </fieldset>
  ),
};
