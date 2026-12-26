import type { Meta, StoryObj } from "@storybook/react-vite";
import { FlaskConical } from "lucide-react";
import { expect } from "storybook/test";
import { Badge } from "./badge.tsx";
import { Button } from "./button.tsx";
import { CountBadge } from "./count-badge.tsx";
import { IconChip } from "./icon-chip.tsx";
import { Panel } from "./panel.tsx";

// Shows a theme, and is checked in each of them: there is nothing to set.
const meta = {
  title: "Theme/Colours",
  tags: ["themes"],
  parameters: { controls: { disable: true } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const GROUNDS = ["bg-canvas", "bg-surface", "bg-raised"];
const TEXTS = [
  "text-ink",
  "text-soft",
  "text-primary",
  "text-secondary",
  "text-tertiary",
  "text-success",
  "text-warning",
  "text-danger",
];
const TONES = ["neutral", "info", "success", "warning", "danger"] as const;
const ACCENTS = ["green", "orange", "blue", "pink"] as const;

/** Every text colour on everything it can stand on. */
const Texts = () => (
  <div className="grid gap-3 @xl:grid-cols-3">
    {GROUNDS.map((ground) => (
      <ul key={ground} className={`${ground} rounded-lg border border-line p-4`}>
        {TEXTS.map((text) => (
          <li key={text} className={text}>
            {text} on {ground}
          </li>
        ))}
      </ul>
    ))}
  </div>
);
const Parts = () => (
  <Panel title="In use">
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="primary">Primary</Button>
      <Button>Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      {TONES.map((tone) => (
        <Badge key={tone} tone={tone}>
          {tone}
        </Badge>
      ))}
      {ACCENTS.map((tone) => (
        <IconChip key={tone} tone={tone} label={tone}>
          <FlaskConical aria-hidden />
        </IconChip>
      ))}
    </div>
  </Panel>
);
export const Colours: Story = {
  render: () => (
    <div className="grid gap-4">
      <Texts />
      <Parts />
      <div className="frame rounded-xl bg-frame p-4 text-ink">
        <p>Dark in light as well</p>
        <p className="text-soft">Such as a menu around the page</p>
        <p className="text-primary">Where people are</p>
      </div>
    </div>
  ),
};

const BRANDS = [
  ...["blue", "royal", "teal", "emerald", "green"],
  ...["yellow", "orange", "red", "rose", "purple"],
];
/** With `data-brand`, on the greys of the theme. The buttons are brighter than what is read. */
export const Brands: Story = {
  render: () => (
    <div className="grid gap-3 @xl:grid-cols-2">
      {BRANDS.map((brand) => (
        <section key={brand} data-brand={brand} aria-label={brand}>
          <Panel>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Save {brand}</Button>
              <CountBadge tone="primary" count={3} label="3 of them" />
              <span className="text-primary">Primary</span>
              <span className="text-secondary">Secondary</span>
              <span className="text-tertiary">Tertiary</span>
            </div>
          </Panel>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const colours = canvas
      .getAllByRole("button")
      .map((button) => getComputedStyle(button).backgroundColor);
    await expect(new Set(colours).size).toBe(BRANDS.length);
  },
};
