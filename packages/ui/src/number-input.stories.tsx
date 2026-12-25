import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { NumberInput } from "./number-input.tsx";

const meta = {
  title: "Forms/NumberInput",
  component: NumberInput,
  args: { "aria-label": "Price", value: 12.5, cents: true, disabled: false, onValueChange: fn() },
} satisfies Meta<typeof NumberInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Price" });
    await expect(field).toHaveValue("12.50");
    await userEvent.clear(field);
    await userEvent.type(field, "7,5x");
    await expect(field).toHaveValue("7.5");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(7.5);
    await userEvent.tab();
    await expect(field).toHaveValue("7.50");
  },
};
