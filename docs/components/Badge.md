# Badge

A short label with an optional tone.

**Use it for:** Counts and real states. Use sparingly, a badge on every row stops meaning anything.

**Use something else:** StatusChip for run or workflow state.

## Example

```tsx
import { Badge } from "@psbailey/tidewater";

export function BadgeExample() {
  return (
    <div className="row">
      <Badge>Draft</Badge>
      <Badge tone="ok">Healthy</Badge>
      <Badge tone="bad">2 failed</Badge>
      <Badge tone="accent" variant="outline">Beta</Badge>
      <Badge tone="ok" dot>Live</Badge>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` | – | Extra class names. |
| `dot` | `boolean` | `false` | Only for live state, like Live or Online. |
| `tone` | `Tone` | `neutral` | ok, warn, bad and accent carry meaning. neutral is the default. |
| `variant` | `"soft" \| "outline"` | `default` | Visual style. |
