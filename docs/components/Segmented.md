# Segmented

One of 2 to 5 options, shown side by side, with a sliding selection.

**Use it for:** Switching a view or range: Today / 7 days / 30 days.

**Use something else:** Tabs when each option shows a different panel of content. ToggleGroup when several can be on.

## Example

```tsx
import { useState } from "react";
import { Segmented } from "@psbailey/tidewater";

export function SegmentedExample() {
  const [range, setRange] = useState<"day" | "week" | "month">("week");
  return (
    <Segmented label="Range" value={range} onChange={setRange}
      items={[{ id: "day", label: "Today" }, { id: "week", label: "7 days" }, { id: "month", label: "30 days" }]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ id: T; label: ReactNode; }[]` | – | The entries to show. |
| `onChange` (required) | `(v: T) => void` | – | Called with the new value. |
| `value` (required) | `string` | – | Current value (controlled). |
| `label` | `string` | `Options` | Accessible name. |
| `size` | `"sm" \| "md"` | `md` | Size of the component. |

## Keyboard and accessibility

- Left and Right arrows, Home and End move the selection. role="radiogroup".
