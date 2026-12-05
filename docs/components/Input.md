# Input

Single-line text field. Accepts every native input attribute and forwards its ref.

**Use it for:** Always inside a Field, which supplies the label, hint and error.

**Use something else:** Textarea for several lines, NumberInput for numbers, SearchInput for search, Combobox to pick from a list.

## Example

```tsx
import { useState } from "react";
import { Field, Input } from "@psbailey/tidewater";

export function InputExample() {
  const [name, setName] = useState("");
  return (
    <Field label="Workflow name" required hint="Shown in runs and alerts" error={name.length > 40 ? "Keep it under 40 characters" : undefined}>
      {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder="Invoice reconciliation" />}
    </Field>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `invalid` | `boolean` | – | Red border and aria-invalid. |

## Keyboard and accessibility

- invalid sets aria-invalid. Field links the error message.
