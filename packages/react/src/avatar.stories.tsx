import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Avatar } from "./avatar.tsx";

const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#7aa7a0"/><circle cx="20" cy="16" r="7" fill="#f3e6d8"/><circle cx="20" cy="40" r="14" fill="#f3e6d8"/></svg>',
)}`;
const meta = {
  title: "Display/Avatar",
  component: Avatar,
  args: { name: "Salma Haddad", size: "default", labelled: true, src: "" },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Salma Haddad" })).toHaveTextContent("SH");
  },
};
export const Picture: Story = { args: { src: PICTURE, size: "large" } };
/** The letters stay when the picture can't be loaded. */
export const PictureMissing: Story = {
  args: { src: "data:image/png;base64,none" },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole("img")).toHaveTextContent("SH"));
  },
};
/** Beside the name it says nothing itself. */
export const BesideAName: Story = {
  render: () => (
    <div className="grid gap-3">
      {["Salma Haddad", "Émile", "Jan van der Berg", "سلمى حداد"].map((name) => (
        <span key={name} className="flex items-center gap-2.5">
          <Avatar name={name} /> {name}
        </span>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
    await expect(canvas.getByText("JB")).toBeVisible();
    await expect(canvas.getByText("É")).toBeVisible();
  },
};
export const Sizes: Story = {
  tags: ["themes"],
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar labelled name="Salma Haddad" size="small" />
      <Avatar labelled name="Salma Haddad" />
      <Avatar labelled name="Salma Haddad" size="large" />
    </div>
  ),
};
