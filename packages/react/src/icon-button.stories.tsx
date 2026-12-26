import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil, Pin } from "lucide-react";
import { useState } from "react";
import { expect, fn, within } from "storybook/test";
import { IconButton } from "./icon-button.tsx";

const meta = {
  title: "Actions/IconButton",
  component: IconButton,
  args: {
    label: "Edit",
    variant: "ghost",
    busy: false,
    disabled: false,
    children: <Pencil aria-hidden />,
    onClick: fn(),
  },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Its name shows to the keyboard as well. */
export const Playground: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Edit" })).toHaveFocus();
    await within(canvasElement.ownerDocument.body).findByText("Edit");
  },
};
/** On or off: a tint and `aria-pressed`, and the label stays the same. */
export const Pressed: Story = {
  tags: ["themes"],
  render: () => {
    const [pinned, setPinned] = useState(true);
    return (
      <div className="flex gap-2">
        <IconButton label="Pin" pressed={pinned} onClick={() => setPinned(!pinned)}>
          <Pin aria-hidden />
        </IconButton>
        <IconButton label="Pin the other" pressed={false}>
          <Pin aria-hidden />
        </IconButton>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const pin = canvas.getByRole("button", { name: "Pin" });
    await expect(pin).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(pin);
    await expect(pin).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(pin);
  },
};
