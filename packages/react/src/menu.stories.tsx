import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, EllipsisVertical, Trash2 } from "lucide-react";
import { fn } from "storybook/test";
import { IconButton } from "./icon-button.tsx";
import { Menu, MenuItem } from "./menu.tsx";

const duplicated = fn();

const meta = {
  title: "Overlays/Menu",
  component: Menu,
  args: {
    align: "start",
    trigger: (
      <IconButton label="Actions for the lab">
        <EllipsisVertical aria-hidden />
      </IconButton>
    ),
    children: (
      <>
        <MenuItem onClick={duplicated}>
          <Copy aria-hidden /> Duplicate
        </MenuItem>
        <MenuItem danger disabled>
          <Trash2 aria-hidden /> Was sent, so it is kept
        </MenuItem>
      </>
    ),
  },
} satisfies Meta<typeof Menu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
