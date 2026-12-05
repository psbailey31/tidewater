# ImageGallery

A grid of thumbnails that open in a full-screen viewer.

**Use it for:** Product photos, screenshots and albums. Each image needs alt text. Give thumb a smaller file for the grid and src the large one. The viewer has previous and next buttons, a counter and an optional caption. The arrow keys, Home and End move between pictures.

**Use something else:** Carousel-style rotation is not offered: people miss content that moves on its own. Use MediaPlayer for video and audio.

## Example

```tsx
import { Head, ImageGallery, cx } from "@psbailey/tidewater";

const ORDER = {
  id: "ord_81723",
  status: "paid",
  total: 128.5,
  currency: "EUR",
  customer: { name: "Aoife Murphy", email: "aoife@example.ie", tags: ["trade", "newsletter"], address: { city: "Galway", county: "Galway", eircode: "H91 AB12" } },
  lines: [
    { sku: "TW-100", name: "Tidewater mug", qty: 2, price: 14.5 },
    { sku: "TW-210", name: "Desk mat", qty: 1, price: 99.5 },
  ],
  refunded: false,
  note: null,
};
const swatch = (hue: number, text: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="hsl(${hue} 45% 38%)"/><circle cx="470" cy="150" r="70" fill="hsl(${hue + 30} 60% 70%)"/><path d="M0 480 L200 250 L330 380 L450 290 L640 480Z" fill="hsl(${hue} 40% 22%)"/><text x="28" y="56" font-family="sans-serif" font-size="30" fill="white">${text}</text></svg>`,
  )}`;

export function ImageGalleryExample() {
  const images = ["Lough Corrib", "Connemara", "Slea Head", "Cliffs of Moher", "Giant's Causeway", "Glendalough"].map((name, i) => ({
    src: swatch(i * 48, name), alt: name, caption: `${name}, photo ${i + 1}`,
  }));
  return <ImageGallery images={images} columns={3} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `images` (required) | `GalleryImage[]` | – |  |
| `aspect` | `string` | `4 / 3` | Shape of each thumbnail, as a CSS aspect-ratio. |
| `columns` | `number` | `4` | Thumbnails per row on a wide screen. Narrower screens use fewer. |
| `label` | `string` | `Images` | Accessible name of the gallery. |

## Keyboard and accessibility

- Thumbnails are buttons named Open <alt> full screen. The viewer is a modal dialog: Tab stays inside, Esc closes and focus returns to the thumbnail.
- The counter is announced as people move between pictures.
