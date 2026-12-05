# ChoiceCard

A large selectable option with a title and description.

**Use it for:** A few important choices that need a sentence each, like a trigger type in a wizard.

## Example

```tsx
import { useState } from "react";
import { ChoiceCard } from "@psbailey/tidewater";

export function ChoiceCardExample() {
  const [plan, setPlan] = useState("daily");
  return (
    <div role="radiogroup" aria-label="Schedule" style={{ display: "grid", gap: 8 }}>
      <ChoiceCard title="Every weekday" text="Runs at 09:40" selected={plan === "daily"} onSelect={() => setPlan("daily")} />
      <ChoiceCard title="On webhook" text="Runs when Stripe sends an event" selected={plan === "hook"} onSelect={() => setPlan("hook")} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onSelect` (required) | `() => void` | – | Called with the chosen id. |
| `selected` (required) | `boolean` | – | Id of the selected entry. |
| `text` (required) | `string` | – | Body text. |
| `title` (required) | `string` | – | Heading text. |

## Keyboard and accessibility

- role="radio". Wrap the group in an element with role="radiogroup" and aria-label.
