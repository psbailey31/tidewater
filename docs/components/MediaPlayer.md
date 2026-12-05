# MediaPlayer

Video or audio with the kit's own controls: seek bar with chapters and buffering, volume, speed, captions, picture in picture and full screen.

**Use it for:** Recordings, walkthroughs, call audio. It plays whatever the browser plays (MP4/H.264, WebM, MP3, AAC); for HLS streams, attach hls.js to the element yourself.

## Example

```tsx
import { MediaPlayer } from "@psbailey/tidewater";

export function MediaPlayerExample() {
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
      <MediaPlayer src="/media/tide.mp4" title="Onboarding walkthrough"
        tracks={[{ src: "/media/tide.en.vtt", label: "English", srclang: "en" }]}
        chapters={[{ time: 0, title: "Intro" }, { time: 9.5, title: "Captions" }, { time: 15.5, title: "Chapters" }]} />
      <MediaPlayer kind="audio" src="/media/tide.mp3" title="Weekly ops call"
        chapters={[{ time: 0, title: "Incidents" }, { time: 12, title: "Releases" }]} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` (required) | `string` | – | URL of the media file. |
| `title` (required) | `string` | – | Accessible name. Shown on the audio player. |
| `aspect` | `string` | `16 / 9` | CSS aspect-ratio for video, default 16 / 9. |
| `autoPlay` | `boolean` | – |  |
| `chapters` | `MediaChapter[]` | `[]` | { time, title }[]. Marks on the timeline; the name shows on hover. |
| `kind` | `"video" \| "audio"` | `video` | video (default) or audio. Audio shows the title and a compact bar. |
| `loop` | `boolean` | – |  |
| `muted` | `boolean` | – |  |
| `onEnded` | `(() => void)` | – |  |
| `onTimeUpdate` | `((seconds: number) => void)` | – |  |
| `poster` | `string` | – |  |
| `tracks` | `MediaTrack[]` | `[]` | WebVTT caption files: { src, label, srclang, kind?, default? }[]. Cross-origin files need CORS. |

## Keyboard and accessibility

- Focus the player and use Space or K to play and pause, J and L to jump 10 s, arrow keys to seek 5 s and change volume, M to mute, F for full screen, C for captions, and 0 to 9 to jump to 0 to 90%.
- Every control is a labelled button. The seek bar is a slider with the time as its value text.
- Captions use the browser's own <track> rendering, so the user's caption settings apply.
