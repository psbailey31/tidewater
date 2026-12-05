# Avatar

A person's or team's photo or initials, with an optional presence dot. AvatarGroup stacks several with a +N count.

**Use it for:** Owners, assignees, members and the signed-in user. Use shape="square" for teams, organisations and apps so they don't read as people.

## Example

```tsx
import { Avatar, AvatarGroup } from "@psbailey/tidewater";

export function AvatarExample() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="row">
        {/* Each status has its own shape: solid, notched, barred, hollow. */}
        <Avatar name="Aoife Byrne" size="lg" status="online" />
        <Avatar name="Cian Walsh" size="lg" status="away" />
        <Avatar name="Niamh Kelly" size="lg" status="busy" statusLabel="in a meeting until 15:00" />
        <Avatar name="Oisín Ryan" size="lg" status="offline" />
      </div>
      <div className="row">
        {/* A broken photo URL falls back to the initials. */}
        <Avatar name="Saoirse Doyle" src="/media/missing-photo.jpg" size="lg" />
        <Avatar name="Harbour Logistics" shape="square" size="lg" />
        <Avatar name="Fieldnote" shape="square" size="xl" status="online" />
        {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => <Avatar key={s} name="Fionn Murphy" size={s} />)}
      </div>
      <AvatarGroup max={4} people={[
        { name: "Aoife Byrne", status: "online" }, { name: "Cian Walsh", status: "away" }, { name: "Niamh Kelly" },
        { name: "Oisín Ryan" }, { name: "Saoirse Doyle" }, { name: "Darragh Quinn" },
      ]} />
    </div>
  );
}
```

## Avatar props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `string` | – | The person's or team's name. Used for the initials, the colour and the accessible name. |
| `className` | `string` | – | Extra class names. |
| `shape` | `"circle" \| "square"` | `circle` | circle (default) for people, square for teams and organisations. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | `md` | xs 16, sm 20, md 28, lg 40 or xl 56 pixels. |
| `src` | `string` | – | Photo URL. Initials show while it loads, and stay if it fails to load. |
| `status` | `Presence` | – | online, away, busy or offline. |
| `statusLabel` | `string` | – | Replaces the status in the accessible name and shows as a tooltip. |

## AvatarGroup props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | – | Accessible name for the group. Defaults to the count, e.g. "5 people". |
| `max` | `number` | `3` | AvatarGroup: how many to show before +N. |
| `names` | `string[]` | – | Names only. Use `people` for photos and presence. |
| `people` | `Pick<AvatarProps, "status" \| "name" \| "src" \| "statusLabel">[]` | – | AvatarGroup: { name, src?, status?, statusLabel? }[]. Use names for plain names. |
| `shape` | `"circle" \| "square"` | `circle` | circle (default) for people, square for teams and organisations. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | `md` | xs 16, sm 20, md 28, lg 40 or xl 56 pixels. |

## Hook

```ts
initialsOf("Aoife Byrne") → "AB"
avatarHue(name) → the colour a name always gets
```

## Keyboard and accessibility

- role="img" named after the person, with the status added: "Niamh Kelly, in a meeting until 15:00".
- Presence uses shape as well as colour: online is solid, away has a notch, busy has a bar, offline is hollow.
- The +N in AvatarGroup names the hidden people for screen readers and in its tooltip.
