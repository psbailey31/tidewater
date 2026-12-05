# KanbanBoard

Columns of cards that move between columns by drag or keyboard.

**Use it for:** Work that moves through stages: tasks, tickets, leads, approvals. The board is controlled: keep the columns in state and pass the new ones from onChange. A column with a limit refuses cards once it is full.

**Use something else:** SortableList for one list in a set order. DataTable when people need to sort and filter many rows.

## Example

```tsx
import { useState } from "react";
import { Badge, Card, KanbanBoard } from "@psbailey/tidewater";
import type { KanbanColumn } from "@psbailey/tidewater";

type Card = { id: string; title: string; owner: string; tag: "bug" | "feature" | "chore" };
const TAG_TONE = { bug: "bad", feature: "accent", chore: "neutral" } as const;
const day = (offset: number, hour = 0, minute = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, hour, minute);
};

export function KanbanBoardExample() {
  const [columns, setColumns] = useState<KanbanColumn<Card>[]>([
    { id: "todo", title: "To do", items: [
      { id: "c1", title: "Fix the export that drops the last row", owner: "Aoife", tag: "bug" },
      { id: "c2", title: "Saved filters for the orders table", owner: "Cian", tag: "feature" },
      { id: "c3", title: "Remove unused icons", owner: "Niamh", tag: "chore" },
    ] },
    { id: "doing", title: "In progress", limit: 2, items: [
      { id: "c4", title: "Dark mode for the invoice PDF", owner: "Oisín", tag: "feature" },
    ] },
    { id: "done", title: "Done", items: [
      { id: "c5", title: "Upgrade the build image", owner: "Saoirse", tag: "chore" },
    ] },
  ]);
  return (
    <KanbanBoard label="Sprint board" columns={columns} onChange={setColumns}
      itemKey={(c) => c.id} itemLabel={(c) => c.title}
      renderCard={(c) => (
        <div style={{ display: "grid", gap: 6 }}>
          <span>{c.title}</span>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Badge tone={TAG_TONE[c.tag]}>{c.tag}</Badge>
            <span className="tw-sub">{c.owner}</span>
          </span>
        </div>
      )} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` (required) | `KanbanColumn<T>[]` | – | The columns, each with its cards in order. |
| `itemKey` (required) | `(item: T) => string` | – | A stable unique id for a card. |
| `itemLabel` (required) | `(item: T) => string` | – | Plain-text card name, for accessible names and announcements. |
| `onChange` (required) | `(columns: KanbanColumn<T>[]) => void` | – | Called with the new columns after every move. |
| `renderCard` (required) | `(item: T) => ReactNode` | – | The card's content. |
| `empty` | `ReactNode` | – | Shown in a column with no cards. |
| `label` | `string` | `Board` | Accessible name of the board. |

## Hook

```ts
moveCard(columns, itemKey, key, { col, index }) → columns

The function the board uses. Call it from a “Move to…” menu or a keyboard shortcut of your own.
```

## Keyboard and accessibility

- Focus a card and press Space to pick it up. Arrow keys move it (up and down in a column, left and right between columns), Space drops it, Esc puts it back.
- Each step is announced in a live region, for example “Fix export moved to Done, position 2 of 3”.
- Mouse drag uses the browser's drag and drop, which does not work on touch screens. Offer a “Move to…” menu on the card if touch matters.
