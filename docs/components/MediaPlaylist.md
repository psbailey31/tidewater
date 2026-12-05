# MediaPlaylist

A player with a numbered list under it. Moves to the next item when one ends.

**Use it for:** Lessons, onboarding videos, call recordings in order.

## Example

```tsx
import { MediaPlaylist } from "@psbailey/tidewater";

export function MediaPlaylistExample() {
  return (
    <div style={{ maxWidth: 640 }}>
      <MediaPlaylist items={[
        { src: "/media/tide.mp4", title: "1. Connect a source", duration: "0:24", meta: "Workflows" },
        { src: "/media/tide.mp4?b", title: "2. Map the fields", duration: "0:24", meta: "Workflows" },
        { src: "/media/tide.mp4?c", title: "3. Schedule a run", duration: "0:24", meta: "Scheduling" },
      ]} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ src: string; title: string; poster?: string \| undefined; duration?: string \| undefined; meta?: ReactNode; }[]` | – | { src, title, poster?, duration?, meta? }[] |
| `kind` | `"audio" \| "video"` | `video` | video or audio. |
