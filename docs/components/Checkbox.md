# Checkbox

On/off choice with a label and optional description. Forwards its ref to the input.

**Use something else:** Switch for settings that apply immediately. Checkbox for choices submitted with a form.

## Example

```tsx
import { useState } from "react";
import { Checkbox } from "@psbailey/tidewater";

export function CheckboxExample() {
  const [on, setOn] = useState(true);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Checkbox label="Retry failed runs" description="Up to 3 times, 5 minutes apart" checked={on} onChange={(e) => setOn(e.target.checked)} />
      <Checkbox label="Ask before posting" disabled />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `ReactNode` | – | Accessible name. |
| `description` | `string` | – | Second line under the label. |
| `indeterminate` | `boolean` | – | Shows a dash, for a parent whose children are partly selected. |
