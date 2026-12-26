# @lisa-ui/react

Accessible React components on [Base UI](https://base-ui.com) and Tailwind CSS 4: buttons, forms, dialogs, drawers, menus, tabs, a command palette and more.

```sh
pnpm add @lisa-ui/react @lisa-ui/theme @base-ui/react lucide-react tailwindcss
```

`DateInput` and `Calendar` also need `@daypicker/react`.

```css
@import "tailwindcss";
@import "@lisa-ui/theme/fonts.css"; /* or bring your own */
@import "@lisa-ui/theme/theme.css";
@import "@lisa-ui/react/styles.css";
```

Each component has its own import, so an app only loads what it uses:

```tsx
import { Button } from "@lisa-ui/react/button";
import { FormControl } from "@lisa-ui/react/form-control";
import { TextInput } from "@lisa-ui/react/text-input";

<FormControl label="Name" helperText="As it is on the invoice.">
  <TextInput value={name} onChange={(event) => setName(event.target.value)} />
</FormControl>
<Button variant="primary">Save</Button>
```

What floats over the page can go in layers of your own. Set those you need; the others keep their place:

```css
:root {
  --layer-drawer: 500;
  --layer-dialog: 600;
  --layer-palette: 700;
  --layer-popup: 750; /* menus, lists and popovers, which open in a dialog too */
  --layer-toast: 800;
  --layer-tooltip: 900;
}
```

Data, routing and form state stay in the app. A button can be the link of your router: `<Button nativeButton={false} render={<Link to="/offers" />}>`.

The frame of an app is there as well: a menu, the page, and a panel beside it.

```tsx
import { AppMenu, AppMenuGroup, AppMenuItem } from "@lisa-ui/react/app-menu";
import { AppShell } from "@lisa-ui/react/app-shell";
import { SidePanel } from "@lisa-ui/react/side-panel";

<AppShell
  menu={
    <AppMenu brand="Cedar Lab" open={menuOpen} onOpenChange={setMenuOpen}>
      <AppMenuGroup name="Work">
        <AppMenuItem icon={<Users aria-hidden />} render={<Link to="/customers" />}>
          Customers
        </AppMenuItem>
      </AppMenuGroup>
    </AppMenu>
  }
  panel={
    <SidePanel open={panelOpen} onOpenChange={setPanelOpen} title="Messages">
      …
    </SidePanel>
  }
>
  <Outlet />
</AppShell>;
```

[Everything about lisa-ui](https://github.com/meeshh/lisa-ui)
