import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileSpreadsheet, Upload } from "lucide-react";
import { expect, fn, waitFor } from "storybook/test";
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

const pdf = new File(["pdf"], "Invoice.PDF", { type: "application/pdf" });
const text = new File(["text"], "notes.txt", { type: "text/plain" });
/** As a browser does it, with the files in the event. */
const drag = (type: "dragover" | "drop", on: HTMLElement, ...files: File[]) => {
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  on.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }));
};

export const Playground: Story = {
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Add a file" });
    const field = canvasElement.querySelector("input") as HTMLInputElement;
    const opened = fn((event: Event) => event.preventDefault());
    field.addEventListener("click", opened, { once: true });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(opened).toHaveBeenCalledOnce();
    await userEvent.upload(field, pdf);
    await expect(args.onFiles).toHaveBeenLastCalledWith([pdf]);
  },
};
/** What isn't one of `accept` is told apart. */
export const Dropped: Story = {
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Add a file" });
    drag("dragover", button, pdf);
    await waitFor(() => expect(button).toHaveAttribute("data-over"));
    drag("drop", button, text, pdf);
    await waitFor(() => expect(button).not.toHaveAttribute("data-over"));
    await expect(args.onFiles).toHaveBeenCalledWith([pdf]);
    await expect(args.onRefused).toHaveBeenCalledWith([text]);
  },
};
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
  play: async ({ canvas, args }) => {
    const list = new File(["a,b"], "list.csv", { type: "text/csv" });
    drag("drop", canvas.getByRole("button", { name: /Drop the list here/ }), list);
    await expect(args.onFiles).toHaveBeenCalledWith([list]);
  },
};
export const LargeAndBusy: Story = {
  render: ({ onFiles }) => (
    <FileDrop onFiles={onFiles} title="Drop the list here, or choose it" busy="Reading the file…">
      Excel or CSV, up to 20 MB.
    </FileDrop>
  ),
};
