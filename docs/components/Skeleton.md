# Skeleton

A placeholder block in the shape of content that is loading.

## Example

```tsx
import { Skeleton } from "@psbailey/tidewater";

export function SkeletonExample() {
  return (
    <div className="row" style={{ alignItems: "flex-start" }}>
      <Skeleton width={28} height={28} round />
      <div style={{ flex: 1, display: "grid", gap: 6 }}><Skeleton width="60%" /><Skeleton width="35%" height={10} /></div>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `height` | `number` | `12` | Pixels. |
| `round` | `boolean` | – | Fully rounded, for avatar placeholders. |
| `width` | `string \| number` | `100%` | Pixels or any CSS length. |

## Keyboard and accessibility

- Hidden from screen readers. Announce loading elsewhere if it matters.
