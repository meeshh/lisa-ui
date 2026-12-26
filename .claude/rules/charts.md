---
paths:
  - "packages/charts/**"
---

# Charts

Drawn as SVG by hand: no chart library, and no scale that an app has to know.

- `BarChart` compares, `LineChart` is for what changes over time, `DonutChart` a whole of six parts at most, and `Sparkline` only shows the way it goes beside a number. Many or long names: `BarChart horizontal`.
- **`internal/frame.tsx`** has everything around the marks: axes, legend, tooltip, keys and the table. A chart gives it a `Layout`, which is where things go for a width. Text is HTML and only marks are SVG, drawn from left to right: from right to left the SVG is mirrored and the text stands by `start`. A chart's `tip` says which stretch the tooltip leaves free; the frame measures it and puts it on the side with more room, inside the plot.
- **Every value can be read without the pointer**: the arrows go through the chart and say it aloud, and the table has all of it, for screen readers always and for everybody with its button. Pressing a name in the legend leaves only that one in colour, for who can't tell the colours apart.
- **Colours** are names of `theme/base/charts.css` or tokens with a meaning. Without one, a series gets the next of `ORDER` (`internal/color.ts`), which was checked for colour blindness: don't change it by eye. An app that filters gives each its `color`, or those that stay change theirs. More than eight are "Other".
- Success, warning and danger only where it means that. Text never has the colour of a series.
- One axis, always. Bars start at zero; lines only with `area` or `fromZero`.
- Numbers are written by the app's `format`.
