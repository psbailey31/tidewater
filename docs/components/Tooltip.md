# Tooltip

A short hint on hover or keyboard focus.

**Use something else:** Do not put essential information in a tooltip. Touch screens cannot hover.

## Example

```tsx
import { Button, Tooltip } from "@psbailey/tidewater";

export function TooltipExample() {
  return (
    <Tooltip text="Retries every 5 minutes">
      <Button>Pause retries</Button>
    </Tooltip>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` (required) | `string` | – | Body text. |
| `side` | `"top" \| "bottom"` | `top` | top or bottom. |

## Keyboard and accessibility

- Shows on focus as well as hover. Linked with aria-describedby.
