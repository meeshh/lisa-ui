import { FileButton } from "@lisa-ui/react/file-button";
import { IconButton } from "@lisa-ui/react/icon-button";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Mic, Paperclip, X } from "lucide-react";
import { expect, fn } from "storybook/test";
import { ChatComposer } from "./composer.tsx";

const meta = {
  title: "Chat/Composer",
  component: ChatComposer,
  args: {
    "aria-label": "Your question",
    placeholder: "Ask something",
    value: "",
    working: false,
    busy: false,
    blocked: false,
    onValueChange: fn(),
    onSend: fn(),
    onStop: fn(),
  },
  render: (args) => (
    <div className="max-w-md">
      <ChatComposer {...args} />
    </div>
  ),
} satisfies Meta<typeof ChatComposer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Your question" });
    await expect(canvas.getByRole("button", { name: "Send" })).toBeDisabled();
    await userEvent.type(field, "{Enter}");
    await expect(args.onSend).not.toHaveBeenCalled();
    await userEvent.type(field, "One{Shift>}{Enter}{/Shift}two");
    await expect(field).toHaveValue("One\ntwo");
    await userEvent.keyboard("{Enter}");
    await expect(args.onSend).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(args.onSend).toHaveBeenCalledTimes(2);
  },
};
/** Typing ahead goes on, and the button stops what is being written. */
export const Working: Story = {
  args: { working: true, value: "And then?", placeholder: "Working on it" },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox"), "{Enter}");
    await expect(args.onSend).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Stop" }));
    await expect(args.onStop).toHaveBeenCalledOnce();
  },
};
export const Blocked: Story = {
  args: { blocked: true, placeholder: "Answer above first", value: "And then?" },
};
export const WithMoreButtons: Story = {
  args: { value: "What does this say?" },
  render: (args) => (
    <div className="max-w-md">
      <ChatComposer
        {...args}
        attached={
          <>
            <Paperclip aria-hidden />
            <bdi className="min-w-0 grow truncate">garden-plan.pdf</bdi>
            <IconButton label="Without this file">
              <X aria-hidden />
            </IconButton>
          </>
        }
        start={
          <FileButton
            variant="ghost"
            aria-label="Add a file"
            onFiles={() => {}}
            className="size-8 px-0"
          >
            <Paperclip aria-hidden />
          </FileButton>
        }
        end={
          <IconButton label="Say it instead">
            <Mic aria-hidden />
          </IconButton>
        }
      />
    </div>
  ),
};
