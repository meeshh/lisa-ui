import type { DocgenProvider, StrictArgTypes } from "storybook/internal/types";

type Prop = StrictArgTypes[string];

const PLAIN = { number: "number", string: "string", ReactNode: "string" } as const;

/**
 * What a control edits. "number | null" is typed as the number and "string | string[]" as the text,
 * and so is what React takes as a node: words can stand there.
 */
const typeOf = ({ type, table }: Prop) => {
  if (type?.name === "enum")
    // cva allows null for "none of them", which nobody has to try.
    return { ...type, value: type.value.filter((one) => one !== null && one !== "null") };
  const parts = table?.type?.summary?.split(" | ") ?? [];
  const plain = parts.find((part): part is keyof typeof PLAIN => part in PLAIN);
  return plain ? { name: PLAIN[plain] } : type;
};
const disabled = (props: StrictArgTypes): StrictArgTypes =>
  Object.fromEntries(
    Object.entries(props).map(([name, prop]) => [
      name,
      { ...prop, type: typeOf(prop), control: { disable: true } } as unknown as Prop,
    ]),
  );

/** Storybook reads the props on its server. There they all start disabled: see `controls.ts`. */
export const createDocgenProvider =
  () =>
  (next: DocgenProvider): DocgenProvider =>
  async (inputs) =>
    (await next(inputs)).map((result) =>
      result.status === "fulfilled" && result.value?.argTypes
        ? { ...result, value: { ...result.value, argTypes: disabled(result.value.argTypes) } }
        : result,
    );
