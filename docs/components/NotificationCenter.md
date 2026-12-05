# NotificationCenter

A bell with an unread count that opens a list of notifications. Items can be marked read, all at once, or dismissed.

**Use it for:** Things that happened while someone was away: failures, invites, quota warnings. Use a toast for the result of something they just did.

## Example

```tsx
import { useState } from "react";
import { NotificationCenter } from "@psbailey/tidewater";
import type { NotificationItem } from "@psbailey/tidewater";

export function NotificationCenterExample() {
  const ago = (min: number) => Date.now() - min * 60_000;
  const [items, setItems] = useState<NotificationItem[]>([
    { id: "1", title: "Nightly sync failed", body: "NetSuite returned 429 after 3 retries.", time: ago(4), tone: "bad" },
    { id: "2", title: "Stripe quota at 82%", time: ago(55), tone: "warn" },
    { id: "3", title: "Cian invited you to Finance ops", time: ago(60 * 5) },
    { id: "4", title: "Backfill finished", body: "18,204 rows in 6 min.", time: ago(60 * 26), tone: "ok", read: true },
  ]);
  return (
    <div className="row" style={{ justifyContent: "space-between" }}>
      <span className="tw-sub">{items.filter((i) => !i.read).length} unread</span>
      <NotificationCenter items={items}
        onRead={(id) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)))}
        onReadAll={() => setItems((xs) => xs.map((x) => ({ ...x, read: true })))}
        onDismiss={(id) => setItems((xs) => xs.filter((x) => x.id !== id))}
        footer={<a href="#usage/NotificationCenter" className="tw-notif__link">All activity</a>} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `NotificationItem[]` | – | { id, title, body?, time, read?, tone?, icon?, href? }[]. You own the list. |
| `empty` | `ReactNode` | `You're all caught up.` | Shown instead of rows when there are none. |
| `footer` | `ReactNode` | – | Content pinned to the bottom. |
| `groupBy` | `"none" \| "group" \| "day"` | `none` | List under headings: "day" (Today, Yesterday, Earlier) or "group" (each item's `group`). Default "none". |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `onDismiss` | `((id: string) => void)` | – | Shows a remove button on each item when given. |
| `onOpen` | `((item: NotificationItem) => void)` | – | Called with the item after it is marked read, to navigate. |
| `onRead` | `((id: string) => void)` | – | Called with the id when an unread item is opened. |
| `onReadAll` | `(() => void)` | – | Shows "Mark all read" when given. |
| `title` | `string` | `Notifications` | Heading text. |

## Keyboard and accessibility

- The bell's name includes the unread count ("Notifications, 3 unread").
- Unread items are bold and have a dot, so the state doesn't rely on colour alone.
