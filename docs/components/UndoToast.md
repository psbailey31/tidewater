# UndoToast

Do a destructive action straight away, offer Undo in a toast, and only commit it when the toast runs out.

**Use it for:** Deleting, archiving or moving things one at a time. It is faster than a confirm dialog and just as safe.

**Use something else:** Use useConfirm for actions you can't hold back, such as payments or emails sent to customers.

## Example

```tsx
import { useState } from "react";
import { Button, useUndoToast } from "@psbailey/tidewater";

export function UndoToastExample() {
  const undoable = useUndoToast();
  const [rows, setRows] = useState(["Nightly sync", "Invoice export", "Lead scoring"]);
  const [log, setLog] = useState<string[]>([]);
  const remove = (name: string) => {
    const at = rows.indexOf(name);
    undoable(`Deleted ${name}`, {
      apply: () => setRows((r) => r.filter((x) => x !== name)),
      undo: () => setRows((r) => [...r.slice(0, at), name, ...r.slice(at)]),
      commit: () => setLog((l) => [...l, `${name} deleted on the server`]),
    });
  };
  return (
    <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
      {rows.map((r) => (
        <div key={r} className="row" style={{ justifyContent: "space-between" }}>
          <span>{r}</span><Button size="sm" variant="ghost" onClick={() => remove(r)}>Delete</Button>
        </div>
      ))}
      {log.map((l) => <span key={l} className="tw-sub">{l}</span>)}
    </div>
  );
}
```

## Hook

```ts
const undoable = useUndoToast();
undoable("Deleted Nightly sync", { apply, undo, commit, duration?, description? })

apply runs now, undo runs if Undo is pressed, commit runs when the toast closes without Undo.
```

## Keyboard and accessibility

- The toast is announced, and its Undo button can be reached with the keyboard before it times out (6 s by default).
