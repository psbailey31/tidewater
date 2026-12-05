# Button

The standard action control.

**Use it for:** Use primary for the one main action in a view, default for the rest, ghost in toolbars and dense rows, danger for destructive actions.

**Use something else:** Use IconButton when the control is only an icon. Use a link for navigation.

## Example

```tsx
import { useState } from "react";
import { Button, Icon } from "@psbailey/tidewater";

export function ButtonExample() {
  const [saving, setSaving] = useState(false);
  const save = () => { setSaving(true); setTimeout(() => setSaving(false), 1200); };
  return (
    <div className="row">
      <Button variant="primary" loading={saving} onClick={save}>Save workflow</Button>
      <Button icon={<Icon name="plus" />}>New step</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger" size="sm">Delete</Button>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `block` | `boolean` | – | Full width. |
| `icon` | `ReactNode` | – | Element before the label, usually <Icon />. |
| `iconRight` | `ReactNode` | – | Element after the label, for example a chevron. |
| `loading` | `boolean` | – | Shows a spinner, disables the button and keeps its colour. |
| `size` | `"sm" \| "md" \| "lg"` | `md` | Size of the component. |
| `variant` | `"default" \| "primary" \| "accent" \| "soft" \| "ghost" \| "danger"` | `default` | primary is ink (the strongest neutral). accent fills with the accent colour. soft is a tint. |

## Keyboard and accessibility

- Defaults to type="button", so it never submits a form by accident. Pass type="submit" when it should.
- loading disables the button and sets aria-busy.
