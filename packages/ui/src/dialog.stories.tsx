import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor, within } from "storybook/test";
import { Button } from "./button.tsx";
import { Dialog } from "./dialog.tsx";

const meta = {
  title: "Overlays/Dialog",
  component: Dialog,
  args: {
    open: false,
    title: "The link is ready",
    description: "Whoever has it can read the offer.",
    closeLabel: "Close",
    children: <Button variant="primary">Copy</Button>,
    onOpenChange: fn(),
  },
  render: (args) => (
    <>
      <Button onClick={() => args.onOpenChange(true)}>Show the link</Button>
      <Dialog {...args} />
    </>
  ),
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

const pageOf = (canvas: HTMLElement) => within(canvas.ownerDocument.body);

export const Playground: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Show the link" });
    await userEvent.click(button);
    const dialog = await pageOf(canvasElement).findByRole("dialog", { name: "The link is ready" });
    await expect(dialog).toHaveAccessibleDescription("Whoever has it can read the offer.");
    await waitFor(() => expect(dialog).toHaveFocus());
    // Its tooltip is open now, and Escape is still for the dialog.
    await userEvent.tab();
    await waitFor(() => expect(pageOf(canvasElement).getByText("Close")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await waitFor(() => expect(button).toHaveFocus());
  },
};
