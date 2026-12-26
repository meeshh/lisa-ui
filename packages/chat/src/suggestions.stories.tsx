import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ChatSuggestions } from "./suggestions.tsx";

const meta = {
  title: "Chat/Suggestions",
  component: ChatSuggestions,
  args: {
    title: "Try one of these",
    items: ["What is planned for Friday?", "Which plants need water today?", "Move my reminder"],
    disabled: false,
    onPick: fn(),
  },
  render: (args) => (
    <div className="max-w-md">
      <ChatSuggestions {...args} />
    </div>
  ),
} satisfies Meta<typeof ChatSuggestions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move my reminder" }));
    await expect(args.onPick).toHaveBeenCalledWith("Move my reminder");
  },
};
