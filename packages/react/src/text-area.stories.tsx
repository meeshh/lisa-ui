import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { TextArea } from "./text-area.tsx";

const meta = {
  title: "Forms/TextArea",
  component: TextArea,
  args: {
    "aria-label": "Notes",
    placeholder: "Notes",
    value: "",
    rows: 3,
    disabled: false,
    onChange: fn(),
  },
  parameters: { live: { value: "onChange" } },
} satisfies Meta<typeof TextArea>;
export default meta;
type Story = StoryObj<typeof meta>;

/** As high as what is in it, and never lower than `rows`. */
export const Playground: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Notes" });
    const before = field.clientHeight;
    await userEvent.type(field, "One{Enter}Two{Enter}Three{Enter}Four{Enter}Five");
    await expect(field.clientHeight).toBeGreaterThan(before);
  },
};
