# IconButton

A square button holding one icon.

**Use it for:** Toolbars, table row actions, close buttons.

**Use something else:** Use Button with icon when there is room for a word. A word is clearer than a symbol.

## Example

```tsx
import { Icon, IconButton } from "@psbailey/tidewater";

export function IconButtonExample() {
  return (
    <div className="row">
      <IconButton label="Refresh"><Icon name="refresh" /></IconButton>
      <IconButton label="More actions" variant="ghost"><Icon name="more" /></IconButton>
      <IconButton label="Delete" size="sm" variant="danger"><Icon name="trash" /></IconButton>
    </div>
  );
}
```

## IconButton props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name and native tooltip. |
| `block` | `boolean` | – |  |
| `loading` | `boolean` | – |  |
| `size` | `"sm" \| "md" \| "lg"` | `md` | Size of the component. |
| `variant` | `"default" \| "primary" \| "accent" \| "soft" \| "ghost" \| "danger"` | `default` | Visual style. |

## Button props

| Prop | Type | Default | Description |
|---|---|---|---|
| `block` | `boolean` | – | Full width. |
| `icon` | `ReactNode` | – | Element before the label, usually <Icon />. |
| `iconRight` | `ReactNode` | – | Element after the label, for example a chevron. |
| `loading` | `boolean` | – | Shows a spinner, disables the button and keeps its colour. |
| `size` | `"sm" \| "md" \| "lg"` | `md` | Size of the component. |
| `variant` | `"default" \| "primary" \| "accent" \| "soft" \| "ghost" \| "danger"` | `default` | primary is ink (the strongest neutral). accent fills with the accent colour. soft is a tint. |

## Keyboard and accessibility

- label is required. It becomes aria-label and the native tooltip.
