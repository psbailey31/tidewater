# RadarChart

Several measures on one shape, one spoke each, for comparing profiles.

**Use it for:** Comparing two or three things across 3 to 8 measures on the same scale, such as two releases.

**Use something else:** Use a BarChart when measures have different units or you need exact comparison.

## Example

```tsx
import { RadarChart } from "@psbailey/tidewater";

export function RadarChartExample() {
  return (
    <RadarChart title="Release 2.3 against 2.2" axes={["Speed", "Stability", "Coverage", "Security", "Docs", "Cost"]} max={10}
      series={[{ label: "2.3", data: [8, 7, 6, 9, 5, 7] }, { label: "2.2", data: [6, 8, 6, 7, 6, 5] }]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `axes` (required) | `string[]` | – | Names of the measures. |
| `series` (required) | `{ label: string; data: number[]; color?: string \| undefined; }[]` | – | { label, data, color? }[] with one value per axis. |
| `animate` | `boolean` | – | When values change, the shapes glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` | Formats values in the readout and summary. |
| `max` | `number` | – | Value at the outer ring. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | `Radar chart` | Heading text. |

## Keyboard and accessibility

- Focus the chart and use the arrow keys to move between measures. The readout lists every series.
- Series differ by line style as well as colour.
- Screen readers always get a plain-English summary; the summary prop shows it as text.
