# Strings

Every piece of fixed interface text, replaceable for translation or rewording.

**Use it for:** Pass strings to ThemeProvider once. Use StringsProvider to change text for one part of the page.

## Example

```tsx
import { ConfirmProvider, Pagination, StringsProvider, ThemeProvider } from "@psbailey/tidewater";

export function StringsExample() {
  // In an app, pass this once: <ThemeProvider strings={ga}>. Here it wraps one example.
  const ga = { previousPage: "An leathanach roimhe", nextPage: "An chéad leathanach eile", confirm: "Deimhnigh", cancel: "Cealaigh" };
  return (
    <StringsProvider strings={ga}>
      <ConfirmProvider>
        <Pagination page={2} pages={5} onChange={() => {}} note="Leathanach 2 as 5" />
      </ConfirmProvider>
    </StringsProvider>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `strings` | `Partial<{ select: string; add: string; pickDate: string; pickRange: string; pickTime: string; noMatches: string; noMatchesFor: (q: string) => string; clear: string; clearSearch: string; clearDate: string; ... 133 more ...; galleryCount: (i: number, n: number) => string; }>` | – | Partial<Strings>. Only the keys you pass change; the rest fall back to the parent or to English. |

## Hook

```ts
useStrings() returns the current strings. defaultStrings holds the English originals. Some entries are functions, for example remove: (name) => `Remove ${name}`.
```
