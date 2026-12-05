# RepeatableRows

A list of field groups the reader can add to, remove and reorder.

**Use it for:** Phone numbers, order lines, team members and other lists where the count is not fixed. You supply renderRow for one row and newRow for a blank one. The list is controlled. Adding a row moves focus into its first field, and removing one moves focus to a neighbouring row, so keyboard users do not lose their place. min and max set the limits, and the add and remove buttons disable at them. Use rowKey when rows hold their own state.

**Use something else:** DataTable for editing many similar records in a grid. Combobox with MultiSelect for choosing from a fixed list.

## Example

```tsx
import { useState } from "react";
import { Field, Input, RepeatableRows } from "@psbailey/tidewater";

export function RepeatableRowsExample() {
  type Line = { item: string; qty: number };
  const [rows, setRows] = useState<Line[]>([{ item: "Oat milk", qty: 2 }]);
  return (
    <RepeatableRows<Line> label="Order lines" rows={rows} onChange={setRows} newRow={() => ({ item: "", qty: 1 })} min={1} max={5} reorder addLabel="Add line"
      renderRow={(row, update, i) => (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: 8 }}>
          <Field label={`Item ${i + 1}`}>{(id) => <Input id={id} value={row.item} onChange={(e) => update({ item: e.target.value })} />}</Field>
          <Field label="Quantity">{(id) => <Input id={id} type="number" min={1} value={row.qty} onChange={(e) => update({ qty: Number(e.target.value) })} />}</Field>
        </div>
      )} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name of the group. |
| `newRow` (required) | `() => T` | – | Makes the blank row that the add button appends. |
| `onChange` (required) | `(rows: T[]) => void` | – | Called with the new list of rows. |
| `renderRow` (required) | `(row: T, update: (patch: Partial<T>) => void, index: number) => ReactNode` | – | Draws one row's fields. update merges changes into that row. |
| `rows` (required) | `T[]` | – | The rows (controlled). |
| `addLabel` | `string` | – | Text of the add button. |
| `empty` | `ReactNode` | – | Shown when there are no rows. |
| `max` | `number` | – | Most rows. The add button disables at this count. |
| `min` | `number` | `0` | Fewest rows. Remove buttons disable at this count. |
| `reorder` | `boolean` | – | Shows move up and move down buttons. |
| `rowKey` | `((row: T, index: number) => string)` | – | A stable key for a row. Defaults to its position. |

## Keyboard and accessibility

- The list is a group with your label, and each row is a group named Row 2 of 3.
- Every button names its row (Remove row 2), and adding or removing a row is announced.
- Move buttons are shown only when reorder is on, and the first and last are disabled at the ends.
