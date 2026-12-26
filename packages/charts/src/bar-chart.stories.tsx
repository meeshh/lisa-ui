import { Panel } from "@lisa-ui/react/panel";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarChart } from "./bar-chart.tsx";

const MONTHS = ["January", "February", "March", "April", "May", "June"];
const WAYS = [
  { key: "web", name: "Website", values: [320, 410, 380, 460, 520, 490] },
  { key: "shop", name: "Shop", values: [180, 160, 210, 240, 200, 260] },
  { key: "phone", name: "Phone", values: [90, 70, 85, 60, 75, 50] },
];

const YEAR = [
  ...["January", "February", "March", "April", "May", "June"],
  ...["July", "August", "September", "October", "November", "December"],
];
const ORDERS = [
  { key: "orders", name: "Orders", values: [32, 41, 38, 46, 52, 49, 44, 40, 47, 53, 58, 61] },
];

const NARROW = { "aria-label": "Orders by month, narrow", labels: YEAR, series: ORDERS };

const meta = {
  title: "Charts/BarChart",
  component: BarChart,
  args: {
    "aria-label": "Orders by month",
    labels: MONTHS,
    series: WAYS,
    guides: [],
    stacked: false,
    horizontal: false,
    showValues: false,
    busy: false,
  },
  argTypes: { labels: { control: false }, series: { control: false }, guides: { control: false } },
  render: (args) => (
    <Panel title="Orders" className="max-w-2xl">
      <BarChart {...args} />
    </Panel>
  ),
} satisfies Meta<typeof BarChart>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The arrows go through the months, and say what each has. */
export const Playground: Story = {};
/** Where together they are something. */
export const Stacked: Story = {
  args: { stacked: true, guides: [{ name: "Goal", value: 700 }] },
};
/** For names that are long, or many. */
export const Horizontal: Story = {
  args: {
    "aria-label": "Visitors by page",
    labels: ["Opening hours", "How to find us", "Everything about delivery abroad", "Jobs"],
    series: [{ key: "visitors", name: "Visitors", values: [1840, 1210, 640, 85] }],
    horizontal: true,
    showValues: true,
  },
};
/** Below zero they go the other way. */
export const Negative: Story = {
  args: {
    "aria-label": "Change by month",
    series: [{ key: "change", name: "Change", values: [12, -8, 5, -14, 9, 3], color: "blue" }],
    showValues: true,
    format: (value) => `${value > 0 ? "+" : ""}${value}%`,
  },
};
export const NegativeStacked: Story = {
  args: {
    "aria-label": "In and out",
    stacked: true,
    horizontal: true,
    series: [
      { key: "in", name: "In", values: [40, 52, 38, 61, 45, 50], color: "emerald" },
      { key: "out", name: "Out", values: [-30, -34, -41, -28, -39, -25], color: "rose" },
    ],
  },
};
/** Names that don't fit are left out, not turned. */
export const ManyInLittleRoom: Story = {
  args: {
    "aria-label": "Steps by day",
    labels: Array.from({ length: 30 }, (_, day) => `Day ${day + 1}`),
    series: [
      {
        ...{ key: "steps", name: "Steps", color: "orange" },
        values: Array.from({ length: 30 }, (_, day) => 6000 + ((day * 3701) % 6000)),
      },
    ],
  },
  render: (args) => (
    <Panel title="Steps" className="w-72">
      <BarChart {...args} />
    </Panel>
  ),
};
/** In a narrow chart the tooltip stays inside it, beside the month. */
export const Narrow: Story = {
  args: NARROW,
  render: (args) => (
    <Panel title="Orders" className="w-72">
      <BarChart {...args} />
    </Panel>
  ),
};
export const NarrowHorizontal: Story = {
  args: { ...NARROW, horizontal: true },
  render: (args) => (
    <Panel title="Orders" className="w-72">
      <BarChart {...args} />
    </Panel>
  ),
};
export const NarrowRightToLeft: Story = {
  args: NARROW,
  render: (args) => (
    <div dir="rtl">
      <Panel title="Orders" className="w-72">
        <BarChart {...args} />
      </Panel>
    </div>
  ),
};
/** While new values are on their way, the old ones stay. */
export const Busy: Story = { args: { busy: true } };
export const Nothing: Story = { args: { labels: [], series: [] } };
export const RightToLeft: Story = {
  args: { guides: [{ name: "Goal", value: 450 }] },
  render: (args) => (
    <div dir="rtl">
      <Panel title="Orders" className="max-w-2xl">
        <BarChart {...args} />
        <BarChart {...args} aria-label="The same, lying" horizontal />
      </Panel>
    </div>
  ),
};
