import { useEffect, useState } from "react";
import { Badge, Button, Dropdown, Icon, Modal, NavGroup, NavItem, Segmented, Sidebar, useTheme, useToast } from "./lib";
import type { MenuGroup } from "./lib";
import { Docs } from "./docs/Docs";
import { Usage } from "./docs/Usage";
import { SettingsLayoutExample } from "./docs/examples/templates-settings";
import { ErrorPageExample, NewPasswordExample, NotFoundExample, ResetPasswordExample, SignInExample, TwoStepCheckExample } from "./docs/examples/templates-auth";

const TEMPLATES = {
  "t-settings": { label: "Settings", el: <SettingsLayoutExample /> },
  "t-sign-in": { label: "Sign in", el: <SignInExample /> },
  "t-two-step": { label: "Two-step check", el: <TwoStepCheckExample /> },
  "t-reset": { label: "Reset password", el: <ResetPasswordExample /> },
  "t-new-password": { label: "New password", el: <NewPasswordExample /> },
  "t-404": { label: "404", el: <NotFoundExample /> },
  "t-error": { label: "Error", el: <ErrorPageExample /> },
} as const;
type TemplateId = keyof typeof TEMPLATES;

// Full-window designs built from the library. They render without the docs sidebar.
const SHOWCASE = {
  "x-admin": { label: "Admin dashboard", icon: "overview", el: <AdminShowcase /> },
  "x-docs": { label: "Documentation site", icon: "file", el: <DocsSiteShowcase /> },
  "x-status": { label: "Status page", icon: "activity", el: <StatusShowcase /> },
  "x-project": { label: "Project board", icon: "columns", el: <ProjectShowcase /> },
} as const;
type ShowcaseId = keyof typeof SHOWCASE;
import { APPROVALS, Approvals, Gallery, Overview, RunDetail } from "./screens";
import type { Chart } from "./screens";
import { Folder, LiveQueue, WorkflowDetail, Workflows } from "./screens3";
import { Assistant, Integrations, NewWorkflow } from "./screens4";
import { AdminShowcase, DocsSiteShowcase, ProjectShowcase, StatusShowcase } from "./showcase";

// "" means the theme's own accent.
const ACCENTS = ["", "#2f9e7e", "#d0763a", "#cc4f6f"];

type Screen =
  | TemplateId | ShowcaseId | "library" | "usage" | "overview" | "live-queue" | "folder" | "assistant" | "integrations"
  | "workflows" | "workflow-detail" | "new-trigger" | "new-steps" | "new-review" | "workflows-compact"
  | "approvals" | "run" | "components";

const MENU: MenuGroup<Screen>[] = [
  { group: "Library", items: [{ id: "library", label: "Component library" }, { id: "usage", label: "Usage docs" }] },
  { group: "Showcase", items: (Object.keys(SHOWCASE) as ShowcaseId[]).map((id) => ({ id, label: SHOWCASE[id].label })) },
  { group: "Example screens", items: [
    { id: "overview", label: "Overview" }, { id: "live-queue", label: "Live queue" }, { id: "folder", label: "Folder" },
    { id: "assistant", label: "Assistant" }, { id: "integrations", label: "Integrations" },
    { id: "workflows", label: "Workflows" }, { id: "workflow-detail", label: "Workflow detail" },
    { id: "new-trigger", label: "New workflow · Trigger" }, { id: "new-steps", label: "New workflow · Steps" },
    { id: "new-review", label: "New workflow · Review" }, { id: "workflows-compact", label: "Workflows · Compact" },
    { id: "approvals", label: "Approvals" }, { id: "run", label: "Run detail" },
  ] },
  { group: "Templates", items: (Object.keys(TEMPLATES) as TemplateId[]).map((id) => ({ id, label: TEMPLATES[id].label })) },
];

