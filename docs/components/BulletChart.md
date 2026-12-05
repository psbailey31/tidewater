# BulletChart

One value per row against a target and shaded bands, in the space of a progress bar.

**Use it for:** KPIs and quotas where you want value, goal and a rating on one line.

**Use something else:** Use Meter for one value against a limit.

## Example

```tsx
import { BulletChart } from "@psbailey/tidewater";

export function BulletChartExample() {
  return (
    <BulletChart title="Quarter targets" rows={[
      { label: "Revenue (k€)", value: 270, target: 250, ranges: [150, 220, 300] },
      { label: "New customers", value: 68, target: 90, ranges: [50, 75, 100] },
      { label: "Uptime (%)", value: 99.93, target: 99.95, ranges: [99, 99.9, 100], max: 100 },
      { label: "Support tickets closed", value: 410, target: 400, ranges: [250, 350, 500] },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `rows` (required) | `BulletRow[]` | – | { label, value, target?, ranges?, max? }[]. ranges are the upper edges of the bands, lowest first. |
| `animate` | `boolean` | – | When values change, the bars glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` | Formats values in the readout and summary. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | `Bullet chart` | Heading text. |

## Keyboard and accessibility

- Each row can be focused and reads as a sentence: value, target and how far over or under.
- The gap to target is written as text.
- Screen readers always get a plain-English summary; the summary prop shows it as text.
