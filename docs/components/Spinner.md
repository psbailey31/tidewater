# Spinner

Indeterminate loading.

**Use something else:** Skeleton when you know the shape of what is loading.

## Example

```tsx
import { Spinner } from "@psbailey/tidewater";

export function SpinnerExample() {
  return <div className="row"><Spinner size="sm" /><Spinner /><Spinner size="lg" label="Loading runs" /></div>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | – | Spoken text, default Loading. |
| `size` | `"sm" \| "md" \| "lg"` | `md` | Size of the component. |
