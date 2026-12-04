import { useCallback, useState } from "react";
import { Button, Checkbox, CommandPalette, Drawer, Field, Icon, Input, Menu, Modal, Popover, useHotkey, useToast } from "../../lib";

// #region Menu
export function MenuExample() {
  const toast = useToast();
  return (
    <Menu align="start" trigger={(p) => <Button {...p} iconRight={<Icon name="chevron-down" />}>Actions</Button>} items={[
      { label: "Run now", icon: <Icon name="play" />, shortcut: "R", onSelect: () => toast("Run started") },
      { label: "Duplicate", icon: <Icon name="copy" />, onSelect: () => toast("Duplicated") },
      { type: "divider" },
      { label: "Delete", icon: <Icon name="trash" />, danger: true, onSelect: () => toast("Deleted") },
    ]} />
  );
}
// #endregion

// #region Popover
export function PopoverExample() {
  return (
    <Popover title="Filter runs" trigger={(p) => <Button {...p} icon={<Icon name="filter" />}>Filters</Button>}>
      <div style={{ display: "grid", gap: 10 }}>
        <Checkbox label="Only failed" />
        <Checkbox label="Only mine" defaultChecked />
      </div>
    </Popover>
  );
}
// #endregion

// #region Modal
export function ModalExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>Delete workflow</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Delete Invoice reconciliation?" size="sm"
        description="Finished runs stay in the history. This cannot be undone."
        actions={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => setOpen(false)}>Delete</Button></>} />
    </>
  );
}
// #endregion

// #region Drawer
export function DrawerExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit step</Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Pull refunds" description="Step 3 of 4"
        footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => setOpen(false)}>Save</Button></>}>
        <Field label="Step name">{(id) => <Input id={id} defaultValue="Pull refunds" />}</Field>
      </Drawer>
    </>
  );
}
// #endregion

// #region CommandPalette
export function CommandPaletteExample() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  useHotkey("j", show); // Cmd/Ctrl+J here, so it does not clash with the docs page's own Cmd+K
  return (
    <>
      <Button onClick={show}>Open palette (⌘J)</Button>
      <CommandPalette open={open} onClose={() => setOpen(false)} commands={[
        { id: "new", label: "New workflow", group: "Create", hint: "N", icon: <Icon name="plus" />, run: () => toast("New workflow") },
        { id: "queue", label: "Go to live queue", group: "Go to", keywords: "runs waiting", run: () => toast("Live queue") },
        { id: "theme", label: "Switch theme", group: "Settings", icon: <Icon name="moon" />, run: () => toast("Theme switched") },
      ]} />
    </>
  );
}
// #endregion
