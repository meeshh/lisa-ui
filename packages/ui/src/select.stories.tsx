import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor, within } from "storybook/test";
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

export const Playground: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const field = canvas.getByRole("combobox", { name: /Country/ });
    field.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    const page = within(canvasElement.ownerDocument.body);
    // The list takes the keyboard a moment after it opened.
    const chosen = await page.findByRole("option", { name: /Lebanon/ });
    await waitFor(() => expect(chosen).toHaveAttribute("data-highlighted"));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(field).toHaveTextContent("Sweden");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("se");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
  },
};
/** Only the text and its arrow, for a choice inside something else. */
export const Bare: Story = { args: { bare: true } };
