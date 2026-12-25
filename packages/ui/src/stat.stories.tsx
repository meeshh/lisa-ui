import type { Meta, StoryObj } from "@storybook/react-vite";
import { Clock, FlaskConical, Truck } from "lucide-react";
import { Stat, StatGroup } from "./stat.tsx";

const meta = {
  title: "Display/Stat",
  component: Stat,
  args: {
    name: "Products",
    value: "$800.00",
    under: "12 items",
    tone: "green",
    icon: <FlaskConical />,
  },
} satisfies Meta<typeof Stat>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Group: Story = {
  render: () => (
    <StatGroup>
      <Stat name="Products" value="$800.00" under="12 items" icon={<FlaskConical />} tone="green" />
      <Stat name="Work" value="$150.00" under="3 hours" icon={<Clock />} tone="blue" />
      <Stat name="Shipping" value="$50.00" icon={<Truck />} tone="pink" />
    </StatGroup>
  ),
};
