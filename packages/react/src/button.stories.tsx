import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil, Plus } from "lucide-react";
import { expect, fn } from "storybook/test";
import { Button, ButtonLabel } from "./button.tsx";
import { IconButton } from "./icon-button.tsx";

const meta = {
  title: "Actions/Button",
  component: Button,
  args: {
    children: "Save",
    variant: "secondary",
    size: "default",
    busy: false,
    disabled: false,
    onClick: fn(),
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Save" });
    // Without the classes of the packages every other story would pass as well.
    await expect(getComputedStyle(button).display).toBe("inline-flex");
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button variant="primary">Primary</Button>
      <Button>Secondary</Button>
      <Button variant="neutral">Neutral</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button size="small">Small</Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
};
export const Busy: Story = {
  args: { busy: true, variant: "primary" },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button");
    await expect(button).toHaveAttribute("aria-busy", "true");
    button.click();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
/** `render` takes a link, also the one of a router. */
export const AsLink: Story = {
  args: { nativeButton: false, render: <a href="#somewhere">Open</a>, children: "Open" },
};
export const WithIcon: Story = {
  render: () => (
    <div className="flex gap-2">
      <Button>
        <Plus aria-hidden /> <ButtonLabel>Add item</ButtonLabel>
      </Button>
      <IconButton label="Edit">
        <Pencil aria-hidden />
      </IconButton>
    </div>
  ),
};
