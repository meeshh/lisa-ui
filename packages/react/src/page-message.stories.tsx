import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileQuestion } from "lucide-react";
import { expect } from "storybook/test";
import { Button } from "./button.tsx";
import { PageMessage } from "./page-message.tsx";

const meta = {
  title: "Display/PageMessage",
  component: PageMessage,
  args: {
    title: "There is no page here",
    level: 1,
    children: "The address may be mistyped, or the page has moved.",
    icon: <FileQuestion />,
    actions: (
      <>
        <Button variant="primary">Go to Today</Button>
        <Button>Go back</Button>
      </>
    ),
  },
} satisfies Meta<typeof PageMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "There is no page here" }),
    ).toBeVisible();
  },
};
export const OnlyWords: Story = {
  args: { icon: null, actions: null, title: "You are signed out", children: "See you next time." },
};
export const Narrow: Story = {
  render: (args) => (
    <div className="@container w-72">
      <PageMessage {...args} />
    </div>
  ),
};
