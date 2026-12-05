# Navbar

Top navigation: brand, links with optional dropdowns, search, actions and a user menu. Collapses to a menu button on phones.

**Use it for:** Apps with a handful of top-level sections, or marketing-style dashboards. For many sections or deep nesting, use Sidebar in an AppShell.

**Use something else:** Don't put more than about six links in it; past that, people stop reading them.

## Example

```tsx
import { useState } from "react";
import { Button, Icon, Navbar, SearchInput } from "@psbailey/tidewater";

export function NavbarExample() {
  const [page, setPage] = useState("runs");
  const link = (id: string, label: string, extra: object = {}) => ({ id, label, active: page === id, onClick: () => setPage(id), ...extra });
  return (
    <div style={{ border: "1px solid var(--line)", borderRadius: "var(--r-panel)", overflow: "hidden" }}>
      <Navbar sticky={false}
        brand={<><Icon name="globe" /> Fieldnote</>}
        items={[
          link("overview", "Overview"),
          link("runs", "Runs", { badge: 3 }),
          link("workflows", "Workflows"),
          { id: "settings", label: "Settings", items: [
            { id: "general", label: "General", onClick: () => setPage("settings") },
            { id: "members", label: "Members", onClick: () => setPage("settings") },
            { id: "billing", label: "Billing", onClick: () => setPage("settings") },
          ] },
        ]}
        search={<SearchInput aria-label="Search" placeholder="Search" shortcut="/" />}
        actions={<Button size="sm" variant="primary">New run</Button>}
        user={{ name: "Aoife Byrne", detail: "Admin", items: [{ label: "Profile", onSelect: () => {} }, { type: "divider" }, { label: "Sign out", onSelect: () => {} }] }} />
      <div style={{ padding: 16 }} className="tw-sub">Page: {page}. Make the window narrower than 760px to see the menu button.</div>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `NavbarItem[]` | – | { id, label, href?, onClick?, icon?, badge?, active?, items? }[]. items makes a dropdown. |
| `actions` | `ReactNode` | – | Buttons or a NotificationCenter, on the right. |
| `brand` | `ReactNode` | – | Logo or product name at the top. |
| `label` | `string` | – | Accessible name. |
| `search` | `ReactNode` | – | Any node, usually a SearchInput. Hidden on phones, shown at the top of the drawer. |
| `sticky` | `boolean` | `true` | Stays at the top while the page scrolls. Default true. |
| `user` | `{ name: string; detail?: string; src?: string; status?: Presence \| undefined; items: MenuItem[]; } \| undefined` | – | { name, detail?, src?, items: MenuItem[] } for the avatar menu. |

## Keyboard and accessibility

- Links sit in a labelled <nav>; the active one has aria-current="page".
- Below 760px the links move into a drawer opened by a labelled menu button. Focus is trapped in the drawer and Esc closes it.
