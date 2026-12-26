import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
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

export const Playground: Story = {};
const toast = createToast();
/** A short message is no question: the keys of the page go on working beside it. */
export const BesideAToast: Story = {
  render: () => (
    <Shortcuts>
      <Page />
      <Toaster toast={toast} />
    </Shortcuts>
  ),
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
};
