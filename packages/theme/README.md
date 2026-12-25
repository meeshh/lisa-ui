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
@import "@lisa-ui/theme/themes/slate.css"; /* or graphite, hacker */
```

```html
<html data-theme="slate" class="dark">
```

Any colour can be your own:

```css
:root {
  --primary: #00707a;
}
```

For a theme that is all yours, import `base.css` instead of `theme.css` and set the colours that `themes/slate.css` sets.

[Everything about lisa-ui](https://github.com/meeshh/lisa-ui)
