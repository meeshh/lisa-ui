import { Avatar } from "@lisa-ui/react/avatar";
import { IconButton } from "@lisa-ui/react/icon-button";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot, Play } from "lucide-react";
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

export const Playground: Story = {};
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
/** With faces and the time. A face may be a button, and each speaker can have a colour. */
export const WithFaces: Story = {
  render: () => (
    <div className="grid max-w-md gap-3">
      <ChatMessage from="me" author="You" avatar={<Avatar name="Kim Berg" />} time="09:41">
        Is the garden ready for the weekend?
      </ChatMessage>
      <ChatMessage
        from="them"
        author="Robin"
        avatar={
          <button type="button" aria-label="About Robin" className="block rounded-full">
            <Avatar name="Robin" className="bg-accent-green/15 text-accent-green" />
          </button>
        }
        time="09:42"
        className="border-accent-green/30 bg-accent-green/10"
      >
        Nearly. The fence still needs paint.
      </ChatMessage>
      <ChatMessage
        from="them"
        author="Alex"
        avatar={<Avatar name="Alex" className="bg-accent-orange/15 text-accent-orange" />}
        time="09:42"
        className="border-accent-orange/30 bg-accent-orange/10"
      >
        It stays dry until Sunday, so there is time.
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
