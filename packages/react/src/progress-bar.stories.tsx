import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProgressBar } from "./progress-bar.tsx";

const meta = {
  title: "Display/ProgressBar",
  component: ProgressBar,
  args: { label: "Sending", value: 3, max: 8, showValue: true, waitingText: "In progress" },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** The value in words of the app. */
export const InWords: Story = {
  args: { valueText: (value: number, max: number) => `${value} of ${max}` },
};
/** Nobody knows how long it takes. */
export const Waiting: Story = {
  args: { value: null },
};
export const Done: Story = { args: { value: 8 } };
/** Where something else says what it is about. */
export const WithoutWords: Story = {
  args: { label: "", "aria-label": "Sending", showValue: false },
};
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ProgressBar {...args} />
    </div>
  ),
};
