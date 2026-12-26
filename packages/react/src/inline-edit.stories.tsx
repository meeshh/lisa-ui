import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { InlineEdit } from "./inline-edit.tsx";

const meta = {
  title: "Forms/InlineEdit",
  component: InlineEdit,
  args: { "aria-label": "Title", value: "Biology lab", onValueChange: fn() },
  render: (args) => (
    <h1 className="text-lg font-semibold">
      <InlineEdit {...args} />
    </h1>
  ),
} satisfies Meta<typeof InlineEdit>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Escape brings back what it was. */
export const Playground: Story = {};
