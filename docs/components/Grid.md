# Grid

A CSS grid with a fixed column count or as many columns as fit.

## Example

```tsx
import { Grid, StatTile } from "@psbailey/tidewater";

export function GridExample() {
  return (
    <Grid minChildWidth={160} gap={3}>
      <StatTile label="Waiting" value="41" /><StatTile label="Oldest" value="22 min" />
      <StatTile label="Next try" value="11:05" /><StatTile label="Blocked by" value="Stripe" />
    </Grid>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `ElementType` | `div` |  |
| `className` | `string` | – | Extra class names. |
| `columns` | `string \| number` | – | Number of equal columns, or any grid-template-columns value. |
| `gap` | `Space` | `4` |  |
| `minChildWidth` | `number` | – | Fits as many columns of at least this width as the space allows. |
| `style` | `CSSProperties` | – | Inline styles for the wrapper. |
