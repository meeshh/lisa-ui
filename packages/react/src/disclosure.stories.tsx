import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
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

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: /More about shipping/ });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await expect(await canvas.findByText(/It leaves on Monday/)).toBeVisible();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(canvas.queryByText(/It leaves on Monday/)).toBeNull());
  },
};
export const Open: Story = { args: { open: true } };
export const Disabled: Story = { args: { disabled: true } };
/** What was typed in it is still there after it was closed. */
export const KeepMounted: Story = {
  args: { open: true, keepMounted: true, children: <TextInput aria-label="Note" /> },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Note" }), "Ring twice");
    const button = canvas.getByRole("button", { name: /More about shipping/ });
    await userEvent.click(button);
    await waitFor(() => expect(canvas.queryByRole("textbox")).toBeNull());
    await userEvent.click(button);
    await expect(await canvas.findByRole("textbox", { name: "Note" })).toHaveValue("Ring twice");
  },
};
/** The arrow points into the page, and down once it is open. */
export const RightToLeft: Story = {
  args: { open: true },
  render: (args) => (
    <div dir="rtl">
      <Disclosure {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const { rotate, scale } = getComputedStyle(
      canvas.getByRole("button").querySelector("svg") as SVGElement,
    );
    // Turned over and then a quarter back: down, as from left to right.
    await expect([rotate, scale]).toEqual(["-90deg", "-1 1"]);
  },
};
