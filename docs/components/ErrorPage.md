# ErrorPage

500 page that reassures, offers a reload and shows a reference to send.

## Example

```tsx
import { Button, CodeBlock, Icon, Stack } from "@psbailey/tidewater";

export function ErrorPageExample() {
  return (
    <div className="tw-errpage">
      <span className="tw-errpage__code tw-num">500</span>
      <h1 className="tw-errpage__title">Something broke on our side</h1>
      <p className="tw-errpage__text">Your workflows are still running. Try again in a minute; if it keeps happening, send us the details below.</p>
      <Stack direction="row" gap={2} justify="center">
        <Button variant="primary" icon={<Icon name="refresh" />} onClick={() => location.reload()}>Reload</Button>
        <Button icon={<Icon name="external" />}>Status page</Button>
      </Stack>
      <div className="tw-errpage__detail">
        <CodeBlock title="Error details" json={{ error: "internal", ref: "err_7f3a91", at: "2026-12-05T00:58:12Z" }} />
      </div>
    </div>
  );
}
```
