import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "./button.tsx";
import { FieldGroup } from "./field-group.tsx";
import { FormControl } from "./form-control.tsx";
import { RecordBar, RecordFact } from "./record-bar.tsx";
import { TextInput } from "./text-input.tsx";

const Fields = () => (
  <FieldGroup className="@2xl:grid-cols-[minmax(0,1fr)_16rem_12rem]">
    <FormControl label="Customer">
      <TextInput defaultValue="Cedar Lab" />
    </FormControl>
    <FormControl label="Reference">
      <TextInput defaultValue="Second floor" />
    </FormControl>
    <FormControl label="City">
      <TextInput defaultValue="Beirut" />
    </FormControl>
  </FieldGroup>
);
const Facts = () => (
  <>
    <RecordFact name="Customer">Cedar Lab</RecordFact>
    <RecordFact name="Reference">Second floor</RecordFact>
    <RecordFact name="City">Beirut</RecordFact>
  </>
);
const meta = {
  title: "Layout/RecordBar",
  component: RecordBar,
  parameters: { layout: "fullscreen" },
  args: {
    "aria-label": "About the offer",
    note: "Valid until 30 June.",
    after: "OFF-2026-0001",
    action: <Button variant="primary">Accept</Button>,
    children: <Facts />,
  },
  render: (args) => <RecordBar {...args} />,
} satisfies Meta<typeof RecordBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** What goes for the whole page. The number and the next step are only in it on a narrow page. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "About the offer" })).toBeVisible();
    await expect(canvas.getByText("Customer").tagName).toBe("DT");
  },
};
export const Editing: Story = { args: { fields: <Fields />, children: undefined, note: "" } };
export const Narrow: Story = {
  render: (args) => (
    <div className="@container max-w-sm">
      <RecordBar {...args} />
    </div>
  ),
};
export const NarrowEditing: Story = {
  ...Narrow,
  args: { fields: <Fields />, children: undefined, note: "" },
};
