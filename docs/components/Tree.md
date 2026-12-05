# Tree

Nested folders or categories that expand and collapse.

## Example

```tsx
import { useState } from "react";
import { Tree } from "@psbailey/tidewater";

export function TreeExample() {
  const [folder, setFolder] = useState("recon");
  return (
    <Tree selected={folder} onSelect={setFolder} defaultOpen={["finance"]} nodes={[
      { id: "finance", label: "Finance", count: 13, children: [
        { id: "close", label: "Month-end close", count: 6 }, { id: "recon", label: "Invoice recon", count: 4 },
      ] },
      { id: "it", label: "IT & access", count: 6 },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `nodes` (required) | `TreeNode[]` | – | { id, label, count?, children? }[] |
| `onSelect` (required) | `(id: string) => void` | – | Called with the chosen id. |
| `defaultOpen` | `string[]` | `[]` | Node ids that start expanded. |
| `selected` | `string` | – | Id of the selected entry. |

## Keyboard and accessibility

- Right arrow expands, Left collapses. role="tree" with aria-expanded.
