import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { FilterTab, FilterTabs } from "./filter-tabs.tsx";

const meta = {
  title: "Layout/Filter tabs",
  component: FilterTabs,
  args: {
    "aria-label": "Status",
    value: "all",
    onValueChange: fn(),
    children: (
      <>
        <FilterTab value="all" hint="1">
          All
        </FilterTab>
        <FilterTab value="open" hint="2">
          Open
        </FilterTab>
        <FilterTab value="waiting" hint="3">
          Waiting
        </FilterTab>
        <FilterTab value="done" hint="4">
          Done
        </FilterTab>
      </>
    ),
    className: "",
  },
} satisfies Meta<typeof FilterTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One stop for Tab; the arrows choose. They are radios, not tabs, and the hint is not read out. */
export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("radiogroup", { name: "Status" })).toBeVisible();
    canvas.getByRole("radio", { name: "All" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("open");
    await expect(canvas.getByRole("radio", { name: "Open" })).toBeChecked();
    await expect(canvas.queryAllByRole("tab")).toHaveLength(0);
    await expect(canvas.queryByRole("radio", { name: "Open 2" })).toBeNull();
  },
};
export const Disabled: Story = {
  args: {
    children: (
      <>
        <FilterTab value="all" hint="1">
          All
        </FilterTab>
        <FilterTab value="open" hint="2">
          Open
        </FilterTab>
        <FilterTab value="waiting" hint="3" disabled>
          Waiting
        </FilterTab>
        <FilterTab value="done" hint="4">
          Done
        </FilterTab>
      </>
    ),
  },
};
/** Where there is no room the row scrolls, and the focused one comes into sight. */
export const Narrow: Story = {
  render: (args) => (
    <div className="max-w-64">
      <FilterTabs {...args} />
    </div>
  ),
};
/** From right to left the arrows still go where they point. */
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <FilterTabs {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole("radio", { name: "All" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("radio", { name: "Open" })).toBeChecked();
  },
};
