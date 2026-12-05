# AppShell

The page frame: sidebar, top bar and content. On phones the sidebar slides in and bottom tabs appear.

## Example

```tsx
import { useState } from "react";
import { AppShell, BottomTabs, Button, Icon, NavGroup, NavItem, Sidebar, TopBar } from "@psbailey/tidewater";

export function AppShellExample() {
  const [at, setAt] = useState("overview");
  return (
    <div className="doc-frame">
      <AppShell
        sidebar={
          <Sidebar brand="Fieldnote">
            <NavGroup label="Workspace">
              <NavItem label="Overview" icon={<Icon name="overview" />} active={at === "overview"} onClick={() => setAt("overview")} />
              <NavItem label="Workflows" icon={<Icon name="workflow" />} count={24} active={at === "flows"} onClick={() => setAt("flows")} />
            </NavGroup>
          </Sidebar>
        }
        topbar={<TopBar title="Overview" actions={<Button size="sm" variant="primary">New workflow</Button>} />}
        tabs={<BottomTabs value={at} onChange={setAt} items={[
          { id: "overview", label: "Overview", icon: "overview" }, { id: "flows", label: "Workflows", icon: "workflow" },
          { id: "approvals", label: "Approvals", icon: "approvals", badge: 3 },
        ]} />}>
        <div style={{ padding: 20 }}>Content for {at}. Narrow the window below 760px to see the phone layout.</div>
      </AppShell>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `sidebar` | `ReactNode` | – | Usually a Sidebar. |
| `tabs` | `ReactNode` | – | BottomTabs, shown only on small screens. |
| `topbar` | `ReactNode` | – | Usually a TopBar. |

## Hook

```ts
useAppShell() returns { navOpen, setNavOpen } for custom menu buttons.
```

## Keyboard and accessibility

- Below 760px the TopBar shows a menu button that opens the sidebar. Esc or the backdrop closes it.
