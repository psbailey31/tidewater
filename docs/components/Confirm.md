# Confirm

An "Are you sure?" dialog you can await.

**Use it for:** Before deleting, cancelling runs or anything else that cannot be undone.

## Example

```tsx
import { Button, useConfirm, useToast } from "@psbailey/tidewater";

export function ConfirmExample() {
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    const ok = await confirm({ title: "Delete Invoice reconciliation?", description: "Finished runs stay in the history.", confirmLabel: "Delete", danger: true });
    toast(ok ? "Deleted" : "Kept it");
  };
  return <Button variant="danger" onClick={remove}>Delete workflow</Button>;
}
```

## Hook

```ts
const confirm = useConfirm();
const ok = await confirm({ title, description?, confirmLabel?, cancelLabel?, danger? });
// ThemeProvider already includes ConfirmProvider.
```

## Keyboard and accessibility

- The confirm button takes focus. Esc and the outside click count as cancel.
