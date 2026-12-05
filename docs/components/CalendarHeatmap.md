# CalendarHeatmap

One square per day, darker for higher values. Shows patterns across weeks.

## Example

```tsx
import { CalendarHeatmap } from "@psbailey/tidewater";

export function CalendarHeatmapExample() {
  const values: Record<string, number> = {};
  const d = new Date();
  for (let i = 0; i < 182; i++) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    values[key] = weekend ? (i * 7) % 3 : 4 + ((i * 13) % 9);
  }
  return <CalendarHeatmap values={values} weeks={26} label="Failed runs per day" format={(v) => `${v} failed`} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `values` (required) | `Record<string, number>` | – | Record of "YYYY-MM-DD" to a number. |
| `end` | `Date` | `new Date()` |  |
| `format` | `((v: number) => string)` | `(v: number) => `${v}`` |  |
| `label` | `string` | `Activity` | Accessible name. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `weeks` | `number` | `26` | How many weeks to show, ending this week. |

## Keyboard and accessibility

- Hovering a day shows its date and value in the line below.
