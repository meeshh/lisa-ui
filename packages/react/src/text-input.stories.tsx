import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TextInput } from "./text-input.tsx";

const meta = {
  title: "Forms/TextInput",
  component: TextInput,
  args: {
    "aria-label": "Filter",
    placeholder: "Filter",
    value: "",
    disabled: false,
    onChange: fn(),
  },
  parameters: { live: { value: "onChange" } },
} satisfies Meta<typeof TextInput>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Without a `FormControl` it has its own frame, and needs a name of its own. */
export const Playground: Story = {};
export const Disabled: Story = { args: { value: "Not now", disabled: true } };
