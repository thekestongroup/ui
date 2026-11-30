# BarChart

> Amounts compared across a few categories or days, as columns, with the numbers as a table.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Data/BarChart

## When to use

- Counts per day, week or group: sign-ins per day, applications per year group.
- The parts of each total (stacked), or two or three series side by side.

## When not to use

- One number: StatTile. Change over a long time: LineChart. Many categories with long names: a Table.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| label | string | — | Required. What it shows; the table's caption. |
| data | ChartPoint[] | — | `label`, `fullLabel`, `values` by series key. |
| series | ChartSeries[] | — | `key`, `label`, `color` (1–8; default its place). |
| stacked | boolean | true | Stack the series, or side by side. |
| categoryLabel | string | Category | The table's first heading. |
| height | number | 160 | Plot height in px. |
| format | (n) => string | whole numbers | Axis, tooltip and table. |

## Accessibility

- The plot is hidden from screen readers; a table with the same numbers is always there for them, and "Show as table" shows it to everyone (the tooltip is hover-only).
- Colours come from the chart palette, checked for colour-blind separation in both modes. Never colour alone: the legend and table name every series.
- Columns are at most 24px wide with 4px rounded tops; stacked parts are 2px apart.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `BarChart.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
