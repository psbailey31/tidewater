# CommandPalette

Search-and-run for commands. Pair it with useHotkey("k", open).

## Example

```tsx
import { useState, useCallback } from "react";
import { Button, CommandPalette, Icon, Switch, useHotkey, useToast } from "tidewater";

export function CommandPaletteExample() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  useHotkey("j", show); // Cmd/Ctrl+J here, so it does not clash with the docs page's own Cmd+K
  return (
    <>
      <Button onClick={show}>Open palette (⌘J)</Button>
      <CommandPalette open={open} onClose={() => setOpen(false)} commands={[
        { id: "new", label: "New workflow", group: "Create", hint: "N", icon: <Icon name="plus" />, run: () => toast("New workflow") },
        { id: "queue", label: "Go to live queue", group: "Go to", keywords: "runs waiting", run: () => toast("Live queue") },
        { id: "theme", label: "Switch theme", group: "Settings", icon: <Icon name="moon" />, run: () => toast("Theme switched") },
      ]} />
    </>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `commands` (required) | `Command[]` | – | { id, label, run, group?, hint?, keywords?, icon? }[] |
| `onClose` (required) | `() => void` | – | Called on Esc, outside click or the close button. |
| `open` (required) | `boolean` | – | Whether it is shown. |
| `placeholder` | `string` | `Type a command or search…` | Text shown while empty. |

## Keyboard and accessibility

- Fuzzy search: "inv rec" finds Invoice reconciliation. Arrows move, Enter runs, Esc closes.
