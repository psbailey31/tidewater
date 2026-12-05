# NotFound

404 page with the two ways back.

## Example

```tsx
import { Button, Icon, Stack } from "@psbailey/tidewater";

export function NotFoundExample() {
  return (
    <div className="tw-errpage">
      <span className="tw-errpage__code tw-num">404</span>
      <h1 className="tw-errpage__title">This page isn't here</h1>
      <p className="tw-errpage__text">The workflow may have been deleted, or the link has a typo.</p>
      <Stack direction="row" gap={2} justify="center">
        <Button variant="primary" icon={<Icon name="overview" />}>Go to overview</Button>
        <Button icon={<Icon name="search" />}>Search workflows</Button>
      </Stack>
    </div>
  );
}
```
