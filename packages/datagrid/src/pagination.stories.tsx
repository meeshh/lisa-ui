import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Pagination } from "./pagination.tsx";

const meta = {
  title: "Datagrid/Pagination",
  component: Pagination,
  args: { page: 1, pageSize: 10, total: 23, onPageChange: fn() },
} satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
