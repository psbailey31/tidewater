import { useEffect, useState } from "react";
import { Badge, Button, Dropdown, Modal, Segmented, useToast } from "./components/ui";
import type { MenuGroup } from "./components/ui";
import { APPROVALS, Approvals, Gallery, Overview, RunDetail } from "./screens";
import type { Chart } from "./screens";
import { Assistant, Folders, Integrations } from "./screens2";

const ACCENTS = ["#7fd6c2", "#b9c6ff", "#f2c46d", "#f2877d"];

type Screen = "overview" | "approvals" | "run" | "folders" | "assistant" | "integrations" | "components";
const MENU: MenuGroup<Screen>[] = [
  { group: "Screens", items: [
    { id: "overview", label: "Overview" }, { id: "approvals", label: "Approvals" }, { id: "run", label: "Run detail" },
    { id: "folders", label: "Folders" }, { id: "assistant", label: "Assistant" }, { id: "integrations", label: "Integrations" },
  ] },
  { group: "Kit", items: [{ id: "components", label: "Components" }] },
];

export function App() {
  const toast = useToast();
  const [screen, setScreen] = useState<Screen>("overview");
  const [theme, setTheme] = useState<"dusk" | "sand">("dusk");
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [chart, setChart] = useState<Chart>("tide");
  const [modal, setModal] = useState(false);
  const [pending, setPending] = useState(APPROVALS);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.style.setProperty("--accent", accent); }, [accent]);

  const decide = (id: string, verb: string) => {
    setPending((p) => p.filter((a) => a.id !== id));
    toast(`${id} ${verb}`);
  };

  const link = (id: Screen, label: string, badge?: React.ReactNode) => (
    <a href={`#${id}`} className={screen === id ? "on" : ""} onClick={(e) => { e.preventDefault(); setScreen(id); }}>
      {label} {badge}
    </a>
  );

  return (
    <div className="app">
      <aside className="side">
        <div className="side__brand"><span className="side__logo" />Tidewater</div>
        {link("overview", "Overview")}
        {link("approvals", "Approvals", pending.length > 0 && <Badge tone="accent">{pending.length}</Badge>)}
        {link("run", "Run detail")}
        {link("folders", "Folders")}
        {link("assistant", "Assistant")}
        {link("integrations", "Integrations")}
        <div className="side__group">Kit</div>
        {link("components", "Components")}
      </aside>

      <main className="main">
        {screen === "overview" && <Overview chart={chart} setChart={setChart} pending={pending} decide={decide} openModal={() => setModal(true)} />}
        {screen === "approvals" && <Approvals pending={pending} decide={decide} />}
        {screen === "run" && <RunDetail />}
        {screen === "folders" && <Folders />}
        {screen === "assistant" && <Assistant />}
        {screen === "integrations" && <Integrations />}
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
          <Button variant="primary" onClick={() => { setModal(false); toast("Workflow created"); }}>Create</Button></>}>
        Give it a name and an owner. You can change both later.
      </Modal>
    </div>
  );
}
