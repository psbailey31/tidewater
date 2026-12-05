# Avatar

A person's initials or photo. AvatarGroup stacks several with a +N count.

## Example

```tsx
import { Avatar, AvatarGroup } from "@psbailey/tidewater";

export function AvatarExample() {
  return (
    <div className="row">
      <Avatar name="Dana Kim" />
      <Avatar name="Priya Shah" size="lg" />
      <AvatarGroup names={["Dana Kim", "Priya Shah", "Tomás Rivera", "Leo Park"]} max={3} />
    </div>
  );
}
```

## Avatar props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `string` | – | Form field name, or the person's name for Avatar. |
| `size` | `"sm" \| "md" \| "lg"` | `md` | Size of the component. |
| `src` | `string` | – | Photo URL. Initials are used without it. |

## AvatarGroup props

| Prop | Type | Default | Description |
|---|---|---|---|
| `names` (required) | `string[]` | – | Full names; initials are derived. |
| `max` | `number` | `3` | AvatarGroup: how many to show before +N. |

## Keyboard and accessibility

- role="img" with the person's name.
