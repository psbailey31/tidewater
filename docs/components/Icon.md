# Icon

Icons drawn for this kit on a 16px grid with a 1.5px stroke: actions, directions, media, maps, people, security, systems and data, money and shipping, and status.

**Use it for:** Inside buttons, menus, nav items and status text. Icons take the text colour around them unless you give them one.

## Example

```tsx
import { useState } from "react";
import { Button, Icon, SearchInput, iconNames } from "@psbailey/tidewater";

export function IconExample() {
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const shown = iconNames.filter((n) => n.includes(q.trim().toLowerCase()));
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="row">
        <Icon name="workflow" />
        <Icon name="approvals" size={20} />
        {/* color takes a theme colour name or any CSS colour; filled fills the shape. */}
        <Icon name="error" size={20} color="bad" label="Failed" />
        <Icon name="star" size={20} color="warn" filled label="Starred" />
        <Icon name="heart" size={20} color="#e0567a" filled="color-mix(in srgb, #e0567a 25%, transparent)" label="Liked" />
        <Button icon={<Icon name="download" />}>Export CSV</Button>
      </div>
      <div className="row">
        {/* animate moves the icon when it, or the button around it, is hovered. Hover these. */}
        <Button icon={<Icon name="refresh" animate />}>Refresh</Button>
        <Button icon={<Icon name="bell" animate />}>Alerts</Button>
        <Button iconRight={<Icon name="arrow-right" animate />}>Next</Button>
        <Button icon={<Icon name="send" animate />} variant="primary">Send</Button>
        <Button icon={<Icon name="heart" animate color="bad" />} variant="ghost">Like</Button>
        <Button icon={<Icon name="download" animate />} variant="soft">Download</Button>
        {/* loop repeats it, for example while something loads. */}
        <span className="row tw-sub"><Icon name="refresh" loop color="accent" /> Syncing…</span>
      </div>
      <SearchInput aria-label="Find an icon" placeholder={`Find one of ${iconNames.length} icons`} value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} />
      <div className="icon-browser">
        {shown.map((n) => (
          <button key={n} type="button" onClick={() => { void navigator.clipboard?.writeText(n); setCopied(n); }} aria-label={`Copy ${n}`}>
            <Icon name={n} size={20} animate /><code>{copied === n ? "Copied" : n}</code>
          </button>
        ))}
        {shown.length === 0 && <span className="tw-sub">No icon matches “{q}”.</span>}
      </div>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `enum` | – | One of the IconName values. Search them in the example above; iconNames lists them all. |
| `animate` | `boolean \| IconAnimation` | – | true moves the icon in a way that suits it when it or its button, link or menu item is hovered or focused: refresh spins, bell rings, arrows nudge, send flies off, everything else pops. Or name one: spin, ring, pop, beat, wiggle, fly, nudge-right, nudge-left, nudge-up, nudge-down. |
| `color` | `IconColor` | – | accent, ok, warn, bad, info, muted or text, which follow the theme, or any CSS colour. |
| `filled` | `string \| boolean` | – | true fills the shape in the icon's colour; a colour string fills it in that colour (for a tinted fill). |
| `label` | `string` | – | Accessible name. Without it the icon is decorative. |
| `loop` | `boolean` | – | Repeats the animation all the time, e.g. a spinning refresh while syncing. |
| `size` | `number` | `16` | Pixels. The stroke stays 1.5px at any size. |

## Keyboard and accessibility

- Hidden from screen readers by default. Pass label when the icon is the only content, or use IconButton.
- Tone icons (info, success, warning, error) differ in shape, so they read without colour.
- Animations play once per hover, never on their own unless loop is set, and are turned off when the system asks for reduced motion.
