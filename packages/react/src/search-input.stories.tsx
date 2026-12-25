import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SearchInput } from "./search-input.tsx";

const meta = {
  title: "Forms/SearchInput",
  component: SearchInput,
  args: { "aria-label": "Search customers", value: "", delay: 250, onSearch: fn() },
  parameters: { live: { value: "onSearch" } },
  render: (args) => (
    <div className="grid gap-2">
      <SearchInput {...args} />
      <p>Searched for: {args.value || "nothing"}</p>
    </div>
  ),
} satisfies Meta<typeof SearchInput>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Searches once somebody stops typing. */
export const Playground: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search customers" }), "cedar");
    await canvas.findByText("Searched for: cedar");
  },
};
