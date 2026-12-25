import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./badge.tsx";

const meta = {
  title: "Display/Badge",
  component: Badge,
  args: { children: "Draft", tone: "neutral" },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Draft</Badge>
      <Badge tone="info">Sent</Badge>
      <Badge tone="success">Accepted</Badge>
      <Badge tone="warning">Expired</Badge>
      <Badge tone="danger">Declined</Badge>
    </div>
  ),
};
