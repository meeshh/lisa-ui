import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  // The stories live beside what they show, in the other packages.
  stories: ["../../*/src/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  // Controls are never unset: they have a preset or are disabled.
  experimental_docgenProvider: (providers) => [
    ...(providers ?? []),
    { moduleSpecifier: `${import.meta.dirname}/props.ts` },
  ],
  viteFinal: (vite) => ({
    ...vite,
    plugins: [...(vite.plugins ?? []), tailwindcss()],
    // All of it from the start: a part found while the tests run makes Vite reload, and they fail.
    optimizeDeps: {
      ...vite.optimizeDeps,
      include: [...(vite.optimizeDeps?.include ?? []), "@base-ui/react/*"],
    },
    // The packages' sources, so that a change shows at once and nothing has to be built first.
    resolve: {
      ...vite.resolve,
      conditions: ["@lisa-ui/source", "module", "browser", "development|production"],
    },
  }),
};
export default config;
