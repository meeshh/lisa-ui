import type { Meta, StoryObj } from "@storybook/react-vite";
import { Steps } from "./steps.tsx";

const meta = {
  title: "Display/Steps",
  component: Steps,
  args: {
    label: "Progress",
    summary: "2 of 5 done",
    steps: [
      { name: "Offer", state: "done", detail: "OFF-2026-0001" },
      { name: "Order", state: "done" },
      { name: "Delivery", state: "now" },
      { name: "Invoice", state: "later" },
      { name: "Payment", state: "stopped" },
    ],
  },
  render: (args) => (
    <div className="max-w-xs">
      <Steps {...args} />
    </div>
  ),
} satisfies Meta<typeof Steps>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
