# MediaTranscript

MediaPlayer extras: a waveform for audio, preview frames on the seek bar, and a transcript that follows playback.

**Use it for:** waveform decodes the audio in the browser, which suits clips of a few minutes. For long recordings compute peaks on the server (0 to 1 values) and pass peaks. thumbnails takes one sprite sheet with a frame every interval seconds. transcript shows lines under the player; the current one is highlighted and kept in view, and choosing a line seeks there. TranscriptPanel is exported for putting the transcript elsewhere.

## Example

```tsx
import { useMemo } from "react";
import { MediaPlayer } from "@psbailey/tidewater";

export function MediaTranscriptExample() {
  const cues = [
    { start: 0, speaker: "Aoife", text: "Welcome to the weekly operations call." },
    { start: 4, speaker: "Cian", text: "Two incidents this week. Both were resolved inside the hour." },
    { start: 9, speaker: "Aoife", text: "Good. Let's talk releases." },
    { start: 14, speaker: "Niamh", text: "Version two ships on Thursday, behind a flag." },
    { start: 20, speaker: "Aoife", text: "Thanks, everyone." },
  ];
  // Fake a preview sprite: five labelled frames, one every 5 seconds.
  const sprite = useMemo(() => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="90">${[0, 1, 2, 3, 4].map((i) =>
    `<rect x="${i * 160}" width="160" height="90" fill="hsl(${200 + i * 30} 40% 30%)"/><text x="${i * 160 + 80}" y="52" fill="#fff" font-size="22" text-anchor="middle" font-family="sans-serif">${i * 5}s</text>`).join("")}</svg>`)}`, []);
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
      <MediaPlayer src="/media/tide.mp4" title="Walkthrough with previews" thumbnails={{ src: sprite, width: 160, height: 90, columns: 5, interval: 5 }} />
      <MediaPlayer kind="audio" src="/media/tide.mp3" title="Weekly ops call" waveform transcript={cues} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `cues` (required) | `TranscriptCue[]` | – |  |
| `onSeek` (required) | `(seconds: number) => void` | – |  |
| `time` (required) | `number` | – |  |
| `height` | `number` | `240` | Pixels. |
| `label` | `string` | `Transcript` | Accessible name. |

## Hook

```ts
<MediaPlayer waveform | peaks={number[]} thumbnails={{ src, width, height, columns, interval }} transcript={[{ start, text, speaker? }]} />
computePeaks(src, count?) · activeCue(cues, time)
```

## Keyboard and accessibility

- The waveform is decoration; the seek bar is still a slider with the time as its value.
- Transcript lines are buttons, so keyboard users can jump to any line. The current line has aria-current. After the person scrolls the list themselves, it stops following for 4 seconds.
- Preview frames are decoration; the time still shows as text.
