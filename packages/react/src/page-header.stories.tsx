import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./badge.tsx";
import { Button } from "./button.tsx";
import { PageHeader } from "./page-header.tsx";
import { TextLink } from "./text-link.tsx";

const meta = {
  title: "Layout/PageHeader",
  component: PageHeader,
  args: {
    title: "Biology lab",
    after: "OFF-2026-0001",
    detail: "For the second floor",
    back: <TextLink href="#offers">Offers</TextLink>,
    badge: <Badge tone="info">Sent</Badge>,
    children: <Button variant="primary">Accept</Button>,
  },
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
