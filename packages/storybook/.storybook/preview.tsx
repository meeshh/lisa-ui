import type { Preview } from "@storybook/react-vite";
import { presetControls } from "./controls.ts";
import { withLiveProps } from "./live.tsx";
import "./preview.css";
import { backgrounds, initialTheme, themeMenu, withTheme } from "./themes.tsx";

const preview: Preview = {
  tags: ["autodocs"],
  argTypesEnhancers: [presetControls],
  globalTypes: { theme: themeMenu },
  initialGlobals: initialTheme,
  parameters: {
    layout: "padded",
    backgrounds,
    // Every story is a test: one that axe finds a mistake in fails.
    a11y: { test: "error" },
    options: {
      storySort: {
        order: [
          "Theme",
          "Actions",
          "Forms",
          "Display",
          "Overlays",
          "Layout",
          "Datagrid",
          "Datasheet",
          "Keyboard",
        ],
      },
    },
  },
  decorators: [
    withLiveProps,
    withTheme,
    (Story) => (
      <div className="@container bg-canvas p-4 text-ink">
        <Story />
      </div>
    ),
  ],
};
export default preview;
