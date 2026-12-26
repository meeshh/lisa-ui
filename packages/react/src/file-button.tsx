"use client";
import { Upload } from "lucide-react";
import { type DragEvent, type ReactNode, useRef, useState } from "react";
import { Button, type ButtonProps } from "./button.tsx";
import { cn } from "./cn.tsx";
import { Spinner } from "./spinner.tsx";

interface Choosing {
  /** Which there are to choose from, as for a file field: `.pdf,image/png`. */
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  /** What was dropped and isn't one of `accept`. */
  onRefused?: (files: File[]) => void;
}

const isAccepted = ({ name, type }: File, accept: string | undefined) =>
  !accept?.trim() ||
  accept.split(",").some((part) => {
    const kind = part.trim().toLowerCase();
    if (kind.startsWith(".")) return name.toLowerCase().endsWith(kind);
    return kind.endsWith("/*") ? type.startsWith(kind.slice(0, -1)) : type === kind;
  });

/** What is the same for both: the field nobody sees, and dropping. */
function useFiles({ accept, multiple = false, onFiles, onRefused }: Choosing, off: boolean) {
  const field = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (all: File[]) => {
    const fits = all.filter((file) => isAccepted(file, accept));
    const refused = all.filter((file) => !fits.includes(file));
    if (refused.length) onRefused?.(refused);
    if (fits.length) onFiles(multiple ? fits : fits.slice(0, 1));
  };
  const input = (
    <input
      ref={field}
      type="file"
      accept={accept}
      multiple={multiple}
      disabled={off}
      hidden
      onChange={({ target }) => {
        const files = [...(target.files ?? [])];
        // The same file again, such as after a mistake, has to count as a change.
        target.value = "";
        if (files.length) take(files);
      }}
    />
  );
  const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");
  const drop = {
    "data-over": over || undefined,
    onDragOver: (event: DragEvent) => {
      if (!hasFiles(event)) return;
      // The browser would open the file otherwise, also when it can't be taken now.
      event.preventDefault();
      if (!off) setOver(true);
    },
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
    },
    onDrop: (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setOver(false);
      if (!off) take([...event.dataTransfer.files]);
    },
  };
  return { input, drop, choose: () => field.current?.click() };
}

export interface FileButtonProps extends Choosing, Omit<ButtonProps, "onClick" | "type"> {}
/** Chooses a file. One can also be dropped on it. */
export function FileButton({
  accept,
  multiple,
  onFiles,
  onRefused,
  className,
  ...props
}: FileButtonProps) {
  const off = Boolean(props.disabled || props.busy);
  const files = useFiles(
    {
      onFiles,
      ...(accept !== undefined && { accept }),
      ...(multiple !== undefined && { multiple }),
      ...(onRefused && { onRefused }),
    },
    off,
  );
  return (
    <>
      {files.input}
      <Button
        {...files.drop}
        className={cn("data-over:border-primary data-over:bg-primary/10", className)}
        {...props}
        onClick={files.choose}
      />
    </>
  );
}

export interface FileDropProps extends Choosing {
  /** What to do here: "Drop a file here, or choose it". */
  title: ReactNode;
  /** Which files, and how large. */
  children?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** It is being read or sent: this is said meanwhile, and nothing else can be chosen. */
  busy?: string | false | undefined;
  className?: string;
}
/** A large place to drop files, or press to choose them. */
export function FileDrop({
  title,
  icon = <Upload aria-hidden />,
  disabled = false,
  busy = false,
  className,
  children,
  ...choosing
}: FileDropProps) {
  const off = disabled || Boolean(busy);
  const files = useFiles(choosing, off);
  return (
    <>
      {files.input}
      <button
        type="button"
        disabled={off}
        onClick={files.choose}
        {...files.drop}
        className={cn(
          "flex min-h-56 w-full max-w-3xl flex-col items-start justify-end gap-1 rounded-lg border border-dashed border-field p-6 text-start hover:not-disabled:border-ink data-over:border-ink data-over:bg-raised [&_svg]:size-6",
          disabled && "opacity-45",
          className,
        )}
      >
        <span className="mb-auto text-soft">{busy ? <Spinner label={busy} /> : icon}</span>
        <span className="text-base font-medium">{busy || title}</span>
        {children ? <span className="text-soft">{children}</span> : null}
      </button>
    </>
  );
}
