import type { Meta, StoryObj } from "@storybook/react-vite";
import { DistributionBar } from "./distribution-bar.tsx";

const meta = {
  title: "Display/DistributionBar",
  component: DistributionBar,
  args: {
    parts: [
      { key: "accepted", value: 6, tone: "success" },
      { key: "waiting", value: 3, tone: "secondary" },
      { key: "declined", value: 1, tone: "danger" },
    ],
  },
  render: (args) => (
    <div className="max-w-sm">
      <DistributionBar {...args} />
      <p className="mt-2">{args.parts.map(({ key, value }) => `${value} ${key}`).join(", ")}</p>
    </div>
  ),
} satisfies Meta<typeof DistributionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** It is only drawn, so the words beside it say the same. */
export const Playground: Story = {};
