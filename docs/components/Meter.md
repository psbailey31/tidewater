# Meter

A value against a range with marked thresholds, such as seats or storage.

**Use something else:** Progress for how far a task has got.

## Example

```tsx
import { Meter } from "@psbailey/tidewater";

export function MeterExample() {
  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 380 }}>
      <Meter label="Seats" value={8} max={10} warnAt={8} badAt={10} format={(v) => `${v} of 10`} />
      <Meter label="Log storage" value={4.2} max={20} warnAt={15} badAt={19} format={(v) => `${v} GB of 20 GB`} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `value` (required) | `number` | – | Current value (controlled). |
| `badAt` | `number` | – | Turns red and marks the bar at this value. |
| `format` | `((v: number) => string)` | `(v: number) => `${v} / ${max}`` |  |
| `max` | `number` | `100` | Highest allowed value. |
| `warnAt` | `number` | – | Turns amber and marks the bar at this value. |

## Keyboard and accessibility

- role="meter" with aria-valuetext from format.
