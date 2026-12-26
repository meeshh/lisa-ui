import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { FloatingScrollbars } from "./floating-scrollbars.tsx";

// There is nothing to set.
const meta = {
  title: "Layout/FloatingScrollbars",
  component: FloatingScrollbars,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof FloatingScrollbars>;
export default meta;
type Story = StoryObj<typeof meta>;

const names = Array.from({ length: 40 }, (_, at) => `Room ${at + 1}`);
/** Scroll in either, or bring the pointer to the edge. The lists themselves know nothing of it. */
export const Playground: Story = {
  render: () => (
    <div className="grid max-w-2xl gap-4 @xl:grid-cols-2">
      <FloatingScrollbars />
      <section
        aria-label="Rooms"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard has to scroll it
        tabIndex={0}
        className="panel h-64 overflow-auto"
      >
        <ul>
          {names.map((name) => (
            <li key={name} className="border-b border-line px-4 py-2">
              {name}
            </li>
          ))}
        </ul>
      </section>
      <section
        aria-label="All in a row"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard has to scroll it
        tabIndex={0}
        className="panel self-start overflow-auto p-4 whitespace-nowrap"
      >
        {names.join(", ")}
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = (axis: string) => document.querySelector(`[data-scroll-thumb=${axis}]`);
    const rooms = canvas.getByRole("region", { name: "Rooms" });
    rooms.scrollTop = 200;
    await waitFor(() => expect(bar("y")).toHaveAttribute("data-shown"));
    await expect(bar("x")).not.toHaveAttribute("data-shown");
    const box = rooms.getBoundingClientRect();
    const thumb = bar("y")?.getBoundingClientRect();
    await expect(Math.round(box.right - (thumb?.right ?? 0))).toBeLessThanOrEqual(4);
    canvas.getByRole("region", { name: "All in a row" }).scrollLeft = 90;
    await waitFor(() => expect(bar("x")).toHaveAttribute("data-shown"));
  },
};
