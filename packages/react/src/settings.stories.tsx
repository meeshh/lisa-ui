import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell } from "lucide-react";
import { useState } from "react";
import { fn } from "storybook/test";
import { Button } from "./button.tsx";
import { IconChip } from "./icon-chip.tsx";
import { Panel } from "./panel.tsx";
import { SegmentedControl } from "./segmented-control.tsx";
import { Select } from "./select.tsx";
import { SettingList, SettingRow } from "./settings.tsx";
import { Slider } from "./slider.tsx";
import { Switch } from "./switch.tsx";
import { TextInput } from "./text-input.tsx";

const meta = {
  title: "Forms/Settings",
  component: SettingRow,
  args: {
    name: "Remind me",
    description: "A day before something is due.",
    disabled: false,
    children: <Switch checked onCheckedChange={fn()} />,
  },
  render: (args) => (
    <Panel flush className="max-w-2xl">
      <SettingList>
        <SettingRow {...args} />
      </SettingList>
    </Panel>
  ),
} satisfies Meta<typeof SettingRow>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The control has its name and explanation from the row. */
export const Playground: Story = {};

const All = () => {
  const [on, setOn] = useState(true);
  const [country, setCountry] = useState("lb");
  const [view, setView] = useState("week");
  const [size, setSize] = useState(14);
  return (
    <Panel title="General" flush className="max-w-2xl">
      <SettingList>
        <SettingRow
          name="Remind me"
          description="A day before something is due."
          icon={
            <IconChip>
              <Bell />
            </IconChip>
          }
        >
          <Switch checked={on} onCheckedChange={setOn} />
        </SettingRow>
        <SettingRow name="Country" description="For dates and prices.">
          <Select
            className="w-44"
            value={country}
            onValueChange={setCountry}
            options={[
              { value: "lb", label: "Lebanon" },
              { value: "se", label: "Sweden" },
            ]}
          />
        </SettingRow>
        <SettingRow name="Calendar" description="What it opens with.">
          <SegmentedControl
            value={view}
            onValueChange={setView}
            options={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
            ]}
          />
        </SettingRow>
        <SettingRow name="Text size">
          <Slider
            className="w-44"
            min={12}
            max={20}
            value={size}
            onValueChange={setSize}
            showValue
          />
        </SettingRow>
        <SettingRow name="Signature" description="Under every message.">
          <TextInput className="w-44" defaultValue="Salma" />
        </SettingRow>
        <SettingRow name="Your data" description="Everything in one file.">
          <Button>Download</Button>
        </SettingRow>
      </SettingList>
    </Panel>
  );
};
/** Every kind of control. The words of a `Switch` can be pressed too. */
export const Controls: Story = {
  render: () => <All />,
};
/** A wide control goes under the words, a small one stays beside them. */
export const Narrow: Story = {
  render: () => (
    <div className="w-72">
      <All />
    </div>
  ),
};
export const Disabled: Story = {
  args: { disabled: true, description: "Only the owner can change this." },
};
