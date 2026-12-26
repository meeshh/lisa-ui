import type { Meta, StoryObj } from "@storybook/react-vite";
import { Banknote, Clock, FlaskConical, Truck } from "lucide-react";
import { useState } from "react";
import { expect } from "storybook/test";
import { Badge } from "./badge.tsx";
import { Button } from "./button.tsx";
import { FieldGroup } from "./field-group.tsx";
import { FormControl } from "./form-control.tsx";
import { Split, Stack } from "./layout.tsx";
import {
  ActivityItem,
  ActivityList,
  DescriptionItem,
  DescriptionList,
  ItemList,
  ItemRow,
  SumItem,
  SumList,
} from "./lists.tsx";
import { PageHeader } from "./page-header.tsx";
import { Panel } from "./panel.tsx";
import { Stat, StatGroup } from "./stat.tsx";
import { Tab, TabList, TabPanel, Tabs } from "./tabs.tsx";
import { TextInput } from "./text-input.tsx";
import { TextLink } from "./text-link.tsx";

// Many components together: there is nothing to set.
const meta = {
  title: "Layout/Page",
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const canvasPanels = (...inside: HTMLElement[]) =>
  inside.map((one) => one.closest(".panel")?.getBoundingClientRect());

const History = () => (
  <Panel title="History">
    <ActivityList>
      <ActivityItem detail="to Cedar Lab" under="Salma, today at 10:12">
        sent
      </ActivityItem>
      <ActivityItem under="Salma, yesterday">created</ActivityItem>
    </ActivityList>
  </Panel>
);
const Sums = () => (
  <Panel>
    <SumList>
      <SumItem name="Subtotal">$1,000.00</SumItem>
      <SumItem name="Discount" rate="10%">
        −$100.00
      </SumItem>
      <SumItem name="VAT" rate="11%">
        $99.00
      </SumItem>
      <SumItem name="Total" total>
        $999.00
      </SumItem>
    </SumList>
  </Panel>
);
/** In a `Stack`, such as a table with what it comes to beside it. */
export const WithTotals: Story = {
  render: () => (
    <Stack>
      <Split flush aside={<Sums />}>
        <Panel title="Items">Microscopes, a burner and a set of flasks.</Panel>
      </Split>
    </Stack>
  ),
  play: async ({ canvas }) => {
    const [items, sums] = canvasPanels(canvas.getByText("Items"), canvas.getByText("Total"));
    await expect(items?.top).toBe(sums?.top);
  },
};
export const WholePage: Story = {
  tags: ["themes"],
  render: () => {
    const [tab, setTab] = useState("items");
    return (
      <Tabs value={tab} onValueChange={setTab}>
        <PageHeader
          back={<TextLink href="#offers">Offers</TextLink>}
          title={<bdi>Biology lab</bdi>}
          after="OFF-2026-0001"
          badge={<Badge tone="info">Sent</Badge>}
        >
          <Button variant="primary">Accept</Button>
        </PageHeader>
        <div className="border-b border-line bg-surface px-4 @2xl:px-6">
          <TabList aria-label="Show">
            <Tab value="items" hint="1">
              Items
            </Tab>
            <Tab value="details" hint="2">
              Details
            </Tab>
          </TabList>
        </div>
        <TabPanel value="items">
          <Stack>
            <StatGroup>
              <Stat
                name="Products"
                value="$800.00"
                under="12 items"
                icon={<FlaskConical />}
                tone="green"
              />
              <Stat name="Work" value="$150.00" under="3 hours" icon={<Clock />} tone="blue" />
              <Stat name="Shipping" value="$50.00" icon={<Truck />} tone="pink" />
              <Stat name="Total" value="$999.00" icon={<Banknote />} tone="success" />
            </StatGroup>
          </Stack>
          <Split
            aside={
              <>
                <Sums />
                <History />
              </>
            }
          >
            <Panel title="Waiting" flush>
              <ItemList>
                <ItemRow
                  under="Cedar Lab"
                  side="2 days left"
                  action={<Button size="small">Remind</Button>}
                >
                  Microscopes for the second floor
                </ItemRow>
                <ItemRow under="Hill School" action={<Button size="small">Order</Button>}>
                  Chemistry set
                </ItemRow>
              </ItemList>
            </Panel>
          </Split>
        </TabPanel>
        <TabPanel value="details">
          <Stack>
            <Panel title="Customer">
              <DescriptionList>
                <DescriptionItem name="Name">Cedar Lab</DescriptionItem>
                <DescriptionItem name="City">Beirut</DescriptionItem>
                <DescriptionItem name="Currency">US dollar</DescriptionItem>
              </DescriptionList>
            </Panel>
            <Panel title="Form" fill>
              <FieldGroup>
                <FormControl label="Reference">
                  <TextInput />
                </FormControl>
              </FieldGroup>
            </Panel>
          </Stack>
        </TabPanel>
      </Tabs>
    );
  },
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole("tab", { name: "Items" }).focus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(canvas.getByRole("tab", { name: "Details" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(canvas.getByRole("tabpanel", { name: "Details" })).toBeVisible();
  },
};
