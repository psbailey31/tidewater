# RouteFlow

Routes with animated dashes that run from the start to the end of the line.

**Use it for:** Traffic, replication and shipments, where direction matters. Set flow on a line; weight still sets its thickness.

## Example

```tsx
import { WorldMap } from "@psbailey/tidewater";

export function RouteFlowExample() {
  const DUBLIN = { lat: 53.35, lon: -6.26 }, NEW_YORK = { lat: 40.71, lon: -74.01 }, FRANKFURT = { lat: 50.11, lon: 8.68 };
  // flow animates dashes from `from` to `to`. It stands still for people who ask for reduced motion.
  return (
    <WorldMap title="Replication" lines={[
      { from: DUBLIN, to: NEW_YORK, flow: true, weight: 1.6, label: "Dublin → New York" },
      { from: DUBLIN, to: FRANKFURT, flow: true, tone: "ok", label: "Dublin → Frankfurt" },
    ]} markers={[{ ...DUBLIN, label: "Dublin" }, { ...NEW_YORK, label: "New York" }, { ...FRANKFURT, label: "Frankfurt", tone: "ok" }]} />
  );
}
```

## Hook

```ts
lines: { from, to, flow?: boolean, … }[]
```

## Keyboard and accessibility

- Motion stops when the person has asked their system for reduced motion, and the line is still drawn.
- Direction is not available to screen readers; state it in the line's label, such as "Dublin → New York".
