import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn } from "storybook/test";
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

export const Playground: Story = {
  play: async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole("separator", { name: "Width of the list" });
    await userEvent.tab();
    await expect(handle).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(handle).toHaveAttribute("aria-valuenow", "290");
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    await expect(handle).toHaveAttribute("aria-valuenow", "240");
    await userEvent.keyboard("{End}");
    await expect(handle).toHaveAttribute("aria-valuenow", "420");
    // Nothing changes at its end.
    await userEvent.keyboard("{ArrowRight}");
    await expect(handle).toHaveAttribute("aria-valuenow", "420");
    await userEvent.dblClick(handle);
    await expect(handle).toHaveAttribute("aria-valuenow", "280");
  },
};
/** On the first edge of the part at the end, where dragging towards the start makes it wider. */
export const AtTheStart: Story = {
  args: { side: "start" },
  play: async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole("separator");
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(handle).toHaveAttribute("aria-valuenow", "290");
  },
};
/** Only a few widths, and it goes to the nearest. */
export const Stops: Story = {
  args: { stops: [200, 300, 420], value: 300 },
  play: async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole("separator");
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(handle).toHaveAttribute("aria-valuenow", "420");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(handle).toHaveAttribute("aria-valuenow", "200");
  },
};
/** From right to left the arrows still go where they point. */
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Parts {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole("separator");
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(handle).toHaveAttribute("aria-valuenow", "290");
    const { left, top } = handle.getBoundingClientRect();
    const at = { clientY: top + 5, pointerId: 1, button: 0 };
    handle.setPointerCapture = () => undefined;
    await fireEvent.pointerDown(handle, { ...at, clientX: left });
    await fireEvent.pointerMove(handle, { ...at, clientX: left - 40 });
    await fireEvent.pointerUp(handle, at);
    await expect(handle).toHaveAttribute("aria-valuenow", "330");
  },
};
