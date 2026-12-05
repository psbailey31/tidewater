# NumberInput

Number field with minus and plus buttons.

## Example

```tsx
import { useState } from "react";
import { Field, NumberInput } from "@psbailey/tidewater";

export function NumberInputExample() {
  const [tries, setTries] = useState<number | null>(3);
  return <Field label="Retries">{() => <NumberInput aria-label="Retries" value={tries} onChange={setTries} min={0} max={10} />}</Field>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(v: number \| null) => void` | – | Called with the new value. |
| `value` (required) | `number \| null` | – | number, or null when the field is empty. |
| `invalid` | `boolean` | – | Red border and aria-invalid. |
| `unit` | `string` | – | Text after the number, for example %. |

## Keyboard and accessibility

- Up and Down arrows step. Shift steps by 10×.
- role="spinbutton" with aria-valuemin, aria-valuemax and aria-valuenow.
