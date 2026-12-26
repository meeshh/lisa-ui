import { TextLink } from "@lisa-ui/react/text-link";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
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
export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("group", { name: "Move the reminder" })).toBeVisible();
    await expect(args.onApprove).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Approve" }));
    await expect(args.onApprove).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "Don't" }));
    await expect(args.onDecline).toHaveBeenCalledOnce();
  },
};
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
