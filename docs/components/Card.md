# Card

A panel grouping related content.

**Use it for:** outline (default) for most panels, filled for secondary groups, raised only for panels that float over others.

**Use something else:** Avoid cards inside cards. Use spacing and a heading instead.

## Example

```tsx
import { Button, Card } from "@psbailey/tidewater";

export function CardExample() {
  return (
    <Card title="Invoice reconciliation" subtitle="stripe → netsuite" actions={<Button size="sm" variant="ghost">Edit</Button>}
      footer={<Button size="sm" variant="primary">Run now</Button>}>
      Runs every weekday at 09:40.
    </Card>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` | `ReactNode` | – | Buttons, usually on the right. |
| `footer` | `ReactNode` | – | Content pinned to the bottom. |
| `interactive` | `boolean` | – | Makes the whole card focusable and clickable, with a hover state. |
| `padding` | `"none" \| "sm" \| "md"` | `md` | none for tables that should run edge to edge. |
| `subtitle` | `ReactNode` | – | Secondary line under the title. |
| `title` | `ReactNode` | – | Heading text. |
| `variant` | `"outline" \| "filled" \| "raised"` | `default` | outline, filled or raised. |
