import { Button } from "@lisa-ui/react/button";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot } from "lucide-react";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import { ChatAction } from "./action.tsx";
import { ChatComposer } from "./composer.tsx";
import { ChatLog } from "./log.tsx";
import { ChatMessage, ChatSpeaker, ChatText } from "./message.tsx";
import { ChatStep } from "./step.tsx";

const LINES = Array.from({ length: 8 }, (_, at) => `Line ${at + 1} of a long answer.`);

const meta = {
  title: "Chat/Log",
  component: ChatLog,
  args: { "aria-label": "Conversation", latestLabel: "To the latest", children: null },
  render: (args) => {
    const [more, setMore] = useState(0);
    return (
      <div className="grid max-w-md gap-3">
        <div className="flex h-80 flex-col overflow-clip rounded-xl border border-line">
          <ChatLog {...args}>
            <ChatMessage from="me" author="You">
              Tell me about the garden plan.
            </ChatMessage>
            <ChatSpeaker icon={<Bot aria-hidden className="size-5" />}>Robin</ChatSpeaker>
            {[...LINES, ...Array.from({ length: more }, (_, at) => `New line ${at + 1}.`)].map(
              (line) => (
                <ChatMessage key={line} from="them" author="Robin">
                  {line}
                </ChatMessage>
              ),
            )}
          </ChatLog>
        </div>
        <Button onClick={() => setMore(more + 1)}>Say more</Button>
      </div>
    );
  },
} satisfies Meta<typeof ChatLog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Goes along with new text, but not while somebody reads further up. */
export const Playground: Story = {
  play: async ({ canvas, userEvent }) => {
    const log = canvas.getByRole("log", { name: "Conversation" });
    const more = canvas.getByRole("button", { name: "Say more" });
    const left = () => log.scrollHeight - log.scrollTop - log.clientHeight;
    await waitFor(() => expect(left()).toBeLessThan(2));
    await userEvent.click(more);
    await waitFor(() => expect(left()).toBeLessThan(2));
    log.scrollTop = 0;
    const back = await canvas.findByRole("button", { name: "To the latest" });
    await userEvent.click(more);
    await expect(log.scrollTop).toBe(0);
    await userEvent.click(back);
    await waitFor(() => expect(left()).toBeLessThan(2));
    await expect(log).toHaveFocus();
    await waitFor(() => expect(canvas.queryByRole("button", { name: "To the latest" })).toBeNull());
  },
};

/** All parts together, as an app would use them. */
export const Conversation: Story = {
  parameters: { controls: { disable: true } },
  tags: ["themes"],
  render: () => {
    const [text, setText] = useState("");
    const [asked, setAsked] = useState<string[]>([]);
    const [state, setState] = useState<"waiting" | "done" | "declined">("waiting");
    return (
      <div className="flex h-160 max-w-md flex-col overflow-clip rounded-xl border border-line bg-canvas">
        <ChatLog>
          <ChatMessage from="me" author="You">
            Which plants need water today, and can you move the reminder to 18:00?
          </ChatMessage>
          <ChatSpeaker icon={<Bot aria-hidden className="size-5" />}>Robin</ChatSpeaker>
          <ChatStep>Looked at the plants</ChatStep>
          <ChatStep state="failed">Asked for the weather</ChatStep>
          <ChatMessage from="them" author="Robin">
            <ChatText>
              <p>
                <strong>Two</strong> need water today:
              </p>
              <ul>
                <li>The fern in the hall</li>
                <li>The basil</li>
              </ul>
            </ChatText>
          </ChatMessage>
          <ChatAction
            title="Move the reminder"
            lines={["From 17:00 to 18:00, every day"]}
            state={state}
            onApprove={() => setState("done")}
            onDecline={() => setState("declined")}
          />
          {asked.map((question) => (
            <ChatMessage key={question} from="me" author="You">
              {question}
            </ChatMessage>
          ))}
        </ChatLog>
        <ChatComposer
          aria-label="Your question"
          placeholder={state === "waiting" ? "Answer above first" : "Ask Robin"}
          value={text}
          onValueChange={setText}
          onSend={() => {
            setAsked([...asked, text]);
            setText("");
          }}
          blocked={state === "waiting"}
          className="mx-4 mb-4"
        />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Your question" });
    await userEvent.type(field, "And tomorrow?{Enter}");
    // Not before the question above has its answer, and nothing typed is lost.
    await expect(field).toHaveValue("And tomorrow?");
    await userEvent.click(canvas.getByRole("button", { name: "Approve" }));
    await expect(canvas.getByRole("group", { name: "Move the reminder" })).toHaveTextContent(
      "Done",
    );
    await userEvent.type(field, "{Enter}");
    await expect(field).toHaveValue("");
    await expect(canvas.getByRole("log")).toHaveTextContent("You: And tomorrow?");
  },
};
