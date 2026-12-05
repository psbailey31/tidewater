# ThemeProvider

Wrap your app once. Sets the theme, accent, radius and density, hosts overlays and toasts.

**Use it for:** Always, at the root. Nest a second one to give one region a different theme.

## Example

```tsx
import { Button, Segmented, ThemeProvider, useTheme } from "@psbailey/tidewater";

// Wrap your app once, usually in main.tsx:
//   <ThemeProvider theme="system" accent="#2f9e7e" radius="medium" density="comfortable">
//     <App />
//   </ThemeProvider>
export function ThemeProviderExample() {
  return (
    <ThemeProvider theme="sand" radius="small" density="compact" style={{ padding: 16, borderRadius: 10 }}>
      <ThemeSwitch />
    </ThemeProvider>
  );
}

function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="row">
      <Segmented label="Theme" value={theme} onChange={setTheme}
        items={[{ id: "dusk", label: "Dusk" }, { id: "sand", label: "Sand" }]} />
      <Button variant="primary" size="sm">Nested theme</Button>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `accent` | `string` | – | Hex colour for selection, focus, links and charts. Text on accent fills switches between black and white for contrast. Omit to use the theme's own accent. |
| `className` | `string` | – | Extra class names. |
| `density` | `"comfortable" \| "compact"` | `comfortable` | compact lowers control heights and table row padding. |
| `displayFont` | `string` | – | CSS font-family for headings. Defaults to `font`. |
| `font` | `string` | – | CSS font-family for body text, such as `"Atkinson Hyperlegible", system-ui, sans-serif`. Load the font yourself. |
| `fullHeight` | `boolean` | – | Makes the wrapper at least the viewport height. |
| `radius` | `"none" \| "small" \| "medium" \| "large"` | `medium` | Scales every corner radius together. |
| `strings` | `Partial<{ select: string; add: string; pickDate: string; pickRange: string; pickTime: string; noMatches: string; noMatchesFor: (q: string) => string; clear: string; clearSearch: string; clearDate: string; ... 133 more ...; galleryCount: (i: number, n: number) => string; }>` | – | Replaces some or all of the kit's interface text, for translation or rewording. |
| `style` | `CSSProperties` | – | Inline styles for the wrapper. |
| `theme` | `ThemeName \| "system"` | `dusk` | dusk (dark), sand (light) or system. |

## Hook

```ts
useTheme() returns { theme, setTheme, accent, setAccent }.
```

## Keyboard and accessibility

- Sets color-scheme so native controls and scrollbars match the theme.
- theme="system" follows the OS setting and updates when it changes.
