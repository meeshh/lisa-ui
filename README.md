# lisa-ui

Accessible React components, a Tailwind CSS 4 theme and small utilities.

| Package              | What it is                                                                        |
| -------------------- | --------------------------------------------------------------------------------- |
| `@lisa-ui/theme`     | Colours, type, shadows and motion, in light and dark. CSS only.                   |
| `@lisa-ui/react`     | React components on [Base UI](https://base-ui.com).                               |
| `@lisa-ui/datagrid`  | Parts for lists of records. Bring your own table logic, such as TanStack Table.   |
| `@lisa-ui/datasheet` | A table to work in: rows in rows, cells to type in, pinned and resizable columns. |
| `@lisa-ui/charts`    | Bar, line, area and donut charts, and sparklines.                                 |
| `@lisa-ui/chat`      | The parts of a conversation with an assistant.                                    |
| `@lisa-ui/utils`     | Small pure functions.                                                             |

## Use

```sh
pnpm add @lisa-ui/react @lisa-ui/theme @base-ui/react lucide-react tailwindcss
```

In the app's stylesheet, which its own Tailwind reads:

```css
@import "tailwindcss";
@import "@lisa-ui/theme/fonts.css"; /* or bring your own */
@import "@lisa-ui/theme/theme.css";
@import "@lisa-ui/react/styles.css";

/* Your own colours, if you like. */
:root {
  --primary: #00707a;
}
```

`dark` on `<html>` switches to dark. For another theme, import it as well and name it on `<html>`:

```css
@import "@lisa-ui/theme/themes/slate.css"; /* or graphite, hacker */
```

```html
<html data-theme="slate" class="dark">
```

```tsx
import { Button } from "@lisa-ui/react/button";
import { FormControl } from "@lisa-ui/react/form-control";
import { TextInput } from "@lisa-ui/react/text-input";

<FormControl label="Name" helperText="As it is on the invoice.">
  <TextInput value={name} onChange={(event) => setName(event.target.value)} />
</FormControl>
<Button variant="primary">Save</Button>
<Button nativeButton={false} render={<Link to="/offers" />}>Offers</Button>
```

## Work on it

```sh
pnpm install
pnpm --filter @lisa-ui/storybook exec playwright install --only-shell chromium # once, for the tests
pnpm dev   # Storybook on http://localhost:6006
```

In Lisa, "Start dev server" in the row of this project starts the same Storybook, and links to it.

How things are done is in `CLAUDE.md` and `.claude/`.

MIT
