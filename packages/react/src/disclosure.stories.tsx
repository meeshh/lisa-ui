import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Disclosure } from "./disclosure.tsx";
import { TextInput } from "./text-input.tsx";

const meta = {
  title: "Display/Disclosure",
  component: Disclosure,
  args: {
    label: "More about shipping",
    hint: "3",
    open: false,
    disabled: false,
    keepMounted: false,
    onOpenChange: fn(),
    children: "It leaves on Monday and takes two days.",
  },
} satisfies Meta<typeof Disclosure>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Open: Story = { args: { open: true } };
export const Disabled: Story = { args: { disabled: true } };
/** What was typed in it is still there after it was closed. */
export const KeepMounted: Story = {
  args: { open: true, keepMounted: true, children: <TextInput aria-label="Note" /> },
};
/** The arrow points into the page, and down once it is open. */
export const RightToLeft: Story = {
  args: { open: true },
  render: (args) => (
    <div dir="rtl">
      <Disclosure {...args} />
    </div>
  ),
};
