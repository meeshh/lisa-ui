import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil } from "lucide-react";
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
