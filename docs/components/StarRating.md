# StarRating

Show a rating, or let people give one, with whole or half stars.

**Use it for:** Reviews and feedback. With no onChange it is read-only and can show fractions of a star. With onChange it is a slider: click a star, or its left half when allowHalf is on, or use the arrow keys. Pressing the current rating again clears it unless clearable is false. Add name to post it with a form.

**Use something else:** Segmented or RadioGroup for a scale with words, such as Poor to Excellent. Slider for a numeric range.

## Example

```tsx
import { useState } from "react";
import { StarRating } from "@psbailey/tidewater";

export function StarRatingExample() {
  const [rating, setRating] = useState(3.5);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <StarRating label="Your rating" value={rating} onChange={setRating} allowHalf size={26} />
      <span className="tw-sub" role="status">{rating ? `${rating} out of 5` : "No rating"}</span>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <StarRating label="Average rating" value={4.5} allowHalf size={16} />
        <span className="tw-sub">4.5 from 212 reviews</span>
      </div>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `number` | – | Current rating from 0 to max. |
| `allowHalf` | `boolean` | `false` | Lets the reader pick halves: left half of a star, or the arrow keys, step by 0.5. |
| `clearable` | `boolean` | `true` | Pressing the current rating again sets it to 0. |
| `label` | `string` | `Rating` | Accessible name. |
| `max` | `number` | `5` | Number of stars. |
| `name` | `string` | – | Adds a hidden input with this name so the value posts with a form. |
| `onChange` | `((value: number) => void)` | – | Called with the new rating. Without it the stars are read-only. |
| `size` | `number` | `20` | Star size in pixels. |

## Keyboard and accessibility

- The interactive version is a slider with a value and text such as 3.5 of 5 stars. Arrow keys step, Home clears and End gives the top rating.
- The read-only version has role img and a name that includes the rating.
- Filled and empty stars differ by shape (a filled star against an outline), not just colour.
