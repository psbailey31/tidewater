# Tabs

Switch between panels of related content.

**Use something else:** Segmented to change how one view is filtered or ranged.

## Example

```tsx
import { useState } from "react";
import { Tabs } from "@psbailey/tidewater";

export function TabsExample() {
  const [tab, setTab] = useState<"active" | "paused" | "drafts">("active");
  return (
    <div>
      <Tabs label="Workflow status" value={tab} onChange={setTab} items={[
        { id: "active", label: "Active", count: 18 }, { id: "paused", label: "Paused", count: 4 }, { id: "drafts", label: "Drafts", count: 2 },
      ]} />
      <p className="tw-sub">Showing {tab} workflows.</p>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `TabItem<T>[]` | – | { id, label, count?, disabled? }[] |
| `onChange` (required) | `(v: T) => void` | – | Called with the new value. |
| `value` (required) | `string` | – | Current value (controlled). |
| `label` | `string` | `Tabs` | Accessible name. |

## Keyboard and accessibility

- Left and Right arrows, Home and End move between tabs (roving tabindex).
