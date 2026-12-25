import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button.tsx";
import { FieldGroup } from "./field-group.tsx";
import { FormControl } from "./form-control.tsx";
import { Panel } from "./panel.tsx";
import { TextInput } from "./text-input.tsx";

const meta = {
  title: "Layout/Panel",
  component: Panel,
  args: {
    title: "Customer",
    level: 2,
    flush: false,
    fill: false,
    actions: <Button size="small">Edit</Button>,
    children: "Cedar Lab, Beirut",
  },
} satisfies Meta<typeof Panel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** For tables and lists, which run to the edges. */
export const Flush: Story = {
  args: { flush: true, children: <p className="p-5">To the edges</p> },
};
/** For a form, which runs to the edges without a frame in the frame. */
export const Filled: Story = {
  args: {
    fill: true,
    children: (
      <FieldGroup>
        <FormControl label="Reference">
          <TextInput />
        </FormControl>
      </FieldGroup>
    ),
  },
};
