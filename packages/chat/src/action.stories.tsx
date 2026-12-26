import { TextLink } from "@lisa-ui/react/text-link";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ChatAction } from "./action.tsx";

const meta = {
  title: "Chat/Action",
  component: ChatAction,
  args: {
    title: "Move the reminder",
    state: "waiting",
    lines: ["From 17:00 to 18:00", "Every day, from tomorrow"],
    busy: false,
    onApprove: fn(),
    onDecline: fn(),
  },
  render: (args) => (
    <div className="max-w-md">
      <ChatAction {...args} />
    </div>
  ),
} satisfies Meta<typeof ChatAction>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing happens before one of the two is pressed. */
export const Playground: Story = {};
export const Busy: Story = { args: { busy: true } };
export const WhatCameOfIt: Story = {
  render: ({ title, lines = [] }) => (
    <div className="grid max-w-md gap-3">
      <ChatAction title={title} lines={lines} state="running" />
      <ChatAction
        title={title}
        lines={lines}
        state="done"
        result={<TextLink href="#reminder">The reminder is at 18:00</TextLink>}
      />
      <ChatAction title={title} state="declined" />
      <ChatAction title={title} state="failed" result="Somebody else changed it just now" />
    </div>
  ),
};
