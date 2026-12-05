# TimeInput

Time field with a list every few minutes. Type a time freely or pick one.

## Example

```tsx
import { useState } from "react";
import { Field, TimeInput } from "@psbailey/tidewater";

export function TimeInputExample() {
  const [at, setAt] = useState<string | null>("09:40");
  return <Field label="Run at" hint="Type 930, 9:30 or 2pm">{() => <TimeInput label="Run at" value={at} onChange={setAt} step={15} />}</Field>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: string \| null) => void` | – | Called with the new value. |
| `value` (required) | `string \| null` | – | "HH:MM" in 24-hour time, or null. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `invalid` | `boolean` | – | Red border and aria-invalid. |
| `max` | `string` | – | Latest listed time, "HH:MM". |
| `min` | `string` | – | Earliest listed time, "HH:MM". |
| `placeholder` | `string` | – | Text shown while empty. |
| `step` | `number` | `15` | Minutes between listed times. |

## Hook

```ts
parseTime(text) is exported too: parseTime("2pm") === "14:00".
```

## Keyboard and accessibility

- Reads loose input on blur or Enter: 930, 9:30, 14, 2pm.
- Up and Down move through the list. Enter picks.
