# Field

Label, control, hint and error for one form control.

**Use it for:** Wrap every form control. The child is a function that receives the generated id.

## Example

```tsx
import { Field, Input } from "@psbailey/tidewater";

export function FieldExample() {
  return (
    <Field label="Owner email" error="Enter a work email address">
      {(id) => <Input id={id} type="email" defaultValue="dana@" invalid />}
    </Field>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `error` | `string` | – | Replaces the hint and turns the field red. |
| `hint` | `string` | – | Help text under the control. |
| `required` | `boolean` | – | Adds a red asterisk to the label. |

## Keyboard and accessibility

- The label's htmlFor points at the id you pass to the control.
- Errors use role="alert" so they are announced.
