import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Bell,
  Boxes,
  FileText,
  House,
  type LucideIcon,
  MessageCircle,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { type MouseEvent, type ReactNode, useState } from "react";
import { AppMenu, AppMenuGroup, AppMenuItem, AppMenuLink } from "./app-menu.tsx";
import { AppShell } from "./app-shell.tsx";
import { Badge } from "./badge.tsx";
import { Button } from "./button.tsx";
import { CountBadge } from "./count-badge.tsx";
import { Drawer, DrawerBody } from "./drawer.tsx";
import { FieldGroup } from "./field-group.tsx";
import { FormControl } from "./form-control.tsx";
import { IconButton } from "./icon-button.tsx";
import { Kbd } from "./kbd.tsx";
import { Split, Stack } from "./layout.tsx";
import { ActivityItem, ActivityList, ItemList, ItemRow } from "./lists.tsx";
import { PageHeader } from "./page-header.tsx";
import { PageMessage } from "./page-message.tsx";
import { Panel } from "./panel.tsx";
import { RecordBar, RecordFact } from "./record-bar.tsx";
import { ScrollArea } from "./scroll-area.tsx";
import { SidePanel, SidePanelTab } from "./side-panel.tsx";
import { SplitPage } from "./split-page.tsx";
import { Stat, StatGroup } from "./stat.tsx";
import { TextInput } from "./text-input.tsx";

// Many components together: there is nothing to set.
const meta = {
  title: "Layout/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen", controls: { disable: true } },
  // It fills the window, without the room other stories have around them.
  decorators: (Story) => (
    <div className="-m-4">
      <Story />
    </div>
  ),
} satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj;

