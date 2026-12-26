import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { fn } from "storybook/test";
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
};
/** The page under it is out of use, and what is beside it isn't. Escape there isn't the drawer's. */
export const Beside: Story = {
  render: () => <Example />,
};
/** A question over it takes Escape first. */
export const Asking: Story = {
  render: () => <Example />,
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
};
/** It slides out after React took it away, and is out of use meanwhile. */
export const Leaving: Story = {
  render: () => <Two />,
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
