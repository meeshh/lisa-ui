import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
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

export const Playground: Story = {};
