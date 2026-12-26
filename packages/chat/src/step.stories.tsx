import { TextLink } from "@lisa-ui/react/text-link";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ChatStep } from "./step.tsx";

const meta = {
  title: "Chat/Step",
  component: ChatStep,
  args: { state: "running", failedText: ", without result", children: "Looking in the calendar" },
} satisfies Meta<typeof ChatStep>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const EachState: Story = {
  render: () => (
    <div className="grid gap-3">
      <ChatStep>
        Opened <TextLink href="#friday">Friday</TextLink>
      </ChatStep>
      <ChatStep state="failed">Asked for the weather</ChatStep>
      <ChatStep state="running">Thinking</ChatStep>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/without result/)).toBeVisible();
  },
};
