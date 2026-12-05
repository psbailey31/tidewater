# Menu

A list of actions opened from any trigger.

## Example

```tsx
import { Button, Icon, Menu, useToast } from "@psbailey/tidewater";

export function MenuExample() {
  const toast = useToast();
  return (
    <Menu align="start" trigger={(p) => <Button {...p} iconRight={<Icon name="chevron-down" />}>Actions</Button>} items={[
      { label: "Run now", icon: <Icon name="play" />, shortcut: "R", onSelect: () => toast("Run started") },
      { label: "Duplicate", icon: <Icon name="copy" />, onSelect: () => toast("Duplicated") },
      { type: "divider" },
      { label: "Delete", icon: <Icon name="trash" />, danger: true, onSelect: () => toast("Deleted") },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `MenuItem[]` | – | Actions, { type: "divider" } and { type: "label", label }. |
| `trigger` (required) | `(p: TriggerProps) => ReactNode` | – | (props) => element. Spread props onto your button. |
| `align` | `"start" \| "end"` | `start` | Which edge the panel lines up with. |

## Keyboard and accessibility

- Focus moves into the menu. Arrows, Home and End move. Esc closes and returns focus to the trigger. Tab closes.
