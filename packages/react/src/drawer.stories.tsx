import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import { Button } from "./button.tsx";
import { ConfirmDialog } from "./confirm-dialog.tsx";
import {
  Drawer,
  DrawerActions,
  DrawerArea,
  DrawerBody,
  DrawerForm,
  type DrawerProps,
} from "./drawer.tsx";
import { FieldGroup } from "./field-group.tsx";
import { FormControl } from "./form-control.tsx";
import { Menu, MenuItem } from "./menu.tsx";
import { TextArea } from "./text-area.tsx";
import { TextInput } from "./text-input.tsx";

/** A page with something beside it that has to stay in use. */
const Page = ({ children }: { children: ReactNode }) => (
  <div className="flex h-[32rem] gap-3 bg-frame p-3">
    <DrawerArea className="rounded-xl">
      <main className="flex-1 rounded-xl bg-canvas p-5">{children}</main>
    </DrawerArea>
    <aside aria-label="Beside it" className="frame w-56 p-3 text-ink">
      <p className="mb-2">This stays in use.</p>
      <TextInput aria-label="Message" placeholder="Message" />
    </aside>
  </div>
);
const Customer = (props: Omit<DrawerProps, "title" | "children"> & Partial<DrawerProps>) => {
  const [asking, setAsking] = useState(false);
  return (
    <Drawer title="Add customer" description="They can be changed later." {...props}>
      <DrawerForm onSubmit={(event) => event.preventDefault()}>
        <DrawerBody>
          <FieldGroup>
            <FormControl label="Company">
              <TextInput />
            </FormControl>
            <FormControl label="Notes for us">
              <TextArea />
            </FormControl>
          </FieldGroup>
        </DrawerBody>
        <DrawerActions>
          <Button variant="ghost" onClick={() => setAsking(true)}>
            Clear
          </Button>
          <Button variant="primary" type="submit">
            Save
          </Button>
        </DrawerActions>
      </DrawerForm>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title="Clear the form?"
        action="Clear"
        danger
        onConfirm={() => undefined}
      >
        What you typed is lost.
      </ConfirmDialog>
    </Drawer>
  );
};
const Example = () => {
  const [open, setOpen] = useState(false);
  return (
    <Page>
      <Button onClick={() => setOpen(true)}>New customer</Button>
      <Customer open={open} onOpenChange={setOpen} />
    </Page>
  );
};

const meta = {
  title: "Overlays/Drawer",
  component: Drawer,
  args: {
    open: false,
    title: "Add customer",
    description: "They can be changed later.",
    side: "end",
    wide: false,
    closeLabel: "Close",
    children: undefined,
    onOpenChange: fn(),
  },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Drawer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: ({ children: _, ...args }) => (
    <Page>
      <Button onClick={() => args.onOpenChange(true)}>New customer</Button>
      <Customer {...args} />
    </Page>
  ),
};

/** Starts in the first field; the first Escape leaves the field, the second closes the drawer. */
export const Keyboard: Story = {
  render: () => <Example />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const opener = canvas.getByRole("button", { name: "New customer" });
    await userEvent.click(opener);
    const drawer = await canvas.findByRole("dialog", { name: "Add customer" });
    const field = within(drawer).getByRole("textbox", { name: "Company" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await expect(drawer).toBeInTheDocument();
    await expect(drawer).toHaveFocus();
    // With the tooltip of Close open, one Escape is still enough.
    await userEvent.tab();
    await waitFor(() =>
      expect(within(canvasElement.ownerDocument.body).getByText("Close")).toBeVisible(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await expect(opener).toHaveFocus();
  },
};
/** The page under it is out of use, and what is beside it isn't. Escape there isn't the drawer's. */
export const Beside: Story = {
  render: () => <Example />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "New customer" }));
    const drawer = await canvas.findByRole("dialog");
    const under = canvas.getByRole("button", { name: "New customer" });
    await expect(under.closest("[inert]")).not.toBeNull();
    // It takes the keyboard a moment after it opened, which would end the typing beside it.
    const field = within(drawer).getByRole("textbox", { name: "Company" });
    await waitFor(() => expect(field).toHaveFocus());
    const message = canvas.getByRole("textbox", { name: "Message" });
    await userEvent.click(message);
    await userEvent.type(message, "Hello{Escape}");
    await expect(message).toHaveValue("Hello");
    await expect(message).toHaveFocus();
    await expect(drawer).toBeInTheDocument();
  },
};
/** A question over it takes Escape first. */
export const Asking: Story = {
  render: () => <Example />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "New customer" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Clear" }));
    await page.findByRole("alertdialog", { name: "Clear the form?" });
    await waitFor(() => expect(page.getByRole("button", { name: "Cancel" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("alertdialog")).toBeNull());
    await expect(canvas.getByRole("dialog", { name: "Add customer" })).toBeInTheDocument();
  },
};
const Two = () => {
  const [first, setFirst] = useState(false);
  const [second, setSecond] = useState(false);
  return (
    <Page>
      <Menu trigger={<Button>Actions</Button>}>
        <MenuItem onClick={() => setFirst(true)}>Add customer</MenuItem>
      </Menu>
      <Customer open={first} onOpenChange={setFirst} />
      {/* An app may also just stop showing it. */}
      {second ? (
        <Drawer open side="start" title="Notifications" onOpenChange={setSecond}>
          <DrawerBody>Nothing new</DrawerBody>
        </Drawer>
      ) : null}
      <Button onClick={() => setSecond(true)}>Notifications</Button>
    </Page>
  );
};
/** Opened from a menu, the keyboard goes back to the button of that menu. */
export const FromMenu: Story = {
  render: () => <Two />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole("button", { name: "Actions" });
    await userEvent.click(button);
    await userEvent.click(await page.findByRole("menuitem", { name: "Add customer" }));
    const field = await canvas.findByRole("textbox", { name: "Company" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.keyboard("{Escape}{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};
/** It slides out after React took it away, and is out of use meanwhile. */
export const Leaving: Story = {
  render: () => <Two />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Notifications" }));
    await canvas.findByRole("dialog", { name: "Notifications" });
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      await expect(canvas.getByText("Nothing new").closest("[inert]")).not.toBeNull();
    await waitFor(() => expect(canvasElement.textContent).not.toContain("Nothing new"));
    await expect(canvas.getByRole("button", { name: "Notifications" })).toHaveFocus();
  },
};
/** Without a `DrawerArea` it lies over the whole window, and nothing beside it is in use. */
export const WholeWindow: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="h-[32rem] p-5">
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Drawer open={open} onOpenChange={setOpen} title="Details" wide>
          <DrawerBody>Wide, over everything.</DrawerBody>
        </Drawer>
      </div>
    );
  },
};
