"use client";
import { Search } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { cn } from "./cn.tsx";
import { TextInput } from "./text-input.tsx";

export interface SearchInputProps
  extends Omit<ComponentProps<"input">, "value" | "onChange" | "type"> {
  /** What it searches; the placeholder as well, unless it has one. */
  "aria-label": string;
  /** What is being searched for now. */
  value: string;
  /** Called once somebody stops typing. */
  onSearch: (text: string) => void;
  /** How long that takes, in milliseconds. */
  delay?: number;
}
export function SearchInput({
  value,
  onSearch,
  delay = 250,
  placeholder,
  className,
  ...props
}: SearchInputProps) {
  const [text, setText] = useState(value);
  const sent = useRef(value);
  useEffect(() => {
    // Searched from elsewhere, such as with Back: show that instead of searching again.
    if (value === sent.current) return;
    sent.current = value;
    setText(value);
  }, [value]);
  useEffect(() => {
    if (text === sent.current) return;
    const timer = setTimeout(() => {
      sent.current = text;
      onSearch(text);
    }, delay);
    return () => clearTimeout(timer);
  }, [text, onSearch, delay]);
  return (
    <span className={cn("relative block w-full @2xl:w-72", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-soft"
      />
      <TextInput
        {...props}
        type="search"
        placeholder={placeholder ?? props["aria-label"]}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="ps-8"
      />
    </span>
  );
}
