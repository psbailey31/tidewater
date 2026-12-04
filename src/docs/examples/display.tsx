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
    <div className="row">
      <Avatar name="Dana Kim" />
      <Avatar name="Priya Shah" size="lg" />
      <AvatarGroup names={["Dana Kim", "Priya Shah", "Tomás Rivera", "Leo Park"]} max={3} />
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
