import { useEffect, useState } from "react";
import { Badge, Button, Dropdown, Modal, Segmented, useToast } from "./components/ui";
import type { MenuGroup } from "./components/ui";
import { APPROVALS, Approvals, Gallery, Overview, RunDetail } from "./screens";
import type { Chart } from "./screens";
import { Folder, LiveQueue, WorkflowDetail, Workflows } from "./screens3";
import { Assistant, Integrations, NewWorkflow } from "./screens4";

const ACCENTS = ["#7fd6c2", "#b9c6ff", "#f2c46d", "#f2877d"];

type Screen =
  | "overview" | "live-queue" | "folder" | "assistant" | "integrations"
  | "workflows" | "workflow-detail" | "new-trigger" | "new-steps" | "new-review" | "workflows-compact"
  | "approvals" | "run" | "components";

const MENU: MenuGroup<Screen>[] = [
  { group: "Workspace", items: [
    { id: "overview", label: "Overview" }, { id: "live-queue", label: "Live queue" }, { id: "folder", label: "Folder" },
    { id: "assistant", label: "Assistant" }, { id: "integrations", label: "Integrations" },
  ] },
  { group: "Workflows", items: [
    { id: "workflows", label: "Workflows" }, { id: "workflow-detail", label: "Workflow detail" },
    { id: "new-trigger", label: "New workflow · Trigger" }, { id: "new-steps", label: "New workflow · Steps" },
    { id: "new-review", label: "New workflow · Review" }, { id: "workflows-compact", label: "Workflows · Compact" },
  ] },
  { group: "Runs", items: [{ id: "approvals", label: "Approvals" }, { id: "run", label: "Run detail" }] },
  { group: "Kit", items: [{ id: "components", label: "Components" }] },
];

const NAV: { id: Screen; label: string }[] = [
  { id: "overview", label: "Overview" }, { id: "workflows", label: "Workflows" }, { id: "approvals", label: "Approvals" },
  { id: "live-queue", label: "Live queue" }, { id: "folder", label: "Folder" }, { id: "assistant", label: "Assistant" },
  { id: "integrations", label: "Integrations" }, { id: "components", label: "Components" },
];

export function App() {
  const toast = useToast();
  const [screen, setScreen] = useState<Screen>(() => (location.hash.slice(1) as Screen) || "overview");
  const [theme, setTheme] = useState<"dusk" | "sand">("dusk");
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [chart, setChart] = useState<Chart>("tide");
  const [modal, setModal] = useState(false);
  const [pending, setPending] = useState(APPROVALS);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.style.setProperty("--accent", accent); }, [accent]);
  useEffect(() => { history.replaceState(null, "", `#${screen}`); }, [screen]);

  const decide = (id: string, verb: string) => {
    setPending((p) => p.filter((a) => a.id !== id));
    toast(`${id} ${verb}`);
  };

  return (
    <div className="app">
      <aside className="side">
        <div className="side__brand"><span className="side__logo" />Tidewater</div>
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} className={screen === n.id ? "on" : ""} onClick={(e) => { e.preventDefault(); setScreen(n.id); }}>
            {n.label} {n.id === "approvals" && pending.length > 0 && <Badge tone="accent">{pending.length}</Badge>}
          </a>
        ))}
      </aside>

      <main className="main" key={screen}>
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

      <div className="pbar">
        <Dropdown label="Screen" value={screen} groups={MENU} onChange={setScreen} />
        <Segmented value={theme} onChange={setTheme} items={[{ id: "dusk", label: "Dusk" }, { id: "sand", label: "Sand" }]} />
        <Segmented value={chart} onChange={setChart} items={[{ id: "tide", label: "Tide" }, { id: "bars", label: "Bars" }, { id: "area", label: "Area" }, { id: "line", label: "Line" }]} />
        <div className="swatches">
          {ACCENTS.map((c) => (
            <button key={c} className="swatch" style={{ background: c }} aria-label={`Accent ${c}`} aria-pressed={accent === c} onClick={() => setAccent(c)} />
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
