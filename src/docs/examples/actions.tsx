import { useState } from "react";
import { Button, Icon, IconButton, ThemeProvider, useTheme, Segmented, SearchInput, iconNames } from "../../lib";

// #region Button
export function ButtonExample() {
  const [saving, setSaving] = useState(false);
  const save = () => { setSaving(true); setTimeout(() => setSaving(false), 1200); };
  return (
    <div className="row">
      <Button variant="primary" loading={saving} onClick={save}>Save workflow</Button>
      <Button icon={<Icon name="plus" />}>New step</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger" size="sm">Delete</Button>
    </div>
  );
}
// #endregion

// #region IconButton
export function IconButtonExample() {
  return (
    <div className="row">
      <IconButton label="Refresh"><Icon name="refresh" /></IconButton>
      <IconButton label="More actions" variant="ghost"><Icon name="more" /></IconButton>
      <IconButton label="Delete" size="sm" variant="danger"><Icon name="trash" /></IconButton>
    </div>
  );
}
// #endregion

// #region ThemeProvider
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
// #endregion

// #region Icon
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
// #endregion
