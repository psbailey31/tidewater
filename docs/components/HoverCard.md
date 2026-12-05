# HoverCard

A preview card after hovering or focusing a link.

**Use something else:** Tooltip for a few words. Popover when the panel has controls.

## Example

```tsx
import { Avatar, HoverCard, Stack } from "@psbailey/tidewater";

export function HoverCardExample() {
  return (
    <span>Owned by{" "}
      <HoverCard trigger={<a href="#usage/HoverCard">Dana Kim</a>}>
        <Stack direction="row" gap={3} align="center">
          <Avatar name="Dana Kim" size="lg" />
          <Stack gap={0}><strong>Dana Kim</strong><span className="tw-sub">Ops lead · owns 9 workflows</span></Stack>
        </Stack>
      </HoverCard>
    </span>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `trigger` (required) | `ReactNode` | – | (props) => element. Spread props onto your button. |
| `delay` | `number` | `350` | Milliseconds before it opens. |
| `side` | `"top" \| "bottom"` | `bottom` | top or bottom. |
