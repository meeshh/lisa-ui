import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor, within } from "storybook/test";
import { Button } from "./button.tsx";
import { ConfirmDialog } from "./confirm-dialog.tsx";

const meta = {
  title: "Overlays/ConfirmDialog",
  component: ConfirmDialog,
  args: {
    open: false,
    title: "Delete the draft?",
    children: "It is removed for good.",
    action: "Delete draft",
    cancelLabel: "Cancel",
    danger: true,
    onConfirm: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <>
      <Button onClick={() => args.onOpenChange(true)}>Delete</Button>
      <ConfirmDialog {...args} />
    </>
  ),
} satisfies Meta<typeof ConfirmDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

const pageOf = (canvas: HTMLElement) => within(canvas.ownerDocument.body);

export const Playground: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete" }));
    const page = pageOf(canvasElement);
    await waitFor(() => expect(page.getByRole("button", { name: "Cancel" })).toHaveFocus());
    await userEvent.click(page.getByRole("button", { name: "Delete draft" }));
    await expect(args.onConfirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(page.queryByRole("alertdialog")).toBeNull());
  },
};
