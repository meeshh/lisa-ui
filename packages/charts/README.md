# @lisa-ui/charts

Bar, line, area and donut charts and sparklines, in the colours of the theme. Drawn as SVG, without a chart library. Every value can be read with the keyboard, by a screen reader and as a table.

```sh
pnpm add @lisa-ui/charts @lisa-ui/react @lisa-ui/theme @base-ui/react lucide-react tailwindcss
```

```css
@import "tailwindcss";
@import "@lisa-ui/theme/theme.css";
@import "@lisa-ui/react/styles.css";
@import "@lisa-ui/charts/styles.css";
```

```tsx
import { BarChart } from "@lisa-ui/charts/bar-chart";

<BarChart
  aria-label="Visitors by month"
  labels={["January", "February", "March"]}
  series={[
    { key: "web", name: "Website", values: [320, 410, 380] },
    { key: "shop", name: "Shop", values: [120, 90, 160], color: "rose" },
  ]}
/>;
```

| Import                        | For                                                         |
| ----------------------------- | ----------------------------------------------------------- |
| `@lisa-ui/charts/bar-chart`   | Amounts to compare, side by side, `stacked` or `horizontal` |
| `@lisa-ui/charts/line-chart`  | What changes over time, with `area` or without              |
| `@lisa-ui/charts/donut-chart` | How a whole is divided                                      |
| `@lisa-ui/charts/sparkline`   | Which way it goes, beside a number                          |

A `color` is `blue`, `royal`, `teal`, `emerald`, `green`, `yellow`, `orange`, `red`, `rose`, `pink` or `purple`, or one of the theme's: `primary`, `secondary`, `success`, `warning`, `danger`, `neutral`. Without one, each series gets the next that can be told from those before it.

[Everything about lisa-ui](https://github.com/meeshh/lisa-ui)
