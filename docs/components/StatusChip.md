# StatusChip

Run and workflow state. Each state has its own mark shape as well as colour.

## Example

```tsx
import { StatusChip } from "@psbailey/tidewater";

export function StatusChipExample() {
  return (
    <div className="row">
      <StatusChip status="running" />
      <StatusChip status="failed" label="Failed at step 3" />
      <StatusChip status="waiting" />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` (required) | `Status` | – | running, queued, done, failed, paused, waiting or scheduled. |
| `label` | `string` | – | Overrides the default text. |

## Keyboard and accessibility

- The label is always visible text, so state never depends on colour alone.