const GROUPS: { name: string; links: [string, LucideIcon][] }[] = [
  {
    name: "Work",
    links: [
      ["Today", House],
      ["Offers", FileText],
      ["Customers", Users],
    ],
  },
  {
    name: "Company",
    links: [
      ["Products", Boxes],
      ["Settings", Settings],
    ],
  },
];
/** The app: what is open, which page, and how wide the panel is. */
function App({
  children,
  panelOpen = false,
}: {
  children: (page: string) => ReactNode;
  panelOpen?: boolean;
}) {
  const [page, setPage] = useState("Offers");
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState(panelOpen);
  const [width, setWidth] = useState(360);
  const go = (to: string) => (event: MouseEvent) => {
    event.preventDefault();
    setPage(to);
  };
  return (
    <AppShell
      menu={
        <AppMenu
          brand="Cedar Lab"
          open={menu}
          onOpenChange={setMenu}
          actions={
            <IconButton label="Open messages" onClick={() => setPanel(true)}>
              <MessageCircle aria-hidden />
            </IconButton>
          }
          top={
            <Button className="w-full justify-start">
              <Search aria-hidden /> Find
            </Button>
          }
          foot={
            <AppMenuLink
              render={<button type="button" />}
              icon={<Bell aria-hidden />}
              after={<CountBadge count={3} label="unread" />}
            >
              Notifications
            </AppMenuLink>
          }
        >
          {GROUPS.map(({ name, links }) => (
            <AppMenuGroup key={name} name={name}>
              {links.map(([link, Icon]) => (
                <AppMenuItem
                  key={link}
                  href={`#${link}`}
                  icon={<Icon aria-hidden />}
                  aria-current={link === page ? "page" : undefined}
                  onClick={go(link)}
                >
                  {link}
                </AppMenuItem>
              ))}
            </AppMenuGroup>
          ))}
        </AppMenu>
      }
      panel={
        <>
          {panel ? null : (
            <SidePanelTab
              label="Messages"
              icon={<MessageCircle aria-hidden />}
              hint={<Kbd keys="mod+j" />}
              onClick={() => setPanel(true)}
            />
          )}
          <SidePanel
            open={panel}
            onOpenChange={setPanel}
            title="Messages"
            width={width}
            onWidthChange={setWidth}
            resetWidth={360}
          >
            <ScrollArea
              aria-label="Conversation"
              className="flex-1"
              contentClassName="grid gap-3 p-4"
            >
              <p>Is the microscope for the second floor ordered?</p>
              <p>Yes, it comes on Monday.</p>
            </ScrollArea>
            <div className="shrink-0 border-t border-line bg-surface p-3">
              <TextInput aria-label="Message" placeholder="Write a message" />
            </div>
          </SidePanel>
        </>
      }
    >
      {children(page)}
    </AppShell>
  );
}
const Orders = ({ count = 6 }: { count?: number }) => (
  <>
    {Array.from({ length: count }, (_, at) => `Room ${at + 1}`).map((name) => (
      <Panel key={name} title={name} flush>
        <ItemList>
          <ItemRow under="Cedar Lab" action={<Button size="small">Order</Button>}>
            Microscopes
          </ItemRow>
          <ItemRow under="Hill School" action={<Button size="small">Order</Button>}>
            Chemistry set
          </ItemRow>
        </ItemList>
      </Panel>
    ))}
  </>
);
const History = ({ count = 3 }: { count?: number }) => (
  <Panel title="History">
    <ActivityList>
      {Array.from({ length: count }, (_, at) => count - at).map((day) => (
        <ActivityItem key={day} under={`Salma, ${day} June`}>
          changed
        </ActivityItem>
      ))}
    </ActivityList>
  </Panel>
);
const Record = ({ page }: { page: string }) => {
  const [editing, setEditing] = useState(false);
  return (
    <>
      <PageHeader title={page} after="OFF-2026-0001" badge={<Badge tone="info">Sent</Badge>}>
        <Button variant="primary" onClick={() => setEditing(true)}>
          Edit
        </Button>
      </PageHeader>
      <RecordBar aria-label="About it" after="OFF-2026-0001">
        <RecordFact name="Customer">Cedar Lab</RecordFact>
        <RecordFact name="City">Beirut</RecordFact>
      </RecordBar>
      <Split aside={<History />}>
        <Orders />
      </Split>
      <Drawer open={editing} onOpenChange={setEditing} title="Edit">
        <DrawerBody>
          <FieldGroup>
            <FormControl label="Reference">
              <TextInput />
            </FormControl>
          </FieldGroup>
        </DrawerBody>
      </Drawer>
    </>
  );
};

/** Menu, page and a panel beside it. Narrow, the menu is a bar and the panel covers the page. */
export const WholeApp: Story = {
  render: () => <App>{(page) => <Record key={page} page={page} />}</App>,
};
/** On a wide window the page stays in use beside it. */
export const PanelOpen: Story = {
  render: () => <App panelOpen>{(page) => <Record key={page} page={page} />}</App>,
};
/** A drawer lies over the page, and the menu and the panel stay in use. */
export const WithADrawer: Story = {
  render: () => <App panelOpen>{(page) => <Record key={page} page={page} />}</App>,
};
/** `SplitPage`: the header and the figures stay, and each side scrolls by itself. */
export const SidesThatScroll: Story = {
  render: () => (
    <App>
      {(page) => (
        <SplitPage
          top={
            <>
              <PageHeader title={page} />
              <Stack>
                <StatGroup>
                  <Stat name="Open" value="12" />
                  <Stat name="Late" value="2" />
                </StatGroup>
              </Stack>
            </>
          }
          aside={<History count={30} />}
        >
          <Orders count={12} />
        </SplitPage>
      )}
    </App>
  ),
};
/** A message takes the height that is left, and stands in the middle of it. */
export const NothingHere: Story = {
  render: () => (
    <App>
      {(page) => (
        <>
          <PageHeader title={page} />
          <PageMessage
            level={2}
            title="There is no page here"
            actions={<Button variant="primary">Go to Today</Button>}
          >
            The address may be mistyped, or the page has moved.
          </PageMessage>
        </>
      )}
    </App>
  ),
};
