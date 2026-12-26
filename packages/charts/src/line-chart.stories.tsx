import { Panel } from "@lisa-ui/react/panel";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LineChart } from "./line-chart.tsx";

const DAYS = Array.from({ length: 14 }, (_, day) => `${day + 1} May`);
const wave = (from: number, by: number, shift: number) =>
  DAYS.map((_, day) => Math.round(from + Math.sin((day + shift) / 2) * by + day));

const meta = {
  title: "Charts/LineChart",
  component: LineChart,
  args: {
    "aria-label": "Temperature by day",
    labels: DAYS,
    series: [
      { key: "north", name: "North", values: wave(14, 4, 0) },
      { key: "south", name: "South", values: wave(22, 3, 2) },
      { key: "coast", name: "Coast", values: wave(18, 2, 5) },
    ],
    guides: [],
    format: (value) => `${value}°`,
    area: false,
    fromZero: false,
    busy: false,
  },
  argTypes: { labels: { control: false }, series: { control: false }, guides: { control: false } },
  render: (args) => (
    <Panel title="Temperature" className="max-w-2xl">
      <LineChart {...args} />
    </Panel>
  ),
} satisfies Meta<typeof LineChart>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Anywhere over it, the nearest day is read, with the keyboard as well. */
export const Playground: Story = {};
/** Starts at zero, because what is filled is read as an amount. */
export const Area: Story = {
  args: {
    "aria-label": "Members by day",
    area: true,
    series: [{ key: "members", name: "Members", values: wave(120, 14, 1), color: "purple" }],
    guides: [{ name: "Room for", value: 150 }],
    format: String,
  },
};
/** What isn't known is a gap, and never 0. */
export const Gaps: Story = {
  args: {
    series: [
      {
        ...{ key: "north", name: "North", color: "rose" },
        values: wave(14, 4, 0).map((value, day) => ([4, 5, 7].includes(day) ? null : value)),
      },
    ],
  },
};
/** Each stands where its time is. */
export const Unevenly: Story = {
  args: {
    "aria-label": "Weight",
    labels: ["3 Jan", "5 Jan", "6 Jan", "20 Jan", "2 Feb", "28 Feb"],
    positions: [3, 5, 6, 20, 33, 59],
    series: [{ key: "weight", name: "Weight", values: [71.2, 71, 70.9, 70.1, 69.8, 69.4] }],
    format: (value) => `${value.toFixed(1)} kg`,
  },
};
export const BelowZero: Story = {
  args: {
    "aria-label": "Balance by day",
    area: true,
    series: [{ key: "balance", name: "Balance", values: wave(-4, 12, 0), color: "teal" }],
    format: String,
  },
};
/** In a narrow chart the tooltip stays inside it, beside the point. */
export const Narrow: Story = {
  args: {
    "aria-label": "Temperature by month, narrow",
    labels: [
      ...["January", "February", "March", "April", "May", "June"],
      ...["July", "August", "September", "October", "November", "December"],
    ],
    series: [
      {
        ...{ key: "north", name: "North", color: "blue" },
        values: [2, 3, 7, 11, 15, 19, 21, 20, 16, 11, 6, 3],
      },
    ],
  },
  render: (args) => (
    <Panel title="Temperature" className="w-72">
      <LineChart {...args} />
    </Panel>
  ),
};
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Panel title="Temperature" className="max-w-2xl">
        <LineChart {...args} />
      </Panel>
    </div>
  ),
};
