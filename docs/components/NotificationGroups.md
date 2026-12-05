# NotificationGroups

NotificationCenter with headings: by day, or by each item's group.

**Use it for:** groupBy="day" gives Today, Yesterday and Earlier. groupBy="group" uses each item's group, such as Deployments or Mentions, in order of first appearance. Each heading shows how many are unread.

## Example

```tsx
import { useState } from "react";
import { Button, NotificationCenter } from "@psbailey/tidewater";
import type { NotificationItem } from "@psbailey/tidewater";

export function NotificationGroupsExample() {
  const now = Date.now();
  const [items, setItems] = useState<NotificationItem[]>([
    { id: "1", title: "Deploy finished", body: "api-gateway · production", time: now - 120000, tone: "ok", group: "Deployments" },
    { id: "2", title: "Aoife mentioned you", body: "In #ops", time: now - 3600000, group: "Mentions" },
    { id: "3", title: "Build failed", body: "web · main", time: now - 30 * 3600000, tone: "bad", group: "Deployments" },
    { id: "4", title: "Weekly report ready", time: now - 4 * 86400000, read: true, group: "Reports" },
  ]);
  const [by, setBy] = useState<"day" | "group">("day");
  return (
    <div className="row">
      <NotificationCenter items={items} groupBy={by} onRead={(id) => setItems((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)))} onReadAll={() => setItems((l) => l.map((n) => ({ ...n, read: true })))} />
      <Button size="sm" variant="ghost" onClick={() => setBy((b) => (b === "day" ? "group" : "day"))}>Grouped by {by}</Button>
    </div>
  );
}
```

## Hook

```ts
<NotificationCenter groupBy="day" | "group" | "none" />
groupNotifications(items, by, now?) · dayGroup(time, now?)
```
