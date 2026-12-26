# @lisa-ui/theme

Colours, type, shadows and motion for Tailwind CSS 4, in light and dark. CSS only.

```sh
pnpm add @lisa-ui/theme tailwindcss
```

```css
@import "tailwindcss";
@import "@lisa-ui/theme/fonts.css"; /* or bring your own */
@import "@lisa-ui/theme/theme.css";
```

`dark` on `<html>` switches to dark. For another theme, import it as well and name it on `<html>`:

```css
@import "@lisa-ui/theme/themes/slate.css";
```

```html
<html data-theme="slate" class="dark">
```

| Greys                      | Themes                                                 |
| -------------------------- | ------------------------------------------------------ |
| With blue                  | `slate`, `royal`, `orange`                             |
| Neutral, or nearly         | `graphite`, `lagoon`, `yellow`, `red`, `blue`, `green` |
| With a colour of their own | `emerald`, `purple`, `rose`, `hacker`                  |

To keep the greys of a theme and have a bright colour for buttons and links, add a brand: `blue`, `emerald`, `green`, `orange`, `purple`, `red`, `rose`, `royal`, `teal` or `yellow`.

```css
@import "@lisa-ui/theme/themes/graphite.css";
@import "@lisa-ui/theme/brands/blue.css";
```

```html
<html data-theme="graphite" data-brand="blue">
```

`palettes/bright.css` has these colours by name, such as `--blue-500` and `--rose-400`.

Any colour can be your own:

```css
:root {
  --primary: #00707a;
}
```

For a theme that is all yours, import `base.css` instead of `theme.css` and set the colours that `themes/slate.css` sets.

[Everything about lisa-ui](https://github.com/meeshh/lisa-ui)
