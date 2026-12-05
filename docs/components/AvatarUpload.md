# AvatarUpload

Choose a photo, move and zoom it inside a square window, and get back a cropped and resized image.

**Use it for:** Profile photos. onChange gives a Blob at outputSize (256 px by default) to send to your server, plus an object URL to show it now. Nothing leaves the browser until you upload. Files that are not images, or are larger than maxBytes (8 MB), are refused with a message.

## Example

```tsx
import { useState } from "react";
import { AvatarUpload } from "@psbailey/tidewater";

export function AvatarUploadExample() {
  const [url, setUrl] = useState<string | undefined>();
  const [info, setInfo] = useState("");
  // onChange gives a cropped Blob. Upload it with fetch or FormData; the url is only for showing it now.
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <AvatarUpload name="Aoife Byrne" value={url} outputSize={256}
        onChange={({ blob, url: u }) => { setUrl(u); setInfo(`${Math.round(blob.size / 1024)} KB, ${blob.type}`); }} onRemove={() => { setUrl(undefined); setInfo(""); }} />
      {info && <span className="tw-sub">Saved {info}</span>}
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `string` | – | Form field name, or the person's name for Avatar. |
| `onChange` (required) | `(result: { blob: Blob; url: string; width: number; height: number; }) => void` | – | Called with the cropped image. `url` is an object URL you can show straight away; revoke it when done. |
| `cropTitle` | `string` | `Crop your photo` |  |
| `format` | `"jpeg" \| "png" \| "webp"` | `jpeg` |  |
| `label` | `string` | `Change photo` | Accessible name. |
| `maxBytes` | `number` | `8 * 1024 * 1024` | Largest file accepted. Default 8 MB. |
| `onRemove` | `(() => void)` | – | Adds a Remove button while there is a photo. |
| `outputSize` | `number` | `256` | Width and height of the saved image in px. Default 256. |
| `quality` | `number` | `0.9` | 0 to 1, for jpeg and webp. |
| `shape` | `"circle" \| "square"` | `circle` |  |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | `xl` | Size of the component. |
| `value` | `string` | – | URL of the current photo. |

## Keyboard and accessibility

- The crop window is focusable: arrow keys move the photo (Shift for bigger steps), + and - zoom, and a labelled slider zooms too.
- Messages for a bad file are announced.
