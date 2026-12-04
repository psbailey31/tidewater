# ErrorState

A panel saying something failed to load, with Try again.

## Example

```tsx
import { ErrorState, useToast } from "tidewater";

export function ErrorStateExample() {
  const toast = useToast();
  return <ErrorState title="Couldn't load runs" detail="NetSuite did not answer within 30 seconds." onRetry={() => toast("Retrying")} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `detail` | `string` | – | What went wrong, in one sentence. |
| `onRetry` | `(() => void)` | – | Shows a Try again button. |
| `title` | `string` | `Something went wrong` | Heading text. |

## Keyboard and accessibility

- role="alert".
