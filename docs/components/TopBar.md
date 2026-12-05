# TopBar

The bar across the top of the content, with a title and actions.

## Example

```tsx
import { Button, TopBar } from "@psbailey/tidewater";

export function TopBarExample() {
  return <TopBar sticky={false} title="Invoice reconciliation" actions={<><Button size="sm">Edit</Button><Button size="sm" variant="primary">Run now</Button></>} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` | `ReactNode` | – | Buttons, usually on the right. |
| `left` | `ReactNode` | – | Content before the title, such as a back button. |
| `sticky` | `boolean` | `true` | Stays at the top while scrolling. |
| `title` | `ReactNode` | – | Heading text. |
