import { useState } from "react";
import { Button, Icon, IconButton, ThemeProvider, useTheme, Segmented } from "../../lib";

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
  return (
    <div className="row">
      <Icon name="workflow" />
      <Icon name="approvals" size={20} />
      <Icon name="error" size={20} style={{ color: "var(--bad)" }} label="Failed" />
      <Button icon={<Icon name="download" />}>Export CSV</Button>
    </div>
  );
}
// #endregion
