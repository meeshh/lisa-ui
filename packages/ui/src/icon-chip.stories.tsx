import type { Meta, StoryObj } from "@storybook/react-vite";
import { Clock, FlaskConical, Package, Truck } from "lucide-react";
import { IconChip } from "./icon-chip.tsx";

const meta = {
  title: "Display/IconChip",
  component: IconChip,
  args: {
    label: "Product",
    tone: "green",
    size: "default",
    children: <FlaskConical aria-hidden />,
  },
} satisfies Meta<typeof IconChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Tones: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <IconChip size="small" tone="green" label="Product">
        <FlaskConical aria-hidden />
      </IconChip>
      <IconChip tone="orange" label="Package">
        <Package aria-hidden />
      </IconChip>
      <IconChip tone="blue" label="Work">
        <Clock aria-hidden />
      </IconChip>
      <IconChip size="large" tone="pink" label="Shipping">
        <Truck aria-hidden />
      </IconChip>
    </div>
  ),
};
