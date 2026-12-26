import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Button } from "./button.tsx";
import { createToast } from "./toast.tsx";
import { Toaster, type ToasterProps } from "./toaster.tsx";

const toast = createToast();
const onUndo = fn();

const meta = {
  title: "Overlays/Toast",
  component: Toaster,
  args: { toast, limit: 3 },
  render: (args: ToasterProps) => (
    <>
      <div className="flex min-h-72 flex-wrap content-start gap-2">
        <Button onClick={() => toast("Nadim is here")}>Plain</Button>
        <Button onClick={() => toast.success("Offer sent")}>Success</Button>
        <Button
          onClick={() =>
            toast.error("Not saved", { description: "The connection dropped. Try again." })
          }
        >
          Error
        </Button>
        <Button onClick={() => toast.warning("Check the price")}>Warning</Button>
        <Button
          onClick={() =>
            toast.info("Customer archived", {
              duration: 0,
              action: { label: "Undo", onClick: onUndo },
            })
          }
        >
          With an action
        </Button>
      </div>
      <Toaster {...args} />
    </>
  ),
} satisfies Meta<typeof Toaster>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
