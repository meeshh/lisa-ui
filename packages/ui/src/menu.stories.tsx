import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, EllipsisVertical, Trash2 } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";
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

const pageOf = (canvas: HTMLElement) => within(canvas.ownerDocument.body);

export const Playground: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    duplicated.mockClear();
    const button = canvas.getByRole("button", { name: "Actions for the lab" });
    button.focus();
    await userEvent.keyboard("{Enter}");
    const page = pageOf(canvasElement);
    await waitFor(() => expect(page.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus());
    await expect(page.getByRole("menuitem", { name: /kept/ })).toHaveAttribute("aria-disabled");
    await userEvent.keyboard("{Enter}");
    await expect(duplicated).toHaveBeenCalledOnce();
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};
