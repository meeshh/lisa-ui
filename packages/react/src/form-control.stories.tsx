import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor, within } from "storybook/test";
import { Checkbox } from "./checkbox.tsx";
import { FieldCell, FieldGroup, FieldRow, Fill, FillPart } from "./field-group.tsx";
import { FormControl } from "./form-control.tsx";
import { NumberInput } from "./number-input.tsx";
import { Select } from "./select.tsx";
import { TextArea } from "./text-area.tsx";
import { TextInput } from "./text-input.tsx";

const meta = {
  title: "Forms/FormControl",
  component: FormControl,
  args: {
    label: "Name",
    helperText: "",
    error: "",
    invalid: false,
    disabled: false,
    labelPlacement: "auto",
    children: <TextInput />,
  },
} satisfies Meta<typeof FormControl>;
export default meta;
type Story = StoryObj<typeof meta>;

const COUNTRIES = [
  { value: "lb", label: "Lebanon", note: "Beirut" },
  { value: "se", label: "Sweden", note: "Stockholm" },
  { value: "nl", label: "Netherlands" },
];
const Country = () => {
  const [value, setValue] = useState("lb");
  return <Select options={COUNTRIES} value={value} onValueChange={setValue} />;
};
const Amount = ({ start = 12.5 }: { start?: number | null }) => {
  const [value, setValue] = useState<number | null>(start);
  return <NumberInput cents value={value} onValueChange={setValue} />;
};

/** The label is always the name of the control, also where only the placeholder shows it. */
export const Playground: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Name" });
    await expect(field).toHaveAttribute("placeholder", "Name");
    await userEvent.type(field, "Salma");
    await expect(field).toHaveValue("Salma");
  },
};
export const HelperText: Story = {
  args: { helperText: "As it is on the invoice." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveAccessibleDescription(
      "As it is on the invoice.",
    );
  },
};
export const WithError: Story = {
  args: { helperText: "As it is on the invoice.", error: "Fill this in" },
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("Fill this in");
  },
};
export const LabelAbove: Story = { args: { labelPlacement: "above" } };
export const LabelInline: Story = { args: { labelPlacement: "inline" } };

export const NumberField: Story = {
  render: () => (
    <FormControl label="Price">
      <Amount />
    </FormControl>
  ),
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Price" });
    await expect(field).toHaveValue("12.50");
    await userEvent.clear(field);
    await userEvent.type(field, "7,5x");
    await expect(field).toHaveValue("7.5");
    await userEvent.tab();
    await expect(field).toHaveValue("7.50");
  },
};
export const Choice: Story = {
  render: () => (
    <FormControl label="Country">
      <Country />
    </FormControl>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const field = canvas.getByRole("combobox", { name: /Country/ });
    field.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    const page = within(canvasElement.ownerDocument.body);
    // The list takes the keyboard a moment after it opened, and after it marks the chosen one.
    const chosen = await page.findByRole("option", { name: /Lebanon/ });
    await waitFor(() => expect(chosen).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    // Enter takes the one the list has moved on to, a moment after the arrow.
    const next = page.getByRole("option", { name: /Sweden/ });
    await waitFor(() => expect(next).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(field).toHaveTextContent("Sweden");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
  },
};
/** Fields that belong together touch, in one frame. */
export const Group: Story = {
  play: async ({ canvas }) => {
    // Each field reaches under the line of the frame, so that its ring covers that on both sides.
    const cell = canvas.getByRole("textbox", { name: "Company" }).closest("[data-cell]");
    const right = (element?: Element | null) => element?.getBoundingClientRect().right;
    await expect(right(cell)).toBe(right(cell?.parentElement));
  },
  render: () => (
    <FieldGroup className="max-w-lg">
      <FormControl label="Company">
        <TextInput />
      </FormControl>
      <FieldRow className="@md:grid-cols-2">
        <FormControl label="Country">
          <Country />
        </FormControl>
        <FormControl label="Limit" helperText="In dollars">
          <Amount />
        </FormControl>
      </FieldRow>
      <FormControl label="Notes for us">
        <TextArea defaultValue="Calls back on Monday." />
      </FormControl>
      <Checkbox label="Send a copy" helperText="To whoever made it" defaultChecked />
      <FieldCell>Something else in the frame</FieldCell>
    </FieldGroup>
  ),
};
/** In a panel a form runs to the edges, without a frame in the frame. */
export const Filling: Story = {
  render: () => (
    <section data-fill className="panel max-w-lg overflow-clip">
      <Fill className="[--corner:calc(var(--radius-xl)-1px)]">
        <FieldGroup>
          <FormControl label="Company">
            <TextInput />
          </FormControl>
        </FieldGroup>
        <FillPart>Text and buttons</FillPart>
      </Fill>
    </section>
  ),
};
