# SearchInput

Text field with a search icon, an optional shortcut hint and a clear button.

## Example

```tsx
import { useState } from "react";
import { SearchInput } from "@psbailey/tidewater";

export function SearchInputExample() {
  const [q, setQ] = useState("");
  return <SearchInput aria-label="Search workflows" placeholder="Search workflows" shortcut="⌘K" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onClear` | `(() => void)` | – | Shows a clear button while there is a value. |
| `shortcut` | `string` | – | Key hint shown on the right, for example ⌘K. Display only. |

## Keyboard and accessibility

- Give it aria-label, since it usually has no visible label.
