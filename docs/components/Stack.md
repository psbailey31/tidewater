# Stack

A flex row or column with a gap. Spacing steps are 4px: gap={3} is 12px.

## Example

```tsx
import { Button, Stack } from "@psbailey/tidewater";

export function StackExample() {
  return (
    <Stack gap={2}>
      <strong>Invoice reconciliation</strong>
      <Stack direction="row" gap={2} align="center" wrap>
        <Button size="sm">Edit</Button><Button size="sm" variant="primary">Run now</Button>
      </Stack>
    </Stack>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `align` | `AlignItems` | – | Which edge the panel lines up with. |
| `as` | `ElementType` | `div` | Element to render, for example "ul" or "section". |
| `className` | `string` | – | Extra class names. |
| `direction` | `"row" \| "column"` | `column` |  |
| `gap` | `Space` | `3` |  |
| `justify` | `JustifyContent` | – |  |
| `style` | `CSSProperties` | – | Inline styles for the wrapper. |
| `wrap` | `boolean` | – |  |
