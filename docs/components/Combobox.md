# Combobox

Searchable single select.

**Use it for:** Long lists: people, apps, time zones.

**Use something else:** Select for short fixed lists. MultiSelect to pick several.

## Example

```tsx
import { useState } from "react";
import { Combobox, Field } from "@psbailey/tidewater";
import type { Option } from "@psbailey/tidewater";

const PEOPLE: Option[] = [
  { value: "dana", label: "Dana Kim", description: "Ops lead" },
  { value: "priya", label: "Priya Shah", description: "Finance" },
  { value: "tomas", label: "Tomás Rivera", description: "IT" },
  { value: "mia", label: "Mia Chen", description: "Left the team", disabled: true },
];

export function ComboboxExample() {
  const [owner, setOwner] = useState<string | null>(null);
  return (
    <Field label="Owner">
      {() => <Combobox label="Owner" options={PEOPLE} value={owner} onChange={setOwner} placeholder="Choose an owner" />}
    </Field>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: T \| null) => void` | – | Called with the new value. |
| `options` (required) | `Option<T>[]` | – | { value, label, description?, disabled?, icon? }[] |
| `value` (required) | `string \| null` | – | Selected option value, or null. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `emptyText` | `string` | – | Shown when nothing matches the search. |
| `invalid` | `boolean` | – | Red border and aria-invalid. |
| `limit` | `number` | `100` | Most matches listed at once, so long lists (thousands of cities) stay fast. Typing narrows them. |
| `placeholder` | `string` | – | Text shown while empty. |

## Keyboard and accessibility

- Type to filter. Up and Down move, Enter picks, Esc closes.
- Uses role="combobox" with aria-activedescendant.
