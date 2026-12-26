import { IconButton } from "@lisa-ui/react/icon-button";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot, Play } from "lucide-react";
import { expect } from "storybook/test";
import { ChatMessage, ChatSpeaker, ChatText } from "./message.tsx";

const meta = {
  title: "Chat/Message",
  component: ChatMessage,
  args: {
    from: "me",
    author: "You",
    writing: false,
    children: "What is planned for Friday?\nAnd who comes?",
  },
  render: (args) => (
    <div className="max-w-md">
      <ChatMessage {...args} />
    </div>
  ),
} satisfies Meta<typeof ChatMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("You:")).toBeInTheDocument();
  },
};
export const BothSides: Story = {
  render: () => (
    <div className="grid max-w-md gap-3">
      <ChatMessage from="me" author="You">
        What is planned for Friday?
      </ChatMessage>
      <ChatSpeaker icon={<Bot aria-hidden className="size-5" />}>Robin</ChatSpeaker>
      <ChatMessage
        from="them"
        author="Robin"
        actions={
          <IconButton label="Play this answer" className="rounded-full">
            <Play aria-hidden />
          </IconButton>
        }
      >
        A walk by the river at ten, and lunch after it.
      </ChatMessage>
      <ChatMessage from="me" author="You">
        شكرا جزيلا
      </ChatMessage>
    </div>
  ),
};
/** What an app makes of Markdown gets its look from `ChatText`. */
export const Formatted: Story = {
  render: () => (
    <div className="max-w-md">
      <ChatMessage from="them" author="Robin">
        <ChatText>
          <h2>The week</h2>
          <p>
            Busy until <strong>Thursday</strong>. Set <code>quiet: true</code> for the rest.
          </p>
          <ol>
            <li>Paint the fence</li>
            <li>Order the seeds</li>
          </ol>
          <blockquote>Rain on Friday.</blockquote>
          <table>
            <thead>
              <tr>
                <th>Day</th>
                <th>Hours</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Monday</td>
                <td>3</td>
              </tr>
              <tr>
                <td>Tuesday</td>
                <td>5</td>
              </tr>
            </tbody>
          </table>
        </ChatText>
      </ChatMessage>
    </div>
  ),
};
