# StatTile

One number with a label and context line.

**Use it for:** A row of 3 to 5 key numbers. Wrap them in an element with class tiles.

## Example

```tsx
import { StatTile } from "@psbailey/tidewater";

export function StatTileExample() {
  return (
    <div className="tiles">
      <StatTile label="Waiting" value="41" sub="runs in the queue" />
      <StatTile label="Oldest" value="22 min" sub="R-8837 since 10:40" />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `value` (required) | `string` | – | Current value (controlled). |
| `sub` | `string` | – | Context line under the value. |
