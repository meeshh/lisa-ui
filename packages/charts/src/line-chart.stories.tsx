import { Panel } from "@lisa-ui/react/panel";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { LineChart } from "./line-chart.tsx";

const DAYS = Array.from({ length: 14 }, (_, day) => `${day + 1} May`);
const wave = (from: number, by: number, shift: number) =>
  DAYS.map((_, day) => Math.round(from + Math.sin((day + shift) / 2) * by + day));

/** The tooltip stays inside the plot, and off what is drawn at the pointed day. */
const insideAndBeside = (plot: HTMLElement, beside?: DOMRect) => {
  const box = plot.getBoundingClientRect();
  const tip = plot.querySelector("[data-tip]")?.getBoundingClientRect();
  if (!tip) throw new Error("No tooltip");
  expect(tip.left).toBeGreaterThanOrEqual(box.left - 0.5);
  expect(tip.right).toBeLessThanOrEqual(box.right + 0.5);
  expect(tip.top).toBeGreaterThanOrEqual(box.top - 0.5);
  expect(tip.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
  if (beside) expect(tip.right <= beside.left + 0.5 || tip.left >= beside.right - 0.5).toBe(true);
};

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
export const Playground: Story = {
  tags: ["themes"],
  play: async ({ canvas, userEvent }) => {
    const plot = canvas.getByRole("group", { name: "Temperature by day" });
    await waitFor(() => expect(plot.querySelectorAll("[data-line]")).toHaveLength(3));
    const box = plot.getBoundingClientRect();
    await fireEvent.pointerMove(plot, {
      ...{ clientX: box.right - 8, clientY: box.top + 9, pointerType: "mouse" },
    });
    await expect(plot.querySelectorAll("circle")).toHaveLength(3);
    await fireEvent.pointerOut(plot, { pointerType: "mouse" });
    plot.focus();
    await userEvent.keyboard("{Home}{ArrowRight}");
    await expect(within(plot).getByRole("status")).toHaveTextContent("2 May: North 17°");
  },
};
/** Starts at zero, because what is filled is read as an amount. */
export const Area: Story = {
  args: {
    "aria-label": "Members by day",
    area: true,
    series: [{ key: "members", name: "Members", values: wave(120, 14, 1), color: "purple" }],
    guides: [{ name: "Room for", value: 150 }],
    format: String,
  },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByText("0")).toBeVisible());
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
  play: async ({ canvas }) => {
    const row = canvas.getByRole("row", { name: /^5 May/ });
    await expect(within(row).getByRole("cell")).toHaveTextContent("–");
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
  play: async ({ canvas, userEvent }) => {
    const plot = canvas.getByRole("group", { name: "Temperature by month, narrow" });
    await waitFor(() => expect(plot.querySelectorAll("[data-line]")).toHaveLength(1));
    plot.focus();
    const check = () =>
      waitFor(() => insideAndBeside(plot, plot.querySelector("circle")?.getBoundingClientRect()));
    await userEvent.keyboard("{Home}");
    await check();
    await userEvent.keyboard("{ArrowRight}".repeat(5));
    await check();
    await userEvent.keyboard("{End}");
    await check();
    plot.blur();
  },
};
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Panel title="Temperature" className="max-w-2xl">
        <LineChart {...args} />
      </Panel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // "13 May" stays in its own order.
    await waitFor(() => expect(canvasElement.querySelectorAll("bdi").length).toBeGreaterThan(20));
  },
};
