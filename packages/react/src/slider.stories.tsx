import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn } from "storybook/test";
import { FormControl } from "./form-control.tsx";
import { Slider } from "./slider.tsx";

const meta = {
  title: "Forms/Slider",
  component: Slider,
  args: {
    "aria-label": "Length",
    value: 20,
    min: 0,
    max: 60,
    step: 5,
    largeStep: 15,
    showValue: true,
    valueText: (value: number) => `${value} min`,
    disabled: false,
    onValueChange: fn(),
    onValueCommitted: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Arrows, Page Up and Down, Home and End. */
export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const slider = canvas.getByRole("slider", { name: "Length" });
    await expect(slider).toHaveAttribute("aria-valuetext", "20 min");
    await userEvent.tab();
    await expect(slider).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(25);
    await expect(args.onValueCommitted).toHaveBeenLastCalledWith(25);
    await expect(canvas.getByText("25 min")).toBeVisible();
    await userEvent.keyboard("{PageUp}");
    await expect(slider).toHaveValue("40");
    await userEvent.keyboard("{End}");
    await expect(slider).toHaveValue("60");
    await userEvent.keyboard("{Home}");
    await expect(slider).toHaveValue("0");
  },
};
/** The label of the `FormControl` is its name. */
export const InAFormControl: Story = {
  args: { "aria-label": undefined },
  render: (args) => (
    <FormControl label="Length" helperText="Without the break">
      <Slider {...args} />
    </FormControl>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("slider", { name: "Length" })).toHaveValue("20");
  },
};
export const WithoutValue: Story = { args: { showValue: false } };
export const Disabled: Story = { args: { disabled: true } };
/** From right to left it starts on the right, for the arrows and the pointer. */
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Slider {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const slider = canvas.getByRole("slider");
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(slider).toHaveValue("25");
    const track = canvasElement.querySelector("[data-base-ui-slider-control]") as HTMLElement;
    const { left, top, height } = track.getBoundingClientRect();
    const at = { clientX: left + 1, clientY: top + height / 2, button: 0, pointerId: 1 };
    await fireEvent.pointerDown(track, { ...at, buttons: 1 });
    await fireEvent.pointerUp(track, at);
    await expect(slider).toHaveValue("60");
  },
};
