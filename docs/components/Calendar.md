# Calendar

Month grid for a single date or a date range.

## Example

```tsx
import { useState } from "react";
import { Calendar } from "@psbailey/tidewater";
import type { DateRange } from "@psbailey/tidewater";

export function CalendarExample() {
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  return <Calendar range={range} onRangeChange={setRange} weekStartsOn={1} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `max` | `Date` | – | Highest allowed value. |
| `min` | `Date` | – | Lowest allowed value. |
| `onChange` | `((d: Date) => void)` | – | Called with the new value. |
| `onRangeChange` | `((r: DateRange) => void)` | – | Called with { start, end } as the range is picked. |
| `range` | `DateRange` | – | Pass range and onRangeChange for range mode. The first click sets the start, the second the end. |
| `value` | `Date \| null` | – | Current value (controlled). |
| `weekStartsOn` | `0 \| 1` | `1` | 1 for Monday (default), 0 for Sunday. |

## Keyboard and accessibility

- Arrow keys move by day and week. PageUp and PageDown change month. Enter picks.
- Each day has a full spoken label, for example "Friday, 4 December 2026".
