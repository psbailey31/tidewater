# EmptyState

What to show when a list or table has nothing in it.

**Use it for:** Say why it is empty and what to do next. An action button helps.

## Example

```tsx
import { Button, EmptyState } from "@psbailey/tidewater";

export function EmptyStateExample() {
  return <EmptyState title="No runs yet" hint="Runs appear here once the workflow fires." action={<Button size="sm">Run now</Button>} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `string` | – | Heading text. |
| `action` | `ReactNode` | – | Label of the action button. |
| `hint` | `ReactNode` | – | Help text. |
| `icon` | `ReactNode` | – | Icon element, usually <Icon />. |
