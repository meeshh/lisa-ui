import { globSync } from "node:fs";
import { basename } from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

/** The one without `data-theme`. */
const DEFAULT = "teal";
const themes = globSync(`${import.meta.dirname}/../theme/themes/*.css`).map((file) =>
  basename(file, ".css"),
);

/**
 * Draws every story in a browser, plays it and checks it with axe, in light and in dark. The other
 * themes only have other colours, so in those it is only the stories tagged `themes`.
 */
const project = (theme: string, scheme: "light" | "dark") => ({
  plugins: [
    storybookTest({
      configDir: `${import.meta.dirname}/.storybook`,
      ...(theme === DEFAULT ? {} : { tags: { include: ["themes"] } }),
    }),
  ],
  define: {
    "import.meta.env.STORY_THEME": JSON.stringify(theme),
    "import.meta.env.STORY_SCHEME": JSON.stringify(scheme),
  },
  test: {
    name: theme === DEFAULT ? scheme : `${theme} ${scheme}`,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" as const }],
    },
  },
});

export default defineConfig({
  test: { projects: themes.flatMap((theme) => [project(theme, "light"), project(theme, "dark")]) },
});
