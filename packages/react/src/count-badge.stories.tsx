import type { Meta, StoryObj } from "@storybook/react-vite";
import { CountBadge } from "./count-badge.tsx";

const meta = {
  title: "Display/CountBadge",
  component: CountBadge,
  args: { count: 3, label: "unread", max: 99, tone: "new" },
} satisfies Meta<typeof CountBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** A screen reader still hears how many there are. */
export const Many: Story = {
  args: { count: 128 },
};
export const Tones: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <CountBadge count={3} label="unread" />
      <CountBadge count={12} label="open" tone="primary" />
      <CountBadge count={7} label="items" tone="neutral" />
    </div>
  ),
};
/** Nothing shows, not even a 0. */
export const None: Story = {
  render: () => (
    <p>
      Messages <CountBadge count={0} label="unread" />
    </p>
  ),
};
