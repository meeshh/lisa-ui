# lisa-ui

Accessible React components, a Tailwind CSS 4 theme and small utilities.

| Package           | What it is                                                                      |
| ----------------- | ------------------------------------------------------------------------------- |
| `@lisa/theme`     | Colours, type, shadows and motion, in light and dark. CSS only.                 |
| `@lisa/ui`        | React components on [Base UI](https://base-ui.com).                             |
| `@lisa/datagrid`  | Parts for lists of records. Bring your own table logic, such as TanStack Table. |
| `@lisa/datasheet` | A table to work in: rows in rows, pinned and resizable columns, totals.         |
| `@lisa/utils`     | Small pure functions.                                                           |

Not published yet.

## Use

```sh
pnpm add @lisa/ui @lisa/theme @base-ui/react lucide-react tailwindcss
```

In the app's stylesheet, which its own Tailwind reads:

```css
@import "tailwindcss";
@import "@lisa/theme/fonts.css"; /* or bring your own */
@import "@lisa/theme/theme.css";
@import "@lisa/ui/styles.css";

/* Your own colours, if you like. */
:root {
  --primary: #00707a;
}
```

`dark` on `<html>` switches to dark. For another theme, import it as well and name it on `<html>`:

```css
@import "@lisa/theme/themes/slate.css"; /* or graphite, hacker */
```

```html
<html data-theme="slate" class="dark">
```

```tsx
import { Button } from "@lisa/ui/button";
import { FormControl } from "@lisa/ui/form-control";
import { TextInput } from "@lisa/ui/text-input";

<FormControl label="Name" helperText="As it is on the invoice.">
  <TextInput value={name} onChange={(event) => setName(event.target.value)} />
</FormControl>
<Button variant="primary">Save</Button>
<Button nativeButton={false} render={<Link to="/offers" />}>Offers</Button>
```

## Work on it

```sh
pnpm install
pnpm --filter @lisa/storybook exec playwright install --only-shell chromium # once, for the tests
pnpm dev   # Storybook on http://localhost:6006
```

In Lisa, "Start dev server" in the row of this project starts the same Storybook, and links to it.

How things are done is in `CLAUDE.md` and `.claude/`.

MIT
