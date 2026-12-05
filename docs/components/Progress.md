# Progress

A bar showing how far something has got.

## Example

```tsx
import { Progress } from "@psbailey/tidewater";

export function ProgressExample() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Progress label="API quota" value={72} />
      <Progress label="Near limit" value={94} tone="bad" />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `number` | – | 0 to 100. |
| `label` | `string` | – | Accessible name. |
| `tone` | `"accent" \| "ok" \| "warn" \| "bad"` | `accent` | bad or warn near a limit. |
