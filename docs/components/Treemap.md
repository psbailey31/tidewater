# Treemap

Rectangles sized by value, packed into one block, so the few biggest items stand out.

**Use it for:** What makes up a total: cost per service, storage per team. Keep it to about 30 items.

**Use something else:** Use Donut for 5 or fewer parts, BarChart for exact comparison.

## Example

```tsx
import { Treemap } from "@psbailey/tidewater";

export function TreemapExample() {
  return (
    <Treemap title="Cloud cost by service" format={(v) => `€${v.toLocaleString()}`} items={[
      { label: "Compute", value: 5200, group: "Platform" }, { label: "Database", value: 3400, group: "Platform" },
      { label: "Storage", value: 1900, group: "Platform" }, { label: "CDN", value: 900, group: "Edge" },
      { label: "DNS", value: 120, group: "Edge" }, { label: "Logging", value: 1500, group: "Tooling" },
      { label: "Monitoring", value: 1100, group: "Tooling" }, { label: "CI", value: 760, group: "Tooling" }, { label: "Email", value: 310, group: "Edge" },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ label: string; value: number; group?: string \| undefined; }[]` | – | { label, value, group? }[]. Non-positive values are left out. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` | Formats values in the readout and summary. |
| `height` | `number` | `260` | Height in pixels, default 260. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | `Treemap` | Heading text. |

## Keyboard and accessibility

- Tiles are focusable and read as a sentence with value and share.
- Small tiles show no text; hover or focus them to read it below the chart.
- Screen readers always get a plain-English summary; the summary prop shows it as text. It gives the top-3 share and the largest group.
