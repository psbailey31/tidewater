import { useState } from "react";
import {
  Accordion, Breadcrumb, Dropdown, Filter, Icon, NavGroup, NavItem, Pagination, Sidebar, Stepper, Tabs, Tree,
} from "../../lib";
import type { MenuGroup } from "../../lib";

// #region Tabs
export function TabsExample() {
  const [tab, setTab] = useState<"active" | "paused" | "drafts">("active");
  return (
    <div>
      <Tabs label="Workflow status" value={tab} onChange={setTab} items={[
        { id: "active", label: "Active", count: 18 }, { id: "paused", label: "Paused", count: 4 }, { id: "drafts", label: "Drafts", count: 2 },
      ]} />
      <p className="tw-sub">Showing {tab} workflows.</p>
    </div>
  );
}
// #endregion

// #region Breadcrumb
export function BreadcrumbExample() {
  return <Breadcrumb items={[{ label: "Workflows", href: "#" }, { label: "Finance", href: "#" }, { label: "Invoice recon" }]} />;
}
// #endregion

// #region Pagination
export function PaginationExample() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} pages={5} onChange={setPage} note={`Showing ${(page - 1) * 20 + 1}–${page * 20} of 96`} />;
}
// #endregion

// #region Stepper
export function StepperExample() {
  const [step, setStep] = useState(1);
  return <Stepper steps={["Trigger", "Steps", "Review"]} current={step} onGo={setStep} />;
}
// #endregion

// #region Tree
export function TreeExample() {
  const [folder, setFolder] = useState("recon");
  return (
    <Tree selected={folder} onSelect={setFolder} defaultOpen={["finance"]} nodes={[
      { id: "finance", label: "Finance", count: 13, children: [
        { id: "close", label: "Month-end close", count: 6 }, { id: "recon", label: "Invoice recon", count: 4 },
      ] },
      { id: "it", label: "IT & access", count: 6 },
    ]} />
  );
}
// #endregion

// #region Sidebar
export function SidebarExample() {
  const [at, setAt] = useState("overview");
  return (
    <div style={{ height: 260, width: 240 }}>
      <Sidebar brand="Fieldnote" footer={<NavItem label="Settings" icon={<Icon name="settings" />} />}>
        <NavGroup label="Workspace">
          <NavItem label="Overview" icon={<Icon name="overview" />} active={at === "overview"} onClick={() => setAt("overview")} />
          <NavItem label="Workflows" icon={<Icon name="workflow" />} count={24} active={at === "flows"} onClick={() => setAt("flows")} />
        </NavGroup>
      </Sidebar>
    </div>
  );
}
// #endregion

// #region Dropdown
export function DropdownExample() {
  const groups: MenuGroup<"overview" | "queue" | "settings">[] = [
    { group: "Screens", items: [{ id: "overview", label: "Overview" }, { id: "queue", label: "Live queue" }] },
    { group: "Admin", items: [{ id: "settings", label: "Settings" }] },
  ];
  const [screen, setScreen] = useState<"overview" | "queue" | "settings">("overview");
  return <Dropdown label="Screen" value={screen} groups={groups} onChange={setScreen} />;
}
// #endregion

// #region Filter
export function FilterExample() {
  const [folder, setFolder] = useState("All folders");
  return <Filter label="Folder" value={folder} onChange={setFolder} options={["All folders", "Finance", "People ops"]} />;
}
// #endregion

// #region Accordion
export function AccordionExample() {
  return (
    <Accordion defaultOpen={["retry"]} items={[
      { id: "retry", title: "Retry policy", meta: "3 tries", content: "Failed steps retry 3 times, five minutes apart." },
      { id: "alerts", title: "Alerts", content: "Slack #finance-ops when a run fails." },
    ]} />
  );
}
// #endregion
