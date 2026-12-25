import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Badge } from "./badge.tsx";
import { Popover } from "./popover.tsx";
import { Steps } from "./steps.tsx";

const meta = {
  title: "Overlays/Popover",
  component: Popover,
  args: {
    label: "Progress",
    openOnHover: true,
    align: "start",
    side: "bottom",
    trigger: (
      <button type="button" className="rounded-full">
        <Badge tone="info">Sent</Badge>
        <span className="sr-only">, show the progress</span>
      </button>
    ),
    children: (
      <Steps
        label="Progress"
        summary="1 of 3 done"
        steps={[
          { name: "Offer", state: "done" },
          { name: "Order", state: "now" },
          { name: "Invoice", state: "later" },
        ]}
      />
    ),
  },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

const pageOf = (canvas: HTMLElement) => within(canvas.ownerDocument.body);

/** Opens by pointing at it as well, and with a click, a tap and Enter. */
export const Playground: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole("button", { name: /Sent/ });
    button.focus();
    await userEvent.keyboard("{Enter}");
    const popup = await pageOf(canvasElement).findByRole("dialog", { name: "Progress" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup).not.toBeInTheDocument());
    await waitFor(() => expect(button).toHaveFocus());
  },
};
