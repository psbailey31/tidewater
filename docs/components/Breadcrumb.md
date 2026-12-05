# Breadcrumb

Where this page sits. The last item is the current page.

## Example

```tsx
import { Breadcrumb } from "@psbailey/tidewater";

export function BreadcrumbExample() {
  return <Breadcrumb items={[{ label: "Workflows", href: "#" }, { label: "Finance", href: "#" }, { label: "Invoice recon" }]} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ label: string; href?: string \| undefined; }[]` | – | The entries to show. |

## Keyboard and accessibility

- nav landmark with aria-current="page" on the last item.
