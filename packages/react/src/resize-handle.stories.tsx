import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ResizeHandle, type ResizeHandleProps } from "./resize-handle.tsx";

const meta = {
  title: "Layout/ResizeHandle",
  component: ResizeHandle,
  args: {
    "aria-label": "Width of the list",
    value: 280,
    min: 200,
    max: 420,
    step: 10,
    side: "end",
    resetValue: 280,
    onValueChange: fn(),
  },
  render: (args) => <Parts {...args} />,
} satisfies Meta<typeof ResizeHandle>;
export default meta;
type Story = StoryObj<typeof meta>;

const Parts = (props: ResizeHandleProps) => {
  const part = (
    <section
      aria-label="List"
      style={{ width: props.value }}
      className="panel relative shrink-0 p-4"
    >
      {props.value} pixels wide
      <ResizeHandle {...props} />
    </section>
  );
  const rest = <p className="min-w-0 flex-1 p-4 text-soft">What is beside it takes the rest.</p>;
  return (
    <div className="flex h-48 gap-2">{props.side === "start" ? [rest, part] : [part, rest]}</div>
  );
};

export const Playground: Story = {};
/** On the first edge of the part at the end, where dragging towards the start makes it wider. */
export const AtTheStart: Story = {
  args: { side: "start" },
};
/** Only a few widths, and it goes to the nearest. */
export const Stops: Story = {
  args: { stops: [200, 300, 420], value: 300 },
};
/** From right to left the arrows still go where they point. */
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Parts {...args} />
    </div>
  ),
};
