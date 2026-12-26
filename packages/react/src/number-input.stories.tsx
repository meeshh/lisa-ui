import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NumberInput } from "./number-input.tsx";

const meta = {
  title: "Forms/NumberInput",
  component: NumberInput,
  args: { "aria-label": "Price", value: 12.5, cents: true, disabled: false, onValueChange: fn() },
} satisfies Meta<typeof NumberInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
