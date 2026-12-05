# Checklist

A “Get started” panel with a progress bar and steps to tick off.

**Use it for:** First-run setup and onboarding. Pass onToggle to let people tick steps themselves. Leave it out when steps complete on their own, and the list becomes read-only with “done” or “to do” read out for each step. A step's action button hides once it is done.

**Use something else:** Stepper when the steps must be done in order, one per screen.

## Example

```tsx
import { useState } from "react";
import { Button, Checklist } from "@psbailey/tidewater";
import type { ChecklistItem } from "@psbailey/tidewater";

export function ChecklistExample() {
  const [items, setItems] = useState<ChecklistItem[]>([
    { id: "profile", label: "Add your company details", description: "Name, address and VAT number.", done: true },
    { id: "team", label: "Invite your team", description: "People you invite can see the dashboard.", done: false, action: <Button size="sm">Invite</Button> },
    { id: "source", label: "Connect a data source", description: "Orders, payments or a CSV file.", done: false, action: <Button size="sm">Connect</Button> },
    { id: "alert", label: "Set up one alert", done: false },
  ]);
  return (
    <Checklist title="Get started" items={items} doneMessage="You are all set. Nice work."
      onToggle={(id, done) => setItems((list) => list.map((i) => (i.id === id ? { ...i, done } : i)))} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `ChecklistItem[]` | – | The entries to show. |
| `defaultOpen` | `boolean` | `true` | Ids that start open. |
| `doneMessage` | `ReactNode` | – | Shown in place of the list when every step is done. |
| `onDismiss` | `(() => void)` | – | Adds a close button. Hide the panel yourself and remember that it was dismissed. |
| `onToggle` | `((id: string, done: boolean) => void)` | – |  |
| `title` | `ReactNode` | `Get started` | Heading text. |

## Keyboard and accessibility

- Steps are real checkboxes when onToggle is set. The progress bar has a value and a name. The panel header button says whether it expands or collapses.
