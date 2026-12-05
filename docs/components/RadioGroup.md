# RadioGroup

One choice from a short list, as a fieldset with a legend.

**Use something else:** Segmented for compact view switches. ChoiceCard when each option needs more explanation.

## Example

```tsx
import { useState } from "react";
import { RadioGroup } from "@psbailey/tidewater";

export function RadioGroupExample() {
  const [trigger, setTrigger] = useState("schedule");
  return (
    <RadioGroup name="trigger" label="How should it start?" value={trigger} onChange={setTrigger} options={[
      { value: "schedule", label: "On a schedule" },
      { value: "event", label: "When an app sends an event", description: "Stripe, NetSuite or any webhook" },
      { value: "manual", label: "By hand" },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `name` (required) | `string` | – | Form field name, or the person's name for Avatar. |
| `onChange` (required) | `(v: T) => void` | – | Called with the new value. |
| `options` (required) | `{ value: T; label: string; description?: string \| undefined; disabled?: boolean \| undefined; }[]` | – | The choices to offer. |
| `value` (required) | `string` | – | Current value (controlled). |
| `direction` | `"row" \| "column"` | `column` | row lays the options out horizontally. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |

## Keyboard and accessibility

- Arrow keys move between options (native radio behaviour).
