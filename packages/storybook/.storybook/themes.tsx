import type { Decorator } from "@storybook/react-vite";
import { type ReactNode, useLayoutEffect } from "react";

/** The one that needs no `data-theme`. */
const DEFAULT = "teal";
/** Every named theme is a file of its own, and is in the menu once it is there. */
const FILES = import.meta.glob("../../theme/themes/*.css", { eager: true });
const NAMES = Object.keys(FILES)
  .map((path) => path.replace(/^.*\/|\.css$/g, ""))
  .sort((a, b) => Number(b === DEFAULT) - Number(a === DEFAULT));
const titleOf = (name: string) =>
  name.replaceAll("-", " ").replace(/^./, (first) => first.toUpperCase());

/** The menu in the top bar. Light and dark are not in it: every theme has both. */
export const themeMenu = {
  description: "Theme",
  toolbar: {
    icon: "paintbrush" as const,
    dynamicTitle: true,
    items: NAMES.map((value) => ({ value, title: titleOf(value) })),
  },
};

const NONE = "none";
// On a line of its own: inside `Object.keys()` Vite only gives the names and leaves out the CSS.
const BRAND_FILES = import.meta.glob("../../theme/brands/*.css", { eager: true });
const BRANDS = Object.keys(BRAND_FILES).map((path) => path.replace(/^.*\/|\.css$/g, ""));
/** A bright colour on the greys of the theme. */
export const brandMenu = {
  description: "Brand",
  toolbar: {
    icon: "circle" as const,
    dynamicTitle: true,
    items: [
      { value: NONE, title: "No brand" },
      ...BRANDS.map((value) => ({ value, title: titleOf(value) })),
    ],
  },
};

/** Storybook's own background button, whose two are the canvas in light and in dark. */
export const backgrounds = {
  options: {
    light: { name: "Light", value: "var(--canvas)" },
    dark: { name: "Dark", value: "var(--canvas)" },
  },
};

interface ThemedProps {
  theme: string;
  brand: string;
  dark: boolean;
  children: ReactNode;
}
const Themed = ({ theme, brand, dark, children }: ThemedProps) => {
  useLayoutEffect(() => {
    const page = document.documentElement;
    page.classList.toggle("dark", dark);
    if (theme === DEFAULT) delete page.dataset.theme;
    else page.dataset.theme = theme;
    if (brand === NONE) delete page.dataset.brand;
    else page.dataset.brand = brand;
  }, [theme, brand, dark]);
  return children;
};
/** Both stand on the page itself, as in an app, so that what opens over it has them too. */
export const withTheme: Decorator = (Story, { globals }) => (
  <Themed
    theme={globals.theme ?? DEFAULT}
    brand={globals.brand ?? NONE}
    dark={globals.backgrounds?.value === "dark"}
  >
    <Story />
  </Themed>
);

/** The tests run once per theme, in light and in dark, and say which (`vitest.config.ts`). */
export const initialTheme = {
  theme: import.meta.env.STORY_THEME ?? DEFAULT,
  brand: NONE,
  backgrounds: { value: import.meta.env.STORY_SCHEME ?? "light" },
};
