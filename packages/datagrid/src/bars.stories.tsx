import { Button } from "@lisa-ui/react/button";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { BulkBar } from "./bars.tsx";

const meta = {
  title: "Datagrid/BulkBar",
  component: BulkBar,
  args: {
    status: "2 selected",
    busy: false,
    children: <Button>Download PDF</Button>,
    onClear: fn(),
  },
  render: (args) => (
    <div className="flex min-h-40 flex-col">
      <BulkBar {...args} />
    </div>
  ),
} satisfies Meta<typeof BulkBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Select nothing" }));
    await expect(args.onClear).toHaveBeenCalledOnce();
  },
};
