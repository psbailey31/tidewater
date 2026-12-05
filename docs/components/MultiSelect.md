# MultiSelect

Pick several options. Selections appear as removable tags.

## Example

```tsx
import { useState } from "react";
import { Field, MultiSelect } from "@psbailey/tidewater";
import type { Option } from "@psbailey/tidewater";

export function MultiSelectExample() {
  const apps: Option[] = ["Stripe", "NetSuite", "Slack", "Okta"].map((a) => ({ value: a.toLowerCase(), label: a }));
  const [picked, setPicked] = useState<string[]>(["stripe"]);
  return <Field label="Apps">{() => <MultiSelect label="Apps" options={apps} value={picked} onChange={setPicked} max={3} />}</Field>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: T[]) => void` | – | Called with the new value. |
| `options` (required) | `Option<T>[]` | – | The choices to offer. |
| `value` (required) | `T[]` | – | Current value (controlled). |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `max` | `number` | – | Disables further options once this many are picked. |
| `placeholder` | `string` | – | Text shown while empty. |

## Keyboard and accessibility

- Enter toggles the highlighted option. Backspace in an empty field removes the last tag.
