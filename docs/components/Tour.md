# Tour

A guided tour: a card that points at one element at a time and dims the page.

**Use it for:** Showing a new interface to someone for the first time. Each step names a CSS selector or a function that returns the element. A step with no target, or one that matches nothing, is shown in the middle of the page. Remember that the tour was seen, for example with useLocalStorage, so it does not start again.

**Use something else:** Tooltip for one hint. Checklist for a to-do list of setup tasks.

## Example

```tsx
import { useState } from "react";
import { Button, Input, Tour, useLocalStorage } from "@psbailey/tidewater";
import type { TourStep } from "@psbailey/tidewater";

export function TourExample() {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useLocalStorage("tour-demo-seen", false);
  const steps: TourStep[] = [
    { target: "#tour-search", title: "Search everything", body: "Find an order, a customer or a report from one place." },
    { target: "#tour-new", title: "Create something", body: "New orders, invoices and reports start here.", placement: "top" },
    { title: "That is it", body: "You can run this tour again from the Help menu." },
  ];
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <Input id="tour-search" aria-label="Search" placeholder="Search…" style={{ maxWidth: 220 }} />
        <Button id="tour-new" variant="primary">New order</Button>
        <Button onClick={() => setOpen(true)}>{seen ? "Replay the tour" : "Start the tour"}</Button>
      </div>
      <Tour steps={steps} open={open} onClose={() => { setOpen(false); setSeen(true); }} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onClose` (required) | `(reason: "finish" \| "skip") => void` | – | Called with “finish” or “skip”. |
| `open` (required) | `boolean` | – | Whether the tour is showing. |
| `steps` (required) | `TourStep[]` | – | The stops: target, title, body, placement. |
| `onStepChange` | `((step: number) => void)` | – | Called when Back or Next changes the step. |
| `step` | `number` | – | Controls the current step (0-based). |

## Keyboard and accessibility

- The card is a modal dialog: focus moves into it, Tab stays inside, and Esc skips the tour. Focus returns to where it was when the tour closes. Each step's title is read out as it appears.
- The dimming and highlight are decoration. Everything a step says is in the card's text.
