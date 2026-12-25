import type { Decorator } from "@storybook/react-vite";
import { type ComponentType, useEffect, useRef, useState } from "react";
import { useArgs } from "storybook/preview-api";

type Props = Record<string, unknown>;
type Handler = (...values: unknown[]) => unknown;

/** `value` goes with `onValueChange`, `open` with `onOpenChange`; others are named in `live`. */
const pairsOf = (props: Props, named: Record<string, string>) =>
  Object.keys(props).flatMap((name) => {
    const handler = named[name] ?? `on${name.charAt(0).toUpperCase()}${name.slice(1)}Change`;
    return handler in props ? [{ name, handler }] : [];
  });
/** What a handler was told: the value itself, or the event of a control the browser draws. */
const told = (value: unknown, name: string) =>
  value && typeof value === "object" && "target" in value
    ? (value.target as unknown as Props)[name]
    : value;

interface LiveProps {
  Story: ComponentType<{ args: Props }>;
  props: Props;
  named: Record<string, string>;
  change: (props: Props) => void;
}
const Live = ({ Story, props, named, change }: LiveProps) => {
  const [own, setOwn] = useState<Props>({});
  /** The same at once, because one click may call two handlers. */
  const latest = useRef(own);
  const keep = (next: Props) => {
    latest.current = next;
    setOwn(next);
  };
  const pairs = pairsOf(props, named);
  /** Told to the controls, which hand it back a moment later. */
  const sent = useRef<unknown[]>([]);
  const preset = JSON.stringify(pairs.map(({ name }) => props[name]));
  useEffect(() => {
    const at = sent.current.indexOf(preset);
    if (at >= 0) sent.current.splice(0, at + 1);
    else {
      latest.current = {};
      setOwn({});
    }
  }, [preset]);

  const live: Props = { ...props, ...own };
  for (const { name, handler } of pairs)
    live[handler] = (...values: unknown[]) => {
      const next = { ...latest.current, [name]: told(values[0], name) };
      keep(next);
      sent.current.push(JSON.stringify(pairs.map((one) => ({ ...props, ...next })[one.name])));
      change({ [name]: next[name] });
      return (props[handler] as Handler)(...values);
    };
  return <Story args={live} />;
};

/**
 * Our components keep nothing themselves: the app does. Here this stands for the app, so that a
 * story is used like the real thing, and its controls show what became of it.
 */
export const withLiveProps: Decorator = (Story, { args, parameters }) => {
  const [, change] = useArgs();
  if (parameters.__isArgsStory === false) return <Story />;
  return (
    <Live
      Story={Story as LiveProps["Story"]}
      props={args}
      named={parameters.live ?? {}}
      change={change}
    />
  );
};
