import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextLink } from "./text-link.tsx";

const meta = {
  title: "Actions/TextLink",
  component: TextLink,
  args: { href: "#somewhere", children: "The whole story" },
} satisfies Meta<typeof TextLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** For what opens here instead of on another page. */
export const AsButton: Story = {
  render: () => <TextLink render={<button type="button" />}>Show more</TextLink>,
};
