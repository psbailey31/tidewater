# SortableList

A list people put in order by dragging rows or with the keyboard.

**Use it for:** Priorities, pinned items, steps in a flow, anything where the order is the point. Controlled: pass items and onChange.

**Use something else:** KanbanBoard when items also move between groups.

## Example

```tsx
import { useState } from "react";
import { SortableList } from "@psbailey/tidewater";

export function SortableListExample() {
  const [items, setItems] = useState([
    { id: "a", name: "Payments outage runbook", note: "Updated Tuesday" },
    { id: "b", name: "Onboarding checklist", note: "Updated last week" },
    { id: "c", name: "Quarter-end close", note: "Updated today" },
    { id: "d", name: "Vendor review", note: "Updated in March" },
  ]);
  return (
    <div style={{ maxWidth: 420 }}>
      <SortableList label="Pinned pages" items={items} onChange={setItems}
        itemKey={(i) => i.id} itemLabel={(i) => i.name}
        renderItem={(i, index) => (
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span>{index + 1}. {i.name}</span>
            <span className="tw-sub">{i.note}</span>
          </div>
        )} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `itemKey` (required) | `(item: T) => string` | – | A stable unique id for an item. |
| `itemLabel` (required) | `(item: T) => string` | – | Plain-text name of an item, for the grip's accessible name and for announcements. |
| `items` (required) | `T[]` | – | The entries to show. |
| `onChange` (required) | `(items: T[]) => void` | – | Called with the new value. |
| `renderItem` (required) | `(item: T, index: number) => ReactNode` | – | The row's content. The grip is added for you. |
| `className` | `string` | – | Extra class names. |
| `label` | `string` | `List` | Accessible name of the list. |

## Hook

```ts
reorderList(list, from, to) → list

A copy of the list with one item moved. Use it in your own handlers.
```

## Keyboard and accessibility

- Each row has a grip. Focus it, press Space to pick the row up, use the up and down arrows to move it, Space to drop, Esc to cancel. Moves are announced.
