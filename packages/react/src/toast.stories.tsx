import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Button } from "./button.tsx";
import { createToast } from "./toast.tsx";
import { Toaster, type ToasterProps } from "./toaster.tsx";

const toast = createToast();
const onUndo = fn();

const meta = {
  title: "Overlays/Toast",
  component: Toaster,
  args: { toast, limit: 3 },
  render: (args: ToasterProps) => (
    <>
      <div className="flex min-h-72 flex-wrap content-start gap-2">
        <Button onClick={() => toast("Nadim is here")}>Plain</Button>
        <Button onClick={() => toast.success("Offer sent")}>Success</Button>
        <Button
          onClick={() =>
            toast.error("Not saved", { description: "The connection dropped. Try again." })
          }
        >
          Error
        </Button>
        <Button onClick={() => toast.warning("Check the price")}>Warning</Button>
        <Button
          onClick={() =>
            toast.info("Customer archived", {
              duration: 0,
              action: { label: "Undo", onClick: onUndo },
            })
          }
        >
          With an action
        </Button>
      </div>
      <Toaster {...args} />
    </>
  ),
} satisfies Meta<typeof Toaster>;
export default meta;
type Story = StoryObj<typeof meta>;

const region = () => screen.getByRole("region", { name: "Messages" });
const press = (name: string) => screen.getByRole("button", { name }).click();
const settled = () =>
  waitFor(() =>
    expect(region().getAnimations({ subtree: true }).length + region().children.length).toBe(
      region().children.length,
    ),
  );
const clear = async () => {
  for (const close of within(region()).queryAllByRole("button", { name: "Close", hidden: true }))
    close.click();
  await waitFor(() => expect(region().childElementCount).toBe(0));
};

export const Playground: Story = {
  play: async () => {
    await clear();
    press("Success");
    await waitFor(() => expect(within(region()).getByText("Offer sent")).toBeVisible());
    await settled();
  },
};
/** Each has its icon, so what kind it is never hangs on the colour. */
export const Kinds: Story = {
  tags: ["themes"],
  play: async () => {
    await clear();
    press("Success");
    press("Error");
    press("Warning");
    await waitFor(() => expect(within(region()).getByText("Check the price")).toBeVisible());
    await expect(within(region()).getByText("The connection dropped. Try again.")).toBeVisible();
    await settled();
  },
};
/** One thing to do about it, which also closes it. This one stays until somebody closes it. */
export const WithAnAction: Story = {
  play: async ({ userEvent }) => {
    onUndo.mockClear();
    await clear();
    press("With an action");
    const undo = await within(region()).findByRole("button", { name: "Undo" });
    await userEvent.keyboard("{F6}");
    await expect(region()).toHaveFocus();
    await userEvent.click(undo);
    await expect(onUndo).toHaveBeenCalledOnce();
    await waitFor(() => expect(region().childElementCount).toBe(0));
  },
};
/** The same `id` takes the place of the one that is there. */
export const InPlace: Story = {
  play: async () => {
    await clear();
    toast("1 of 2 sent", { id: "sending" });
    toast.success("2 of 2 sent", { id: "sending" });
    await waitFor(() => expect(within(region()).getByText("2 of 2 sent")).toBeVisible());
    await expect(within(region()).queryByText("1 of 2 sent")).not.toBeInTheDocument();
    await settled();
  },
};
