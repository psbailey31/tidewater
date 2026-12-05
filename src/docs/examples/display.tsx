import { useState } from "react";
import {
  Avatar, AvatarGroup, Badge, Button, Card, Divider, Kbd, PageTitle, RunBars, StatTile, StatusChip, Tag,
} from "../../lib";

// #region Card
export function CardExample() {
  return (
    <Card title="Invoice reconciliation" subtitle="stripe → netsuite" actions={<Button size="sm" variant="ghost">Edit</Button>}
      footer={<Button size="sm" variant="primary">Run now</Button>}>
      Runs every weekday at 09:40.
    </Card>
  );
}
// #endregion

// #region Badge
export function BadgeExample() {
  return (
    <div className="row">
      <Badge>Draft</Badge>
      <Badge tone="ok">Healthy</Badge>
      <Badge tone="bad">2 failed</Badge>
      <Badge tone="accent" variant="outline">Beta</Badge>
      <Badge tone="ok" dot>Live</Badge>
    </div>
  );
}
// #endregion

// #region StatusChip
export function StatusChipExample() {
  return (
    <div className="row">
      <StatusChip status="running" />
      <StatusChip status="failed" label="Failed at step 3" />
      <StatusChip status="waiting" />
    </div>
  );
}
// #endregion

// #region Tag
export function TagExample() {
  const [tags, setTags] = useState(["finance", "daily"]);
  return <div className="row">{tags.map((t) => <Tag key={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Tag>)}</div>;
}
// #endregion

// #region Avatar
export function AvatarExample() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="row">
        {/* Each status has its own shape: solid, notched, barred, hollow. */}
        <Avatar name="Aoife Byrne" size="lg" status="online" />
        <Avatar name="Cian Walsh" size="lg" status="away" />
        <Avatar name="Niamh Kelly" size="lg" status="busy" statusLabel="in a meeting until 15:00" />
        <Avatar name="Oisín Ryan" size="lg" status="offline" />
      </div>
      <div className="row">
        {/* A broken photo URL falls back to the initials. */}
        <Avatar name="Saoirse Doyle" src="/media/missing-photo.jpg" size="lg" />
        <Avatar name="Harbour Logistics" shape="square" size="lg" />
        <Avatar name="Fieldnote" shape="square" size="xl" status="online" />
        {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => <Avatar key={s} name="Fionn Murphy" size={s} />)}
      </div>
      <AvatarGroup max={4} people={[
        { name: "Aoife Byrne", status: "online" }, { name: "Cian Walsh", status: "away" }, { name: "Niamh Kelly" },
        { name: "Oisín Ryan" }, { name: "Saoirse Doyle" }, { name: "Darragh Quinn" },
      ]} />
    </div>
  );
}
// #endregion

// #region Kbd
export function KbdExample() {
  return <span>Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search, <Kbd>Esc</Kbd> to close.</span>;
}
// #endregion

// #region Divider
export function DividerExample() {
  return <div><span>Sign in with SSO</span><Divider label="or" /><span>Use a password</span></div>;
}
// #endregion

// #region StatTile
export function StatTileExample() {
  return (
    <div className="tiles">
      <StatTile label="Waiting" value="41" sub="runs in the queue" />
      <StatTile label="Oldest" value="22 min" sub="R-8837 since 10:40" />
    </div>
  );
}
// #endregion

// #region RunBars
export function RunBarsExample() {
  // One character per run: o = ok, s = slow, f = failed, - = did not run.
  return <RunBars runs="oooooooooooooooosffos-oo" />;
}
// #endregion

// #region PageTitle
export function PageTitleExample() {
  return (
    <PageTitle crumbs={["Workflows", "Finance"]} title="Invoice reconciliation" subtitle="stripe → netsuite · owner Dana Kim"
      actions={<><Button>Edit</Button><Button variant="primary">Run now</Button></>} />
  );
}
// #endregion
