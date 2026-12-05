import { useState } from "react";
import {
  AppShell, BottomTabs, Button, Card, ConfirmProvider, ContextMenu, Grid, HoverCard, Icon, NavGroup, NavItem, Sidebar,
  SplitPane, Stack, StatTile, StringsProvider, TopBar, Avatar, Pagination, useConfirm, useToast,
} from "../../lib";

// #region AppShell
export function AppShellExample() {
  const [at, setAt] = useState("overview");
  return (
    <div className="doc-frame">
      <AppShell
        sidebar={
          <Sidebar brand="Fieldnote">
            <NavGroup label="Workspace">
              <NavItem label="Overview" icon={<Icon name="overview" />} active={at === "overview"} onClick={() => setAt("overview")} />
              <NavItem label="Workflows" icon={<Icon name="workflow" />} count={24} active={at === "flows"} onClick={() => setAt("flows")} />
            </NavGroup>
          </Sidebar>
        }
        topbar={<TopBar title="Overview" actions={<Button size="sm" variant="primary">New workflow</Button>} />}
        tabs={<BottomTabs value={at} onChange={setAt} items={[
          { id: "overview", label: "Overview", icon: "overview" }, { id: "flows", label: "Workflows", icon: "workflow" },
          { id: "approvals", label: "Approvals", icon: "approvals", badge: 3 },
        ]} />}>
        <div style={{ padding: 20 }}>Content for {at}. Narrow the window below 760px to see the phone layout.</div>
      </AppShell>
    </div>
  );
}
// #endregion

// #region TopBar
export function TopBarExample() {
  return <TopBar sticky={false} title="Invoice reconciliation" actions={<><Button size="sm">Edit</Button><Button size="sm" variant="primary">Run now</Button></>} />;
}
// #endregion

// #region BottomTabs
export function BottomTabsExample() {
  const [tab, setTab] = useState<"home" | "approvals" | "runs">("home");
  return (
    <div style={{ maxWidth: 390 }}>
      <BottomTabs value={tab} onChange={setTab} items={[
        { id: "home", label: "Overview", icon: "overview" },
        { id: "approvals", label: "Approvals", icon: "approvals", badge: 3 },
        { id: "runs", label: "Runs", icon: "history" },
      ]} />
    </div>
  );
}
// #endregion

// #region SplitPane
export function SplitPaneExample() {
  return (
    <div className="doc-frame" style={{ height: 220 }}>
      <SplitPane defaultSize={35} label="Resize list and detail">
        <div style={{ padding: 14 }}>Run list</div>
        <div style={{ padding: 14 }}>Run detail. Drag the line, or focus it and use the arrow keys.</div>
      </SplitPane>
    </div>
  );
}
// #endregion

// #region Stack
export function StackExample() {
  return (
    <Stack gap={2}>
      <strong>Invoice reconciliation</strong>
      <Stack direction="row" gap={2} align="center" wrap>
        <Button size="sm">Edit</Button><Button size="sm" variant="primary">Run now</Button>
      </Stack>
    </Stack>
  );
}
// #endregion

// #region Grid
export function GridExample() {
  return (
    <Grid minChildWidth={160} gap={3}>
      <StatTile label="Waiting" value="41" /><StatTile label="Oldest" value="22 min" />
      <StatTile label="Next try" value="11:05" /><StatTile label="Blocked by" value="Stripe" />
    </Grid>
  );
}
// #endregion

// #region Confirm
export function ConfirmExample() {
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    const ok = await confirm({ title: "Delete Invoice reconciliation?", description: "Finished runs stay in the history.", confirmLabel: "Delete", danger: true });
    toast(ok ? "Deleted" : "Kept it");
  };
  return <Button variant="danger" onClick={remove}>Delete workflow</Button>;
}
// #endregion

// #region ContextMenu
export function ContextMenuExample() {
  const toast = useToast();
  return (
    <ContextMenu items={[
      { label: "Open", icon: <Icon name="external" />, onSelect: () => toast("Open") },
      { label: "Copy run ID", icon: <Icon name="copy" />, shortcut: "⌘C", onSelect: () => toast("Copied") },
      { type: "divider" },
      { label: "Cancel run", icon: <Icon name="stop" />, danger: true, onSelect: () => toast("Cancelled") },
    ]}>
      <Card variant="filled"><span>Right-click here, or focus it and press Shift+F10.</span></Card>
    </ContextMenu>
  );
}
// #endregion

// #region HoverCard
export function HoverCardExample() {
  return (
    <span>Owned by{" "}
      <HoverCard trigger={<a href="#usage/HoverCard">Dana Kim</a>}>
        <Stack direction="row" gap={3} align="center">
          <Avatar name="Dana Kim" size="lg" />
          <Stack gap={0}><strong>Dana Kim</strong><span className="tw-sub">Ops lead · owns 9 workflows</span></Stack>
        </Stack>
      </HoverCard>
    </span>
  );
}
// #endregion

// #region Strings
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
// #endregion
