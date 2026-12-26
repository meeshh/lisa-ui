import { Panel } from "@lisa-ui/react/panel";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { DonutChart } from "./donut-chart.tsx";

const meta = {
  title: "Charts/DonutChart",
  component: DonutChart,
  args: {
    "aria-label": "Costs by kind",
    parts: [
      { key: "rent", name: "Rent", value: 1200 },
      { key: "food", name: "Food", value: 640 },
      { key: "travel", name: "Travel", value: 310 },
      { key: "fun", name: "Going out", value: 220 },
      { key: "other", name: "Other", value: 130, color: "neutral" },
    ],
    format: (value) => `$${value.toLocaleString("en-US")}`,
    children: undefined,
  },
  argTypes: { parts: { control: false }, children: { control: false } },
  render: (args) => (
    <Panel title="Costs" className="max-w-md">
      <DonutChart {...args}>
        <span className="text-lg font-semibold">$2,500</span>
        <span className="text-soft">a month</span>
      </DonutChart>
    </Panel>
  ),
} satisfies Meta<typeof DonutChart>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Every part is written beside it, with its amount and share. */
export const Playground: Story = {
  tags: ["themes"],
  play: async ({ canvas }) => {
    const rows = within(canvas.getByRole("list", { name: "Costs by kind" })).getAllByRole(
      "listitem",
    );
    await expect(rows).toHaveLength(5);
    await expect(rows[0]).toHaveTextContent("Rent$1,20048%");
  },
};
export const Narrow: Story = {
  render: (args) => (
    <Panel title="Costs" className="w-64">
      <DonutChart {...args} />
    </Panel>
  ),
};
export const OnePart: Story = {
  args: { parts: [{ key: "rent", name: "Rent", value: 1200, color: "blue" }] },
};
export const Nothing: Story = {
  args: { parts: [{ key: "rent", name: "Rent", value: 0 }] },
  render: (args) => <DonutChart {...args} />,
};
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="max-w-md">
      <DonutChart {...args} />
    </div>
  ),
};
