# BottomTabs

Phone navigation along the bottom edge.

**Use it for:** 3 to 5 destinations people switch between often.

## Example

```tsx
import { useState } from "react";
import { BottomTabs } from "@psbailey/tidewater";

export function BottomTabsExample() {
  const [tab, setTab] = useState<"home" | "approvals" | "runs">("home");
  return (
    <div style={{ maxWidth: 390 }}>
      <BottomTabs value={tab} onChange={setTab} items={[
        { id: "home", label: "Overview", icon: "overview" },
        { id: "approvals", label: "Approvals", icon: "approvals", badge: 3 },
        { id: "runs", label: "Runs", icon: "history" },
      ]} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ id: T; label: string; icon: "key" \| "search" \| "send" \| "link" \| "list" \| "menu" \| "table" \| "copy" \| "sort" \| "map" \| "filter" \| "check" \| "x" \| "plus" \| "minus" \| "refresh" \| "edit" \| ... 127 more ... \| "error"; badge?: number \| undefined; }[]` | – | { id, label, icon, badge? }[] |
| `onChange` (required) | `(v: T) => void` | – | Called with the new value. |
| `value` (required) | `string` | – | Current value (controlled). |

## Keyboard and accessibility

- A nav landmark. The current tab has aria-current="page".
