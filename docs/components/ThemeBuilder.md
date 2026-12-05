# ThemeBuilder

Pick an accent, corners, density, typeface and base theme, see them on real components, and copy the code.

**Use it for:** Choosing a brand look for a new app, or an in-app appearance page for admins. The output is a ThemeProvider line, or CSS variables if you don't use the provider.

## Example

```tsx
import { ThemeBuilder } from "@psbailey/tidewater";

export function ThemeBuilderExample() {
  // loadFonts fetches the typefaces from Google Fonts so the preview can show them.
  return <ThemeBuilder loadFonts onChange={(c) => console.debug("theme", c)} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `initial` | `Partial<ThemeChoice>` | – | Starting choice: { theme, accent, radius, density, font }. |
| `loadFonts` | `boolean` | `false` | Adds a Google Fonts stylesheet so the typefaces show. Off by default, so nothing calls Google unless you ask. |
| `onChange` | `((c: ThemeChoice) => void)` | – | Called with the full choice after each change. |

## Hook

```ts
themeCode(choice) → { jsx, css } for your own UI. contrastRatio(a, b) gives the WCAG ratio of two #rrggbb colours. THEME_FONTS lists the typefaces.
```

## Keyboard and accessibility

- The accent hint shows its contrast against the theme's surface. Below 3:1, focus rings and chart lines get hard to see.
- Swatches are a radio group; the colour picker and hex field are labelled.
