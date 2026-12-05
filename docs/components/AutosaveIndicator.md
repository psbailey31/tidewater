# AutosaveIndicator

A status line for a form that saves itself: unsaved, saving, saved at a time, or failed with a retry.

**Use it for:** Drafts, settings pages and editors that save without a button. Pair it with useAutosave(value, save, { delay }), which waits until the value stops changing, saves once, and saves again if the value changed during the save. A rejected save sets the error status and retry() tries again. The first value is treated as already saved. You can also drive status yourself.

**Use something else:** Toast for one-off confirmations after an explicit Save button.

## Example

```tsx
import { useState } from "react";
import { AutosaveIndicator, Field, Input, useAutosave } from "@psbailey/tidewater";

export function AutosaveIndicatorExample() {
  const [note, setNote] = useState("Draft notes");
  const [fail, setFail] = useState(false);
  const autosave = useAutosave(note, async () => {
    await new Promise((r) => setTimeout(r, 500));
    if (fail) throw new Error("offline");
  }, { delay: 700 });
  return (
    <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
      <Field label="Notes">{(id) => <Input id={id} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
      <AutosaveIndicator status={autosave.status} savedAt={autosave.savedAt} onRetry={autosave.retry} />
      <label className="tw-sub"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Pretend the network is down</label>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` (required) | `AutosaveStatus` | – | idle, unsaved, saving, saved or error. |
| `locale` | `string` | – | BCP 47 tag for the time. |
| `onRetry` | `(() => void)` | – | Called by the Try again button in the error state. |
| `savedAt` | `Date \| null` | – | When the last save finished, shown as a time. |

## Hook

```ts
useAutosave(value, save, { delay = 800, enabled = true }) returns { status, savedAt, flush, retry }. flush() saves now without waiting.
```

## Keyboard and accessibility

- The text sits in a polite live region, so changes are announced without taking focus.
- Each state has its own icon shape (spinner, tick, dash, cross) as well as colour.
- The retry button is a real button in the tab order.
