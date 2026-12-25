import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Tab, TabList, TabPanel, Tabs } from "./tabs.tsx";

const meta = {
  title: "Layout/Tabs",
  component: Tabs,
  args: {
    value: "items",
    onValueChange: fn(),
    children: (
      <>
        <TabList aria-label="Show">
          <Tab value="items" hint="1">
            Items
          </Tab>
          <Tab value="details" hint="2">
            Details
          </Tab>
        </TabList>
        <TabPanel value="items">
          <p className="py-4">What is in it</p>
        </TabPanel>
        <TabPanel value="details">
          <p className="py-4">Who it is for</p>
        </TabPanel>
      </>
    ),
  },
  argTypes: { value: { options: ["items", "details"], control: { type: "inline-radio" } } },
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    canvas.getByRole("tab", { name: "Items" }).focus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(canvas.getByRole("tabpanel", { name: "Details" })).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("details");
  },
};
