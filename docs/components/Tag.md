# Tag

A removable token, for labels and filter values.

## Example

```tsx
import { useState } from "react";
import { Tag } from "@psbailey/tidewater";

export function TagExample() {
  const [tags, setTags] = useState(["finance", "daily"]);
  return <div className="row">{tags.map((t) => <Tag key={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Tag>)}</div>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onRemove` | `(() => void)` | – | Shows the remove button. |
