# Drawer

A side panel for editing details without leaving the page.

## Example

```tsx
import { useState } from "react";
import { Button, Drawer, Field, Input } from "@psbailey/tidewater";

export function DrawerExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit step</Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Pull refunds" description="Step 3 of 4"
        footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => setOpen(false)}>Save</Button></>}>
        <Field label="Step name">{(id) => <Input id={id} defaultValue="Pull refunds" />}</Field>
      </Drawer>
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
| `description` | `ReactNode` | – | Secondary text under the title. |
| `footer` | `ReactNode` | – | Content pinned to the bottom. |
| `side` | `"left" \| "right"` | `right` | left or right. |
| `width` | `number` | `420` | Pixels, capped at 92% of the viewport. |

## Keyboard and accessibility

- Same focus and scroll behaviour as Modal.