export function App() {
  const toast = useToast();
  const { theme, setTheme, accent, setAccent } = useTheme();
  const [screen, setScreen] = useState<Screen>(() => {
    const h = location.hash.slice(1).split("/")[0];
    return MENU.some((g) => g.items.some((i) => i.id === h)) ? (h as Screen) : "library";
  });
  const [chart, setChart] = useState<Chart>("tide");
  const [modal, setModal] = useState(false);
  const [pending, setPending] = useState(APPROVALS);

  useEffect(() => { if (screen !== "library" && screen !== "usage") history.replaceState(null, "", `#${screen}`); }, [screen]);
  // Follow links such as #usage/Combobox pasted into the address bar.
  useEffect(() => {
    const h = () => {
      const s = location.hash.slice(1).split("/")[0];
      if (MENU.some((g) => g.items.some((i) => i.id === s))) setScreen(s as Screen);
    };
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);

  const decide = (id: string, verb: string) => {
    setPending((p) => p.filter((a) => a.id !== id));
    toast(`${id} ${verb}`);
  };
  const go = (s: Screen) => () => { setScreen(s); window.scrollTo(0, 0); };
  const full = screen in SHOWCASE;

  return (
    <div className={full ? "app app--full" : "app"}>
      {full ? <div className="showcase" key={screen}>{SHOWCASE[screen as ShowcaseId].el}</div> : <>
      <div className="side">
        <Sidebar brand={<><span className="side__logo" />Tidewater</>}>
          <NavGroup label="Library">
            <NavItem icon={<Icon name="overview" />} label="Component library" active={screen === "library"} onClick={go("library")} />
            <NavItem icon={<Icon name="file" />} label="Usage docs" active={screen === "usage"} onClick={go("usage")} />
          </NavGroup>
          <NavGroup label="Showcase">
            {(Object.keys(SHOWCASE) as ShowcaseId[]).map((id) => (
              <NavItem key={id} icon={<Icon name={SHOWCASE[id].icon} />} label={SHOWCASE[id].label} active={false} onClick={go(id)} />
            ))}
          </NavGroup>
          <NavGroup label="Examples">
            <NavItem icon={<Icon name="overview" />} label="Overview" active={screen === "overview"} onClick={go("overview")} />
            <NavItem icon={<Icon name="workflow" />} label="Workflows" count={24} active={screen === "workflows"} onClick={go("workflows")} />
            <NavItem icon={<Icon name="approvals" />} label="Approvals" count={pending.length ? <Badge tone="accent">{pending.length}</Badge> : undefined} active={screen === "approvals"} onClick={go("approvals")} />
            <NavItem icon={<Icon name="queue" />} label="Live queue" count={41} active={screen === "live-queue"} onClick={go("live-queue")} />
            <NavItem icon={<Icon name="folder" />} label="Folder" active={screen === "folder"} onClick={go("folder")} />
            <NavItem icon={<Icon name="assistant" />} label="Assistant" active={screen === "assistant"} onClick={go("assistant")} />
            <NavItem icon={<Icon name="integrations" />} label="Integrations" active={screen === "integrations"} onClick={go("integrations")} />
          </NavGroup>
        </Sidebar>
      </div>

      <main className="main" key={screen}>
        {screen === "library" && <Docs />}
        {screen === "usage" && <Usage />}
        {screen in TEMPLATES && TEMPLATES[screen as TemplateId].el}
        {screen === "overview" && <Overview chart={chart} setChart={setChart} pending={pending} decide={decide} openModal={() => setModal(true)} />}
        {screen === "live-queue" && <LiveQueue />}
        {screen === "folder" && <Folder />}
        {screen === "assistant" && <Assistant />}
        {screen === "integrations" && <Integrations />}
        {screen === "workflows" && <Workflows />}
        {screen === "workflows-compact" && <Workflows compact />}
        {screen === "workflow-detail" && <WorkflowDetail />}
        {screen === "new-trigger" && <NewWorkflow start={0} />}
        {screen === "new-steps" && <NewWorkflow start={1} />}
        {screen === "new-review" && <NewWorkflow start={2} />}
        {screen === "approvals" && <Approvals pending={pending} decide={decide} />}
        {screen === "run" && <RunDetail />}
        {screen === "components" && <Gallery />}
      </main>
      </>}

      <div className="pbar">
        <Dropdown label="Screen" value={screen} groups={MENU} onChange={(s) => go(s)()} placement="top" />
        <Segmented value={theme} onChange={setTheme} items={[{ id: "dusk", label: "Dusk" }, { id: "sand", label: "Sand" }]} />
        {screen === "overview" && (
          <Segmented value={chart} onChange={setChart} items={[{ id: "tide", label: "Tide" }, { id: "bars", label: "Bars" }, { id: "area", label: "Area" }, { id: "line", label: "Line" }]} />
        )}
        <div className="swatches">
          {ACCENTS.map((c) => (
            <button key={c} className="swatch" style={{ background: c || "var(--accent)" }} aria-label={`Accent ${c || "default"}`} aria-pressed={accent === c} onClick={() => setAccent(c)} />
          ))}
        </div>
      </div>

      <Modal open={modal} title="New workflow" onClose={() => setModal(false)}
        actions={<><Button onClick={() => setModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => { setModal(false); setScreen("new-trigger"); }}>Create</Button></>}>
        Give it a name and an owner. You can change both later.
      </Modal>
    </div>
  );
}
