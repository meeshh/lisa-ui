import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Button } from "./button.tsx";
import { Dialog, DialogClose, DialogFrame, DialogTitle } from "./dialog.tsx";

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
/** `DialogFrame` with a header of the app's own, in its look. */
export const OwnHeader: Story = {
  render: ({ open, onOpenChange }) => (
    <>
      <Button onClick={() => onOpenChange(true)}>Share</Button>
      <DialogFrame
        open={open}
        onOpenChange={onOpenChange}
        className="max-w-sm rounded-md border-field p-0 shadow-palette"
        backdropClassName="bg-canvas/80 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between border-b border-line bg-raised px-4 py-2">
          <DialogTitle className="font-semibold">Share the list</DialogTitle>
          <DialogClose render={<Button size="small">Done</Button>} />
        </div>
        <p className="p-4">Nobody else can see it yet.</p>
      </DialogFrame>
    </>
  ),
};
/** The app decides about Escape: here it leaves the dialog open, and the app's own keys hear it. */
export const EscapeIsTheApps: Story = {
  render: ({ open, onOpenChange, ...args }) => (
    <>
      <Button onClick={() => onOpenChange(true)}>Show the link</Button>
      <Dialog
        {...args}
        open={open}
        onOpenChange={(next, change) => {
          if (change?.reason !== "escape-key") return onOpenChange(next, change);
          change.cancel();
          change.allowPropagation();
        }}
      />
    </>
  ),
};
