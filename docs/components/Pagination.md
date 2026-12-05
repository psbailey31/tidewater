# Pagination

Previous and next page with a position note.

## Example

```tsx
import { useState } from "react";
import { Pagination } from "@psbailey/tidewater";

export function PaginationExample() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} pages={5} onChange={setPage} note={`Showing ${(page - 1) * 20 + 1}–${page * 20} of 96`} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `note` (required) | `string` | – | Text on the left, for example "Showing 1–20 of 96". |
| `onChange` (required) | `(p: number) => void` | – | Called with the new value. |
| `page` (required) | `number` | – | Current page, starting at 1. |
| `pages` (required) | `number` | – | Total number of pages. |
