# BrowserNotifications

Desktop notifications from the browser, for things that matter when the tab is in the background.

**Use it for:** Ask from a button click, since browsers ignore requests made on load. notify does nothing until permission is granted, and by default nothing shows while the tab is visible (onlyWhenHidden: false changes that). Keep the in-app NotificationCenter as the record: people block these.

## Example

```tsx
import { Button, useBrowserNotifications } from "@psbailey/tidewater";

export function BrowserNotificationsExample() {
  const bn = useBrowserNotifications();
  if (!bn.supported) return <p className="tw-sub">This browser does not support desktop notifications.</p>;
  return (
    <div className="row">
      {bn.permission === "default" && <Button onClick={() => void bn.request()}>Turn on desktop alerts</Button>}
      {bn.permission === "denied" && <span className="tw-sub">Alerts are blocked in the browser's site settings.</span>}
      {bn.permission === "granted" && (
        // By default nothing shows while the tab is in view; switch tabs within 3 seconds to see one.
        <Button onClick={() => setTimeout(() => bn.notify("Deploy failed", { body: "api-gateway · production", tag: "deploy" }), 3000)}>Send a test in 3 seconds</Button>
      )}
    </div>
  );
}
```

## Hook

```ts
const bn = useBrowserNotifications();
bn.supported · bn.permission · bn.request() · bn.notify(title, { body?, tag?, icon?, onClick?, onlyWhenHidden? })
```

## Keyboard and accessibility

- Say what the alerts are for before asking. If permission is denied, explain where to change it.
