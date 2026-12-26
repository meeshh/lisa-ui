import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { FieldGroup } from "./field-group.tsx";
import { Switch } from "./switch.tsx";

const meta = {
  title: "Forms/Switch",
  component: Switch,
  args: {
    label: "Remind me",
    helperText: "A day before, at nine",
    checked: false,
    disabled: false,
    onCheckedChange: fn(),
  },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Its words can be pressed too, and Space and Enter turn it. */
export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const control = canvas.getByRole("switch", { name: "Remind me" });
    await expect(control).toHaveAccessibleDescription("A day before, at nine");
    await userEvent.click(canvas.getByText("Remind me"));
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledOnce();
    control.focus();
    await userEvent.keyboard(" ");
    await expect(control).not.toBeChecked();
    await userEvent.keyboard("{Enter}");
    await expect(control).toBeChecked();
  },
};
export const On: Story = { args: { checked: true } };
export const Disabled: Story = {
  render: () => (
    <div className="grid gap-2">
      <Switch label="Off for everybody" checked={false} disabled onCheckedChange={fn()} />
      <Switch label="On for everybody" checked disabled onCheckedChange={fn()} />
    </div>
  ),
};
/** Where something else says what it is about. */
export const WithoutWords: Story = {
  args: { label: "", helperText: "", "aria-label": "Remind me" },
  play: async ({ canvas, userEvent }) => {
    const control = canvas.getByRole("switch", { name: "Remind me" });
    await userEvent.click(control);
    await expect(control).toBeChecked();
  },
};
export const InAGroup: Story = {
  render: () => (
    <FieldGroup className="max-w-sm">
      <Switch label="Remind me" helperText="A day before" checked onCheckedChange={fn()} />
      <Switch label="Send a copy" checked={false} onCheckedChange={fn()} />
    </FieldGroup>
  ),
};
export const RightToLeft: Story = {
  args: { checked: true },
  render: (args) => (
    <div dir="rtl">
      <Switch {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const control = canvas.getByRole("switch");
    const [track, thumb] = [control, control.firstElementChild as Element].map((one) =>
      one.getBoundingClientRect(),
    ) as [DOMRect, DOMRect];
    await expect(thumb.left - track.left).toBeLessThan(track.right - thumb.right);
    await expect(thumb.left).toBeGreaterThan(track.left);
  },
};
