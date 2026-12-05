# LayoutTabs

Several saved dashboard layouts as tabs, kept in localStorage.

**Use it for:** People who want an overview and a few focused views. useLayoutTabs(key, defaults) holds the tabs; pass current.layout and setLayout to DashboardGrid. The + button saves a copy of the current layout as a new tab. Double-click or F2 renames, Delete removes (the last tab stays). Use setWidgets to give each tab its own set of widget ids.

## Example

```tsx
import { Button, DashboardGrid, LayoutTabs, useLayoutTabs } from "@psbailey/tidewater";
import type { GridItem } from "@psbailey/tidewater";

export function LayoutTabsExample() {
  const start: GridItem[] = [{ id: "a", x: 0, y: 0, w: 6, h: 2 }, { id: "b", x: 6, y: 0, w: 6, h: 2 }];
  const lt = useLayoutTabs("docs-layout-tabs", [{ id: "main", name: "Overview", layout: start }]);
  // The + button saves a copy of the current layout as a new tab. Double-click or press F2 on a tab to rename it.
  return (
    <div>
      <LayoutTabs {...lt} />
      <DashboardGrid editable layout={lt.current.layout} onLayoutChange={lt.setLayout} label={lt.current.name}
        widgets={[{ id: "a", title: "Orders", content: <div style={{ padding: 12 }}>Orders</div> }, { id: "b", title: "Revenue", content: <div style={{ padding: 12 }}>Revenue</div> }]} />
      <Button size="sm" variant="ghost" onClick={lt.reset}>Reset layouts</Button>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `active` (required) | `string` | – | Marks the current page. |
| `select` (required) | `(id: string) => void` | – |  |
| `tabs` (required) | `LayoutTab[]` | – |  |
| `add` | `((name: string) => void)` | – |  |
| `editable` | `boolean` | `true` | Show the add, rename and remove controls. |
| `label` | `string` | `Dashboard layouts` | Accessible name. |
| `remove` | `((id: string) => void)` | – |  |
| `rename` | `((id: string, name: string) => void)` | – |  |

## Hook

```ts
const lt = useLayoutTabs("ops", [{ id, name, layout }]);
lt.tabs · lt.active · lt.current · lt.select(id) · lt.setLayout(layout) · lt.add(name) · lt.rename(id, name) · lt.remove(id) · lt.reset()
```

## Keyboard and accessibility

- A tablist: arrow keys, Home and End move between tabs. Adding and removing are announced.
