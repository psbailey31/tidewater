# PageTitle

The heading block of a page: breadcrumb, title, subtitle and actions.

## Example

```tsx
import { Button, PageTitle } from "@psbailey/tidewater";

export function PageTitleExample() {
  return (
    <PageTitle crumbs={["Workflows", "Finance"]} title="Invoice reconciliation" subtitle="stripe → netsuite · owner Dana Kim"
      actions={<><Button>Edit</Button><Button variant="primary">Run now</Button></>} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `string` | – | Heading text. |
| `actions` | `ReactNode` | – | Buttons, usually on the right. |
| `crumbs` | `string[]` | – | Path shown above the title. |
| `subtitle` | `string` | – | Secondary line under the title. |
