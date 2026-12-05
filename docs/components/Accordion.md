# Accordion

Sections that expand and collapse.

## Example

```tsx
import { Accordion } from "@psbailey/tidewater";

export function AccordionExample() {
  return (
    <Accordion defaultOpen={["retry"]} items={[
      { id: "retry", title: "Retry policy", meta: "3 tries", content: "Failed steps retry 3 times, five minutes apart." },
      { id: "alerts", title: "Alerts", content: "Slack #finance-ops when a run fails." },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `AccordionItem[]` | – | The entries to show. |
| `defaultOpen` | `string[]` | `[]` | Ids that start open. |
| `multiple` | `boolean` | `false` | Allow several sections open at once. |

## Keyboard and accessibility

- Each header is a button with aria-expanded, inside a heading.
