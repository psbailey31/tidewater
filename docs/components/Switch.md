# Switch

Toggle for a setting that takes effect at once.

## Example

```tsx
import { useState } from "react";
import { Switch } from "@psbailey/tidewater";

export function SwitchExample() {
  const [alerts, setAlerts] = useState(true);
  return (
    <label className="row">
      <Switch label="Failure alerts" checked={alerts} onChange={setAlerts} />
      <span>Failure alerts {alerts ? "on" : "off"}</span>
    </label>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` (required) | `boolean` | – | On or off (controlled). |
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: boolean) => void` | – | Called with the new value. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `size` | `"sm" \| "md"` | `md` | sm for dense lists. |

## Keyboard and accessibility

- role="switch" with aria-checked. label is required.
