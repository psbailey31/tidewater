# MapScale

A colour key that states the number range of each shade on a map shaded by value.

**Use it for:** Maps where readers need to read amounts, not just compare. Pass legend="numbers" to WorldMap or RegionMap. Shades split at the quartiles of your values, so each shade holds about a quarter of the places. MapScale is also exported to put the key elsewhere.

## Example

```tsx
import { WorldMap } from "@psbailey/tidewater";

export function MapScaleExample() {
  const values = { US: 940, CA: 310, GB: 420, IE: 120, FR: 260, DE: 380, ES: 150, BR: 90, IN: 510, AU: 70, JP: 230, ZA: 40 };
  // legend="numbers" writes the range each shade stands for. The default is "Less … More".
  return <WorldMap values={values} legend="numbers" format={(v) => `${v} runs`} title="Runs by country" />;
}
```

## Hook

```ts
<WorldMap values legend="numbers" />
<MapScale values format numbers? />
valueBreaks(values): { min, cuts, max }
```

## Keyboard and accessibility

- The ranges are real text, not an image, so screen readers read them. The default Less to More key is hidden from screen readers because it carries no numbers.
