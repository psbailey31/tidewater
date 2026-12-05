# Icon

54 icons drawn for this kit on a 16px grid with a 1.5px stroke.

**Use it for:** Inside buttons, menus, nav items and status text. Icons inherit the text colour.

## Example

```tsx
import { Button, Icon } from "@psbailey/tidewater";

export function IconExample() {
  return (
    <div className="row">
      <Icon name="workflow" />
      <Icon name="approvals" size={20} />
      <Icon name="error" size={20} style={{ color: "var(--bad)" }} label="Failed" />
      <Button icon={<Icon name="download" />}>Export CSV</Button>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `enum` | – | One of the IconName values. See the Icons section of the library page. |
| `label` | `string` | – | Accessible name. Without it the icon is decorative. |
| `size` | `number` | `16` | Pixels. The stroke stays 1.5px at any size. |

## Keyboard and accessibility

- Hidden from screen readers by default. Pass label when the icon is the only content, or use IconButton.
