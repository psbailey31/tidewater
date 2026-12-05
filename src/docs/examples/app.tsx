import { useState } from "react";
import { Button, Icon, Navbar, NotificationCenter, SearchInput, useUndoToast } from "../../lib";
import type { NotificationItem } from "../../lib";

// #region Navbar
export function NavbarExample() {
  const [page, setPage] = useState("runs");
  const link = (id: string, label: string, extra: object = {}) => ({ id, label, active: page === id, onClick: () => setPage(id), ...extra });
  return (
    <div style={{ border: "1px solid var(--line)", borderRadius: "var(--r-panel)", overflow: "hidden" }}>
      <Navbar sticky={false}
        brand={<><Icon name="globe" /> Fieldnote</>}
        items={[
          link("overview", "Overview"),
          link("runs", "Runs", { badge: 3 }),
          link("workflows", "Workflows"),
          { id: "settings", label: "Settings", items: [
            { id: "general", label: "General", onClick: () => setPage("settings") },
            { id: "members", label: "Members", onClick: () => setPage("settings") },
            { id: "billing", label: "Billing", onClick: () => setPage("settings") },
          ] },
        ]}
        search={<SearchInput aria-label="Search" placeholder="Search" shortcut="/" />}
        actions={<Button size="sm" variant="primary">New run</Button>}
        user={{ name: "Aoife Byrne", detail: "Admin", items: [{ label: "Profile", onSelect: () => {} }, { type: "divider" }, { label: "Sign out", onSelect: () => {} }] }} />
      <div style={{ padding: 16 }} className="tw-sub">Page: {page}. Make the window narrower than 760px to see the menu button.</div>
    </div>
  );
}
// #endregion

// #region NotificationCenter
export function NotificationCenterExample() {
  const ago = (min: number) => Date.now() - min * 60_000;
  const [items, setItems] = useState<NotificationItem[]>([
    { id: "1", title: "Nightly sync failed", body: "NetSuite returned 429 after 3 retries.", time: ago(4), tone: "bad" },
    { id: "2", title: "Stripe quota at 82%", time: ago(55), tone: "warn" },
    { id: "3", title: "Cian invited you to Finance ops", time: ago(60 * 5) },
    { id: "4", title: "Backfill finished", body: "18,204 rows in 6 min.", time: ago(60 * 26), tone: "ok", read: true },
  ]);
  return (
    <div className="row" style={{ justifyContent: "space-between" }}>
      <span className="tw-sub">{items.filter((i) => !i.read).length} unread</span>
      <NotificationCenter items={items}
        onRead={(id) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)))}
        onReadAll={() => setItems((xs) => xs.map((x) => ({ ...x, read: true })))}
        onDismiss={(id) => setItems((xs) => xs.filter((x) => x.id !== id))}
        footer={<a href="#usage/NotificationCenter" className="tw-notif__link">All activity</a>} />
    </div>
  );
}
// #endregion

// #region UndoToast
export function UndoToastExample() {
  const undoable = useUndoToast();
  const [rows, setRows] = useState(["Nightly sync", "Invoice export", "Lead scoring"]);
  const [log, setLog] = useState<string[]>([]);
  const remove = (name: string) => {
    const at = rows.indexOf(name);
    undoable(`Deleted ${name}`, {
      apply: () => setRows((r) => r.filter((x) => x !== name)),
      undo: () => setRows((r) => [...r.slice(0, at), name, ...r.slice(at)]),
      commit: () => setLog((l) => [...l, `${name} deleted on the server`]),
    });
  };
  return (
    <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
      {rows.map((r) => (
        <div key={r} className="row" style={{ justifyContent: "space-between" }}>
          <span>{r}</span><Button size="sm" variant="ghost" onClick={() => remove(r)}>Delete</Button>
        </div>
      ))}
      {log.map((l) => <span key={l} className="tw-sub">{l}</span>)}
    </div>
  );
}
// #endregion
