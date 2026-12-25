import type { Meta, StoryObj } from "@storybook/react-vite";
import { Code } from "./code.tsx";

const meta = {
  title: "Display/Code",
  component: Code,
  args: { children: "MX-300/O0-1l" },
} satisfies Meta<typeof Code>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Zero and O, one and l can be told apart. */
export const Playground: Story = {};
