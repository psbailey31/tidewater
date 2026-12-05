# Toast

Brief messages in the corner. Call toast(text, options) from useToast().

**Use it for:** Confirming an action, or reporting a background failure with a retry.

**Use something else:** Banner for problems that persist and need attention. Modal when the user must decide.

## Example

```tsx
import { Button, useToast } from "@psbailey/tidewater";

export function ToastExample() {
  const toast = useToast();
  return (
    <div className="row">
      <Button onClick={() => toast("Workflow saved", { tone: "ok" })}>Save</Button>
      <Button onClick={() => toast("Run R-8841 failed", {
        tone: "bad", description: "Stripe returned 502", action: { label: "Retry", onClick: () => toast("Retrying") },
      })}>Fail a run</Button>
    </div>
  );
}
```

## Props

No props of its own. Accepts the native element's attributes.

## Hook

```ts
toast(text, { tone?: "ok" | "bad" | "warn", description?, action?: { label, onClick }, duration? }). ThemeProvider already includes ToastProvider.
```

## Keyboard and accessibility

- Errors use role="alert", everything else role="status".
- Toasts with an action stay 6 seconds, others 3.6. At most 4 show at once.
