import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea } from "./scroll-area.tsx";

const NAMES = [
  "Beaker",
  "Burner",
  "Centrifuge",
  "Flask",
  "Funnel",
  "Microscope",
  "Pipette",
  "Scale",
];
const Rows = () => (
  <ul>
    {[...NAMES, ...NAMES, ...NAMES].map((name, at) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: a list that never changes
      <li key={at} className="border-b border-line px-4 py-2">
        {name}
      </li>
    ))}
  </ul>
);
const meta = {
  title: "Layout/ScrollArea",
  component: ScrollArea,
  args: {
    "aria-label": "Equipment",
    orientation: "vertical",
    className: "panel h-64 max-w-sm",
    children: <Rows />,
  },
  render: (args) => <ScrollArea {...args} />,
} satisfies Meta<typeof ScrollArea>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The bar shows while it scrolls, or with the pointer at the edge. */
export const Playground: Story = {};
/** Nothing to scroll: no bar, and the keyboard doesn't stop at it. */
export const Fits: Story = {
  args: { children: <p className="p-4">Nothing more than this.</p> },
};
export const Sideways: Story = {
  args: {
    orientation: "horizontal",
    className: "panel max-w-sm",
    children: <p className="p-4 whitespace-nowrap">{NAMES.join(", ")}, and many more of them.</p>,
  },
};
export const BothWays: Story = {
  args: {
    orientation: "both",
    children: (
      <div className="w-[60rem]">
        <Rows />
      </div>
    ),
  },
};
/** It is as high as what is in it, up to a point. */
export const UpToAHeight: Story = { args: { className: "panel max-h-40 max-w-sm" } };
