# LineChart

> Change over time as lines, with the numbers as a table.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Data/LineChart

## When to use

- A trend across weeks or months: applications per week, attendance by month.
- Comparing up to about four series.

## When not to use

- A few categories: BarChart. One number: StatTile. More than four lines: separate charts.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| label | string | — | Required. What it shows; the table's caption. |
| data | ChartPoint[] | — | Oldest first. |
| series | ChartSeries[] | — | One line each. |
| area | boolean | false | A 10% wash under a single line. |
| categoryLabel | string | Category |  |
| height | number | 160 |  |
| format | (n) => string | whole numbers |  |

## Accessibility

- As BarChart: the table is always there for screen readers, and "Show as table" shows it to everyone.
- Lines are 2px; the last point of each has an 8px dot with a surface-coloured ring. Hover shows a line across the chart and every value at that point.
- At most about seven labels along the bottom, so they never collide; the table has every one.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `LineChart.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
