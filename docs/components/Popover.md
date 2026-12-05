# Popover

A small panel anchored to a trigger, for filters and quick settings.

## Example

```tsx
import { Button, Checkbox, Filter, Icon, Popover } from "@psbailey/tidewater";

export function PopoverExample() {
  return (
    <Popover title="Filter runs" trigger={(p) => <Button {...p} icon={<Icon name="filter" />}>Filters</Button>}>
      <div style={{ display: "grid", gap: 10 }}>
        <Checkbox label="Only failed" />
        <Checkbox label="Only mine" defaultChecked />
      </div>
    </Popover>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `trigger` (required) | `(p: TriggerProps) => ReactNode` | – | (props) => element. Spread props onto your button. |
| `align` | `"start" \| "end"` | `start` | Which edge the panel lines up with. |
| `title` | `string` | – | Heading text. |

## Keyboard and accessibility

- Focus is kept inside while open. Esc closes.
