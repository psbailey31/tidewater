# Sidebar

App navigation: Sidebar holds NavGroups, which hold NavItems.

## Example

```tsx
import { useState } from "react";
import { Icon, NavGroup, NavItem, Sidebar } from "@psbailey/tidewater";

export function SidebarExample() {
  const [at, setAt] = useState("overview");
  return (
    <div style={{ height: 260, width: 240 }}>
      <Sidebar brand="Fieldnote" footer={<NavItem label="Settings" icon={<Icon name="settings" />} />}>
        <NavGroup label="Workspace">
          <NavItem label="Overview" icon={<Icon name="overview" />} active={at === "overview"} onClick={() => setAt("overview")} />
          <NavItem label="Workflows" icon={<Icon name="workflow" />} count={24} active={at === "flows"} onClick={() => setAt("flows")} />
        </NavGroup>
      </Sidebar>
    </div>
  );
}
```

## Sidebar props

| Prop | Type | Default | Description |
|---|---|---|---|
| `brand` | `ReactNode` | – | Logo or product name at the top. |
| `footer` | `ReactNode` | – | Content pinned to the bottom. |

## NavGroup props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | – | Accessible name. |

## NavItem props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `active` | `boolean` | – | Marks the current page. |
| `count` | `ReactNode` | – | Number or badge on the right. |
| `href` | `string` | `#` | Link target when there is no onClick. |
| `icon` | `ReactNode` | – | Icon element, usually <Icon />. |
| `onClick` | `(() => void)` | – | NavItem: handle navigation yourself (for client-side routing). Without it, href is followed. |

## Keyboard and accessibility

- nav landmark. The active item has aria-current="page".
