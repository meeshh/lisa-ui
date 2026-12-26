import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import { Button } from "./button.tsx";
import { keyFor, ShortcutHint, ShortcutSheet, Shortcuts, useShortcuts } from "./shortcuts.tsx";
import { TextInput } from "./text-input.tsx";
import { createToast } from "./toast.tsx";
import { Toaster } from "./toaster.tsx";

const went = fn();
const added = fn();
const saved = fn();
const Page = () => {
  const [sheet, setSheet] = useState(false);
  useShortcuts([
    { keys: "?", name: "Show all keys", group: "Everywhere", run: () => setSheet(true) },
    { keys: "mod+enter", name: "Save", group: "Everywhere", typing: true, run: saved },
    { keys: "g o", name: "Offers", group: "Go to", run: () => went("offers") },
    { keys: "g c", name: "Customers", group: "Go to", run: () => went("customers") },
  ]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button {...keyFor("n")} onClick={added}>
        New offer
      </Button>
      <TextInput aria-label="Notes" placeholder="Letters are letters here" className="w-56" />
      <p>Press ?, n, or g and then o.</p>
      <ShortcutSheet open={sheet} onOpenChange={setSheet} order={["This page", "Go to"]} />
      <ShortcutHint />
    </div>
  );
};

// They do nothing by themselves: a page with a few of them.
const meta = {
  title: "Keyboard/Shortcuts",
  parameters: { controls: { disable: true } },
  render: () => (
    <Shortcuts>
      <Page />
    </Shortcuts>
  ),
  beforeEach: () => {
    for (const mock of [went, added, saved]) mock.mockClear();
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const pageOf = (canvas: HTMLElement) => within(canvas.ownerDocument.body);

export const Playground: Story = {};
export const Pressed: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.keyboard("n");
    await expect(added).toHaveBeenCalledOnce();
    // One after the other, and what can follow shows meanwhile.
    await userEvent.keyboard("g");
    await expect(await canvas.findByText("Customers")).toBeVisible();
    await userEvent.keyboard("o");
    await expect(went).toHaveBeenCalledWith("offers");
    await expect(canvas.queryByText("Customers")).toBeNull();
  },
};
/** In a field only those with `typing` work. */
export const Typing: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Notes" });
    await userEvent.type(field, "ngo?");
    await expect(field).toHaveValue("ngo?");
    await expect(added).not.toHaveBeenCalled();
    await expect(went).not.toHaveBeenCalled();
    // Which of the two it is goes by the device.
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}{Control>}{Enter}{/Control}");
    await expect(saved).toHaveBeenCalledOnce();
  },
};
/** Lists what works here now, a button by its own words. While it is open the others wait. */
export const Sheet: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const page = pageOf(canvasElement);
    await userEvent.keyboard("?");
    const sheet = await page.findByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(within(sheet).getByText("New offer")).toBeVisible();
    await expect(within(sheet).getByRole("heading", { name: "Go to" })).toBeVisible();
    await waitFor(() => expect(sheet).toHaveFocus());
    await userEvent.keyboard("n");
    await expect(added).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(sheet).not.toBeInTheDocument());
  },
};
const toast = createToast();
/** A short message is no question: the keys of the page go on working beside it. */
export const BesideAToast: Story = {
  render: () => (
    <Shortcuts>
      <Page />
      <Toaster toast={toast} />
    </Shortcuts>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const id = toast.success("Offer sent", { duration: 0 });
    await expect(await pageOf(canvasElement).findByText("Offer sent")).toBeInTheDocument();
    await userEvent.keyboard("n");
    await expect(added).toHaveBeenCalledOnce();
    toast.close(id);
    await waitFor(() => expect(pageOf(canvasElement).queryByText("Offer sent")).toBeNull());
  },
};
/** Two apps on one page: a key goes to the one it was pressed in. */
export const TwoOfThem: Story = {
  render: () => (
    <div className="grid gap-4">
      {["First", "Second"].map((name) => (
        <Shortcuts key={name}>
          <Button {...keyFor("n")} onClick={() => added(name)}>
            {name}
          </Button>
          <Button variant="ghost">In the {name.toLowerCase()}</Button>
        </Shortcuts>
      ))}
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole("button", { name: "In the second" }).focus();
    await userEvent.keyboard("n");
    await expect(added).toHaveBeenCalledOnce();
    await expect(added).toHaveBeenCalledWith("Second");
  },
};
