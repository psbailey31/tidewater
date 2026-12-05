# ContextMenu

A menu on right-click inside an area.

**Use something else:** Always offer the same actions somewhere visible too (a Menu button). Right-click is hidden and touch screens cannot do it.

## Example

```tsx
import { Card, ContextMenu, Icon, useToast } from "@psbailey/tidewater";

export function ContextMenuExample() {
  const toast = useToast();
  return (
    <ContextMenu items={[
      { label: "Open", icon: <Icon name="external" />, onSelect: () => toast("Open") },
      { label: "Copy run ID", icon: <Icon name="copy" />, shortcut: "⌘C", onSelect: () => toast("Copied") },
      { type: "divider" },
      { label: "Cancel run", icon: <Icon name="stop" />, danger: true, onSelect: () => toast("Cancelled") },
    ]}>
      <Card variant="filled"><span>Right-click here, or focus it and press Shift+F10.</span></Card>
    </ContextMenu>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `MenuItem[]` | – | Same items as Menu. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |

## Keyboard and accessibility

- Shift+F10 or the Menu key opens it from the keyboard. Arrows move, Esc closes.
