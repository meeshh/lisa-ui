import type { Meta, StoryObj } from "@storybook/react-vite";
import { Kbd } from "./kbd.tsx";

const meta = {
  title: "Display/Kbd",
  component: Kbd,
  args: { keys: "mod+k", mac: true },
} satisfies Meta<typeof Kbd>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Kinds: Story = {
  render: () => (
    <div className="flex gap-4">
      <Kbd mac keys="mod+k" />
      <Kbd mac={false} keys="mod+shift+enter" />
      <Kbd keys="g o" />
      <Kbd keys={["arrowup", "arrowdown"]} />
    </div>
  ),
};
