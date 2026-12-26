import { closeness } from "@lisa-ui/utils/search";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, Plus, Users } from "lucide-react";
import { useRef, useState } from "react";
import { fn } from "storybook/test";
import { Button } from "./button.tsx";
import { CommandPalette, type CommandPaletteProps, PaletteFilters } from "./command-palette.tsx";
import { Kbd } from "./kbd.tsx";
import { Menu, MenuItem } from "./menu.tsx";

const COMMANDS = [
  { name: "New offer", group: "Do", icon: Plus },
  { name: "New customer", group: "Do", icon: Plus },
  { name: "Offers", group: "Go to", icon: FileText },
  { name: "Customers", group: "Go to", icon: Users },
];
type Command = (typeof COMMANDS)[number];
const KINDS = [
  { value: "all", label: "Everything" },
  { value: "Do", label: "Do" },
  { value: "Go to", label: "Go to" },
];

/** Stands for the app, which searches. */
const Palette = (props: CommandPaletteProps<Command>) => {
  const [kind, setKind] = useState("all");
  const items = COMMANDS.filter(
    (one) => (kind === "all" || one.group === kind) && closeness(props.query, one) !== null,
  );
  const step = (back: boolean) => {
    const at = KINDS.findIndex(({ value }) => value === kind);
    setKind(KINDS.at((at + (back ? -1 : 1)) % KINDS.length)?.value ?? "all");
  };
  return (
    <CommandPalette
      {...props}
      items={items}
      onTab={step}
      filters={<PaletteFilters label="Kind" options={KINDS} value={kind} onValueChange={setKind} />}
    />
  );
};

const meta = {
  title: "Keyboard/CommandPalette",
  component: CommandPalette<Command>,
  args: {
    open: false,
    title: "Find anything",
    placeholder: "Find or do something",
    query: "",
    loading: false,
    loadingText: "Searching…",
    emptyText: "Nothing found",
    onOpenChange: fn(),
    onQueryChange: fn(),
    onPick: fn(),
    items: COMMANDS,
    itemKey: ({ name }) => name,
    itemGroup: ({ group }) => group,
    children: ({ name, icon: Icon }) => (
      <>
        <Icon aria-hidden className="size-4 text-soft" /> {name}
      </>
    ),
    footer: (
      <span className="flex items-center gap-1.5">
        <Kbd keys="enter" /> Open
      </span>
    ),
  },
  argTypes: { items: { control: { disable: true } } },
  render: (args) => (
    <>
      <Button onClick={() => args.onOpenChange(true)}>Find</Button>
      <Palette {...args} />
    </>
  ),
} satisfies Meta<typeof CommandPalette<Command>>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
const InMenu = (props: CommandPaletteProps<Command>) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const next = useRef(false);
  return (
    <>
      <Menu
        trigger={<Button>More</Button>}
        onOpenChange={(isOpen) => {
          if (isOpen || !next.current) return;
          next.current = false;
          requestAnimationFrame(() => setOpen(true));
        }}
      >
        <MenuItem
          onClick={() => {
            next.current = true;
          }}
        >
          Find something
        </MenuItem>
      </Menu>
      <Palette {...{ ...props, open, query }} onOpenChange={setOpen} onQueryChange={setQuery} />
    </>
  );
};
/** A menu that closes gives the focus back to its button, but not while the palette is open. */
export const FromAMenu: Story = {
  render: InMenu,
};
export const NothingFound: Story = { args: { open: true, query: "xyz" } };
