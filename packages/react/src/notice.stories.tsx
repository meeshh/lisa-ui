import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { Button } from "./button.tsx";
import { Notice } from "./notice.tsx";

const meta = {
  title: "Display/Notice",
  component: Notice,
  args: {
    tone: "warning",
    title: "This offer ends tomorrow",
    children: "Send it again to give them more time.",
    live: "off",
    action: <Button size="small">Send again</Button>,
  },
} satisfies Meta<typeof Notice>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Tones: Story = {
  tags: ["themes"],
  render: () => (
    <div className="grid gap-3">
      <Notice title="Prices are without tax" />
      <Notice tone="success" title="Everything was paid" />
      <Notice tone="warning" title="Two items are nearly gone">
        Order them by Friday.
      </Notice>
      <Notice
        tone="danger"
        title="It couldn't be saved"
        action={<Button size="small">Retry</Button>}
      >
        The connection was lost. What you typed is still here.
      </Notice>
    </div>
  ),
};
/** What can be done goes under the words. */
export const Narrow: Story = {
  render: (args) => (
    <div className="w-64">
      <Notice {...args} />
    </div>
  ),
};
/** One that comes up while somebody is at work is read aloud. */
export const ReadAloud: Story = {
  render: () => {
    const [failed, setFailed] = useState(false);
    return (
      <div className="grid justify-items-start gap-3">
        <Button onClick={() => setFailed(true)}>Save</Button>
        {failed ? (
          <Notice tone="danger" live="assertive" title="It couldn't be saved">
            Try again in a moment.
          </Notice>
        ) : null}
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("alert")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("It couldn't be saved");
  },
};
