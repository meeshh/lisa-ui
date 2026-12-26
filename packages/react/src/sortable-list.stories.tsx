import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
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

/** With the keyboard alone: Alt and an arrow on the grip, which keeps the keyboard. */
export const Playground: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Stops {...args} />
    </div>
  ),
};
