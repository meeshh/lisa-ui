import { Panel } from "@lisa-ui/react/panel";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, waitFor, within } from "storybook/test";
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

/** The tooltip stays inside the plot, and off the band that is pointed at. */
const insideAndBeside = (plot: HTMLElement, beside?: DOMRect, lying = false) => {
  const box = plot.getBoundingClientRect();
  const tip = plot.querySelector("[data-tip]")?.getBoundingClientRect();
  if (!tip) throw new Error("No tooltip");
  expect(tip.left).toBeGreaterThanOrEqual(box.left - 0.5);
  expect(tip.right).toBeLessThanOrEqual(box.right + 0.5);
  expect(tip.top).toBeGreaterThanOrEqual(box.top - 0.5);
  expect(tip.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
  if (!beside) return;
  const apart = lying
    ? tip.bottom <= beside.top + 0.5 || tip.top >= beside.bottom - 0.5
    : tip.right <= beside.left + 0.5 || tip.left >= beside.right - 0.5;
  expect(apart).toBe(true);
};
/** Home, the middle and End: each time the tooltip is checked after it has moved. */
const walk = async (
  canvas: { getByRole: (role: string, options: { name: string }) => HTMLElement },
  userEvent: { keyboard: (keys: string) => Promise<void> },
  { name, onward, lying = false }: { name: string; onward: string; lying?: boolean },
) => {
  const plot = canvas.getByRole("group", { name });
  await waitFor(() => expect(plot.querySelectorAll("[data-bar]").length).toBeGreaterThan(0));
  plot.focus();
  const check = () =>
    waitFor(() => {
      const band = plot.querySelector("svg rect.fill-raised")?.getBoundingClientRect();
      insideAndBeside(plot, band, lying);
    });
  await userEvent.keyboard("{Home}");
  await check();
  await userEvent.keyboard(`{${onward}}`.repeat(5));
  await check();
  await userEvent.keyboard("{End}");
  await check();
  plot.blur();
};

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
export const Playground: Story = {
  tags: ["themes"],
  play: async ({ canvas, userEvent }) => {
    const plot = canvas.getByRole("group", { name: "Orders by month" });
    await waitFor(() => expect(plot.querySelectorAll("[data-bar]")).toHaveLength(18));
    plot.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(within(plot).getByRole("status")).toHaveTextContent(
      "February: Website 410, Shop 160, Phone 70",
    );
    await userEvent.keyboard("{End}");
    await expect(within(plot).getByRole("status")).toHaveTextContent("June: Website 490");
    await userEvent.keyboard("{Escape}");
    await expect(within(plot).queryByText("490")).toBeNull();
    plot.blur();
  },
};
/** Every value, for who would rather read them. A screen reader always has it. */
export const AsTable: Story = {
  play: async ({ canvas, userEvent }) => {
    const row = () => canvas.getByRole("row", { name: /^March/ });
    await expect(within(row()).getAllByRole("cell")[0]).toHaveTextContent("380");
    const button = canvas.getByRole("button", { name: "Show as a table" });
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(row()).toBeVisible();
    await expect(canvas.queryByRole("status")).toBeNull();
  },
};
/** Pressing a name leaves only that one in colour. */
export const OneOfThem: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const bar = (key: string) => canvasElement.querySelector(`[data-bar="${key}"]`);
    await waitFor(() => expect(bar("web")).not.toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Shop" }));
    await expect(bar("web")).toHaveAttribute("opacity", "0.18");
    await expect(bar("shop")).toHaveAttribute("opacity", "1");
  },
};
/** Where together they are something. */
export const Stacked: Story = {
  tags: ["themes"],
  args: { stacked: true, guides: [{ name: "Goal", value: 700 }] },
  play: async ({ canvas, canvasElement }) => {
    const plot = canvas.getByRole("group");
    await waitFor(() => expect(canvasElement.querySelector("[data-bar]")).not.toBeNull());
    const box = plot.getBoundingClientRect();
    await fireEvent.pointerMove(plot, {
      ...{ clientX: box.left + 5, clientY: box.top + 50, pointerType: "mouse" },
    });
    await expect(within(plot).getByText("320")).toBeVisible();
    await expect(within(plot).getByText("700")).toBeVisible();
  },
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
  play: ({ canvas, userEvent }) =>
    walk(canvas, userEvent, { name: "Orders by month, narrow", onward: "ArrowRight" }),
};
export const NarrowHorizontal: Story = {
  args: { ...NARROW, horizontal: true },
  render: (args) => (
    <Panel title="Orders" className="w-72">
      <BarChart {...args} />
    </Panel>
  ),
  play: ({ canvas, userEvent }) =>
    walk(canvas, userEvent, {
      ...{ name: "Orders by month, narrow", onward: "ArrowDown", lying: true },
    }),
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
  play: ({ canvas, userEvent }) =>
    walk(canvas, userEvent, { name: "Orders by month, narrow", onward: "ArrowLeft" }),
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
  play: async ({ canvas, canvasElement, userEvent }) => {
    const plot = canvas.getByRole("group", { name: "Orders by month" });
    await waitFor(() => expect(canvasElement.querySelector("[data-bar]")).not.toBeNull());
    const first = plot.querySelector("[data-bar]")?.getBoundingClientRect();
    const box = plot.getBoundingClientRect();
    await expect(first?.left).toBeGreaterThan(box.left + box.width / 2);
    plot.focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(within(plot).getByRole("status")).toHaveTextContent("February");
  },
};
