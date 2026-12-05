# Textarea

Multi-line text field. Forwards its ref.

**Use it for:** Notes, descriptions, messages.

## Example

```tsx
import { Field, Textarea } from "@psbailey/tidewater";

export function TextareaExample() {
  return <Field label="Notes">{(id) => <Textarea id={id} rows={3} placeholder="Why this workflow exists" />}</Field>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `invalid` | `boolean` | – | Red border and aria-invalid. |
