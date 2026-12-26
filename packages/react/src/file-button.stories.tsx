import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileSpreadsheet, Upload } from "lucide-react";
import { fn } from "storybook/test";
import { FileButton, FileDrop } from "./file-button.tsx";

const meta = {
  title: "Actions/FileButton",
  component: FileButton,
  args: {
    accept: ".pdf,image/*",
    multiple: false,
    busy: false,
    disabled: false,
    onFiles: fn(),
    onRefused: fn(),
    children: (
      <>
        <Upload aria-hidden /> Add a file
      </>
    ),
  },
} satisfies Meta<typeof FileButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Busy: Story = { args: { busy: true } };
/** A large place for it, where choosing a file is what a page is for. */
export const Large: Story = {
  render: ({ onFiles }) => (
    <FileDrop
      accept=".xlsx,.csv"
      onFiles={onFiles}
      icon={<FileSpreadsheet aria-hidden />}
      title="Drop the list here, or choose it"
    >
      Excel or CSV, up to 20 MB.
    </FileDrop>
  ),
};
export const LargeAndBusy: Story = {
  render: ({ onFiles }) => (
    <FileDrop onFiles={onFiles} title="Drop the list here, or choose it" busy="Reading the file…">
      Excel or CSV, up to 20 MB.
    </FileDrop>
  ),
};
