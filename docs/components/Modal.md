# Modal

A dialog that blocks the page until the user responds.

**Use it for:** Confirming destructive actions or short forms that must finish before going on.

**Use something else:** Drawer for longer forms where the page behind still matters.

## Example

```tsx
import { useState } from "react";
import { Button, Modal } from "@psbailey/tidewater";

export function ModalExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>Delete workflow</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Delete Invoice reconciliation?" size="sm"
        description="Finished runs stay in the history. This cannot be undone."
        actions={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => setOpen(false)}>Delete</Button></>} />
    </>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onClose` (required) | `() => void` | – | Called on Esc, outside click or the close button. |
| `open` (required) | `boolean` | – | Whether it is shown. |
| `title` (required) | `string` | – | Heading text. |
| `actions` | `ReactNode` | – | Buttons, usually on the right. |
| `description` | `ReactNode` | – | Secondary text under the title. |
| `size` | `"sm" \| "md" \| "lg"` | `md` | Size of the component. |

## Keyboard and accessibility

- Focus is trapped inside and returns to the trigger on close. The page behind does not scroll. Esc closes.
