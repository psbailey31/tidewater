# Dropdown

A button that opens a grouped list and picks one value.

**Use something else:** Select inside forms. Menu for actions rather than a value.

## Example

```tsx
import { useState } from "react";
import { Dropdown } from "@psbailey/tidewater";
import type { MenuGroup } from "@psbailey/tidewater";

export function DropdownExample() {
  const groups: MenuGroup<"overview" | "queue" | "settings">[] = [
    { group: "Screens", items: [{ id: "overview", label: "Overview" }, { id: "queue", label: "Live queue" }] },
    { group: "Admin", items: [{ id: "settings", label: "Settings" }] },
  ];
  const [screen, setScreen] = useState<"overview" | "queue" | "settings">("overview");
  return <Dropdown label="Screen" value={screen} groups={groups} onChange={setScreen} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `groups` (required) | `MenuGroup<T>[]` | – | { group, items: { id, label }[] }[] |
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: T) => void` | – | Called with the new value. |
| `value` (required) | `string` | – | Current value (controlled). |
| `placement` | `"top" \| "bottom"` | `bottom` | top opens the list upward, for bars at the bottom of the screen. |
