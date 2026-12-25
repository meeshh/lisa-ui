import { isValidElement } from "react";
import type { ArgTypesEnhancer } from "storybook/internal/types";

/** What nobody can type into a control: elements, functions and nothing at all. */
const isFixed = (value: unknown) =>
  value === undefined || value === null || typeof value === "function" || isValidElement(value);

/** A dash without a link to Storybook's manual, which only what is typed as a function gets. */
const DISABLED = { control: false, type: { name: "function" } } as const;

/**
 * No control is ever unset. `props.ts` disables that of every prop, and this gives it back to those
 * that the story presets; what kind it is follows from the type of the prop. A story whose `render`
 * takes no props is a fixed example, and has them all disabled.
 */
export const presetControls: ArgTypesEnhancer = ({ argTypes, initialArgs, parameters }) => {
  const isExample = parameters.__isArgsStory === false;
  const presets = Object.entries(initialArgs).map(([name, value]) => [
    name,
    isExample || isFixed(value)
      ? { ...argTypes[name], ...DISABLED, name }
      : { control: { disable: false }, ...argTypes[name], name },
  ]);
  return { ...argTypes, ...Object.fromEntries(presets) };
};
