# ToggleGroup

Several independent on/off buttons.

**Use it for:** Filters that combine: Failed + Slow + Mine.

**Use something else:** Segmented when only one option can be on.

## Example

```tsx
import { useState } from "react";
import { ToggleGroup } from "@psbailey/tidewater";

export function ToggleGroupExample() {
  const [show, setShow] = useState<string[]>(["failed"]);
  return (
    <ToggleGroup label="Show" value={show} onChange={setShow} items={[
      { id: "failed", label: "Failed", icon: "error" }, { id: "slow", label: "Slow", icon: "clock" }, { id: "mine", label: "Mine", icon: "user" },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ id: T; label: ReactNode; icon?: "key" \| "search" \| "send" \| "link" \| "list" \| "menu" \| "table" \| "copy" \| "sort" \| "map" \| "filter" \| "check" \| "x" \| "plus" \| "minus" \| "refresh" \| ... 129 more ... \| undefined; disabled?: boolean \| undefined; }[]` | – | The entries to show. |
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: T[]) => void` | – | Called with the new value. |
| `value` (required) | `T[]` | – | Current value (controlled). |

## Keyboard and accessibility

- Each button uses aria-pressed.
