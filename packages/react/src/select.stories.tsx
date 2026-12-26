import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Select } from "./select.tsx";

const meta = {
  title: "Forms/Select",
  component: Select,
  args: {
    "aria-label": "Country",
    value: "lb",
    placeholder: "Choose one",
    bare: false,
    disabled: false,
    options: [
      { value: "lb", label: "Lebanon", note: "Beirut" },
      { value: "se", label: "Sweden", note: "Stockholm" },
      { value: "nl", label: "Netherlands" },
    ],
    onValueChange: fn(),
  },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Only the text and its arrow, for a choice inside something else. */
export const Bare: Story = { args: { bare: true } };
/** The button by `className`, the list by `popupClassName`. */
export const OwnLook: Story = {
  args: { className: "h-7 w-40 rounded-md bg-raised", popupClassName: "rounded-sm border-field" },
};
