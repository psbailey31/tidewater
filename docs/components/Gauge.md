# Gauge

A half-circle dial for one value against a limit.

**Use something else:** Meter takes less room and is easier to compare in a list.

## Example

```tsx
import { Gauge } from "@psbailey/tidewater";

export function GaugeExample() {
  return (
    <div className="row" style={{ gap: 28 }}>
      <Gauge value={62} label="NetSuite quota" warnAt={80} badAt={95} />
      <Gauge value={94} label="Stripe quota" warnAt={80} badAt={90} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `value` (required) | `number` | – | Current value (controlled). |
| `badAt` | `number` | – | Turns red at this value. |
| `format` | `((v: number) => string)` | `(v: number) => `${Math.round(v)}%`` |  |
| `max` | `number` | `100` | Highest allowed value. |
| `size` | `number` | `180` | Size of the component. |
| `warnAt` | `number` | – | Turns amber at this value. |

## Keyboard and accessibility

- role="meter" with aria-valuetext.
