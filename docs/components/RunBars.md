# RunBars

A compact history of recent runs. Failed and slow runs are shorter as well as coloured.

## Example

```tsx
import { RunBars } from "@psbailey/tidewater";

export function RunBarsExample() {
  // One character per run: o = ok, s = slow, f = failed, - = did not run.
  return <RunBars runs="oooooooooooooooosffos-oo" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `runs` (required) | `string` | – | One character per run: o ok, s slow, f failed, - did not run. |
