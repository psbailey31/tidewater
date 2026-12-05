# DashboardFullScreen

Any DashboardGrid widget can open over the whole page.

**Use it for:** Charts and maps that need room. Every widget menu has Full screen; pass fullscreen={false} to hide it. The widget's content is rendered a second time inside the full-screen view, so give charts a height from their container rather than fixed pixels.

## Example

```tsx
import { DashboardGrid, Sparkline } from "@psbailey/tidewater";
import type { GridItem } from "@psbailey/tidewater";

export function DashboardFullScreenExample() {
  // Every widget menu has "Full screen". Pass fullscreen={false} to hide it.
  const layout: GridItem[] = [{ id: "trend", x: 0, y: 0, w: 12, h: 3 }];
  return <DashboardGrid layout={layout} widgets={[{ id: "trend", title: "Weekly trend", subtitle: "Open the menu and choose Full screen", content: <div style={{ padding: 16, height: "100%" }}><Sparkline data={[3, 5, 4, 8, 6, 9, 12, 10, 14]} /></div> }]} />;
}
```

## Keyboard and accessibility

- A dialog named by the widget's title, with focus trapped. Esc or the Close button returns to the grid.
