import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Panel } from "./panel.tsx";
import { Skeleton } from "./skeleton.tsx";
import { Spinner } from "./spinner.tsx";

const meta = {
  title: "Display/Skeleton",
  component: Skeleton,
  args: { lines: 3, className: "max-w-sm" },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Any size, given as classes. A `Spinner` says that something is on its way. */
export const Shapes: Story = {
  render: () => (
    <Panel title="Customer" actions={<Spinner label="Loading" />} className="max-w-sm" aria-busy>
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <Skeleton lines={2} className="flex-1" />
      </div>
      <Skeleton className="mt-4 h-24 rounded-lg" />
    </Panel>
  ),
};
/** As high as the text that comes in its place, so nothing jumps. */
export const SameHeight: Story = {
  render: () => (
    <div className="grid max-w-md grid-cols-2 items-start gap-4">
      <Skeleton lines={2} />
      <p>
        First line
        <br />
        Second line
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    const text = canvas.getByText(/First line/);
    const place = text.previousElementSibling as HTMLElement;
    await expect(place.offsetHeight).toBe(text.offsetHeight);
  },
};
