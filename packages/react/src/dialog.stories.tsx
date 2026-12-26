import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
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

export const Playground: Story = {};
