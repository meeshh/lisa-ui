import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Sparkline } from "./sparkline.tsx";

const meta = {
  title: "Charts/Sparkline",
  component: Sparkline,
  args: {
    "aria-label": "Visitors in the last twelve weeks, going up",
    values: [12, 14, 13, 17, 16, 19, 18, 22, 21, 25, 24, 28],
    color: "primary",
    area: false,
  },
  argTypes: { values: { control: false } },
} satisfies Meta<typeof Sparkline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: /going up/ })).toBeVisible();
  },
};
/** The number says it, and the line shows the way. */
export const BesideANumber: Story = {
  render: (args) => (
    <div className="flex items-end gap-4">
      <span className="text-xl font-semibold">1,284</span>
      <Sparkline {...args} area color="emerald" />
      <Sparkline {...args} color="rose" aria-label="With a gap" values={[9, 7, 8, null, 5, 6, 3]} />
    </div>
  ),
};
