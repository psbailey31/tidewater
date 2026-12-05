# Illustration

Spot illustrations for empty, error and success states, in the icon style and the accent colour.

**Use it for:** Inside EmptyState's icon, on 404 and error pages, and in onboarding.

## Example

```tsx
import { Button, EmptyState, Illustration, illustrationNames } from "@psbailey/tidewater";

export function IllustrationExample() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="row" style={{ gap: 18 }}>
        {illustrationNames.map((n) => <figure key={n} style={{ margin: 0, display: "grid", justifyItems: "center", gap: 4 }}><Illustration name={n} size={72} /><figcaption className="tw-sub">{n}</figcaption></figure>)}
      </div>
      <EmptyState icon={<Illustration name="search" />} title="No runs match" hint="Try a wider date range or clear the filters." action={<Button size="sm">Clear filters</Button>} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `enum` | – | empty, search, error, success, offline, locked, upload, chart or done. |
| `label` | `string` | – | Accessible name. |
| `size` | `number` | `96` | Width in pixels; height follows at 4:3. |

## Keyboard and accessibility

- Decorative by default. Pass label only if the picture carries meaning the text does not.
