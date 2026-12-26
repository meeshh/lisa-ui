import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, waitFor, within } from "storybook/test";
import { Panel } from "./panel.tsx";
import { SortableList, type SortableListProps } from "./sortable-list.tsx";

interface Stop {
  id: string;
  name: string;
}
const STOPS: Stop[] = [
  { id: "bakery", name: "Bakery" },
  { id: "market", name: "Market" },
  { id: "post", name: "Post office" },
  { id: "library", name: "Library" },
];
// Stands for the app, which keeps the order.
const Stops = ({ items: first, onItemsChange, ...props }: SortableListProps<Stop>) => {
  const [items, setItems] = useState(first);
  return (
    <Panel title="Stops" flush className="max-w-sm">
      <SortableList
        {...props}
        items={items}
        onItemsChange={(next) => {
          setItems(next);
          onItemsChange(next);
        }}
      />
    </Panel>
  );
};

const meta = {
  title: "Display/SortableList",
  component: SortableList<Stop>,
  args: {
    "aria-label": "Stops",
    items: STOPS,
    itemKey: ({ id }) => id,
    itemName: ({ name }) => name,
    onItemsChange: fn(),
    children: ({ name }) => name,
    disabled: false,
  },
  argTypes: { items: { control: false } },
  render: (args) => <Stops {...args} />,
} satisfies Meta<typeof SortableList<Stop>>;
export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;
const order = (canvas: Canvas) =>
  within(canvas.getByRole("list", { name: "Stops" }))
    .getAllByRole("listitem")
    .map((row) => row.textContent);
const grip = (canvas: Canvas, name: string) => canvas.getByRole("button", { name: `Move ${name}` });

/** With the keyboard alone: Alt and an arrow on the grip, which keeps the keyboard. */
export const Playground: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(grip(canvas, "Bakery")).toHaveFocus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(order(canvas)).toEqual(["Market", "Bakery", "Post office", "Library"]);
    await expect(grip(canvas, "Bakery")).toHaveFocus();
    await expect(canvas.getByRole("status")).toHaveTextContent("Bakery: now 2 of 4");
    await userEvent.keyboard("{Alt>}{ArrowUp}{ArrowUp}{/Alt}");
    await expect(order(canvas)).toEqual(["Bakery", "Market", "Post office", "Library"]);
    await expect(canvas.getByRole("status")).toHaveTextContent("Bakery can't go further");
  },
};
/** For who can't drag: pressing the grip opens a menu with the same. */
export const FromTheMenu: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(grip(canvas, "Market"));
    await userEvent.click(await page.findByRole("menuitem", { name: "To the bottom" }));
    await expect(order(canvas)).toEqual(["Bakery", "Post office", "Library", "Market"]);
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(grip(canvas, "Market")).toHaveFocus());
  },
};
/** The line shows where it would go. Escape leaves it where it was. */
export const Dragging: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const drag = async (name: string, over: string) => {
      const held = grip(canvas, name);
      // There is no real pointer to hold on to in a test.
      held.setPointerCapture = () => undefined;
      const middle = (one: Element) => {
        const { left, top, height } = one.getBoundingClientRect();
        return { clientX: left + 5, clientY: top + height / 2 };
      };
      const from = middle(held);
      const { clientX, clientY } = middle(canvas.getByText(over));
      const at = { clientX, clientY: clientY + (clientY > from.clientY ? 6 : -6), pointerId: 1 };
      await fireEvent.pointerDown(held, { ...from, button: 0, pointerId: 1 });
      await fireEvent.pointerMove(held, at);
      await waitFor(() => expect(canvasElement.querySelector("[data-sort-drop]")).not.toBeNull());
      return () => fireEvent.pointerUp(held, at);
    };
    await (await drag("Bakery", "Post office"))();
    await expect(order(canvas)).toEqual(["Market", "Post office", "Bakery", "Library"]);
    await (await drag("Library", "Market"))();
    await expect(order(canvas)).toEqual(["Library", "Market", "Post office", "Bakery"]);
    await drag("Library", "Bakery");
    await userEvent.keyboard("{Escape}");
    await expect(canvasElement.querySelector("[data-sort-drop]")).toBeNull();
    await expect(order(canvas)).toEqual(["Library", "Market", "Post office", "Bakery"]);
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Stops {...args} />
    </div>
  ),
};
