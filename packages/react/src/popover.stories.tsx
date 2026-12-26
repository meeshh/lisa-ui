import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./badge.tsx";
import { Popover } from "./popover.tsx";
import { Steps } from "./steps.tsx";

const meta = {
  title: "Overlays/Popover",
  component: Popover,
  args: {
    label: "Progress",
    openOnHover: true,
    align: "start",
    side: "bottom",
    trigger: (
      <button type="button" className="rounded-full">
        <Badge tone="info">Sent</Badge>
        <span className="sr-only">, show the progress</span>
      </button>
    ),
    children: (
      <Steps
        label="Progress"
        summary="1 of 3 done"
        steps={[
          { name: "Offer", state: "done" },
          { name: "Order", state: "now" },
          { name: "Invoice", state: "later" },
        ]}
      />
    ),
  },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Opens by pointing at it as well, and with a click, a tap and Enter. */
export const Playground: Story = {};
