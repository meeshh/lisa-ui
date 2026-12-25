import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import { Combobox, type ComboboxProps } from "./combobox.tsx";
import { FormControl } from "./form-control.tsx";

const LABS = ["Cedar Lab", "Harbour Clinic", "Hill School", "River Hospital"];
/** Stands for a search on a server: the app waits, fetches and says when it is up to date. */
const useSearch = (query: string) => {
  const [found, setFound] = useState({ query: "", items: LABS });
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setFound({
          query,
          items: LABS.filter((name) => name.toLowerCase().includes(query.toLowerCase())),
        }),
      150,
    );
    return () => clearTimeout(timer);
  }, [query]);
  return { items: found.items, loading: found.query !== query };
};
const newCustomer = (close: () => void) => (
  <button
    type="button"
    onClick={close}
    className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-primary hover:bg-raised"
  >
    <Plus aria-hidden className="size-4" /> New customer
  </button>
);
const Customer = (props: ComboboxProps<string>) => {
  const { items, loading } = useSearch(props.query);
  return (
    <FormControl label="Customer" className="max-w-sm">
      <Combobox {...props} items={items} loading={loading} />
    </FormControl>
  );
};

const meta = {
  title: "Forms/Combobox",
  component: Combobox<string>,
  args: {
    query: "",
    selected: "",
    stayOpen: false,
    disabled: false,
    loadingText: "Searching…",
    emptyText: "Nothing found",
    onQueryChange: fn(),
    onPick: fn(),
    // The story stands for the app, which searches.
    items: LABS,
    itemKey: (name) => name,
    children: (name) => name,
    footer: newCustomer,
  },
  argTypes: { items: { control: { disable: true } } },
  parameters: { live: { selected: "onPick" } },
  render: (args) => <Customer {...args} />,
} satisfies Meta<typeof Combobox<string>>;
export default meta;
type Story = StoryObj<typeof meta>;
const pageOf = (canvas: HTMLElement) => within(canvas.ownerDocument.body);

export const Playground: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = pageOf(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Customer" });
    await userEvent.click(field);
    await waitFor(() => expect(page.getAllByRole("option")).toHaveLength(4));
    // Enter before the results are in picks nothing.
    await userEvent.type(field, "river{Enter}");
    await expect(field).toHaveValue("river");
    await waitFor(() => expect(page.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await expect(field).toHaveValue("River Hospital");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
  },
};
