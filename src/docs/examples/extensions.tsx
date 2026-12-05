import { useEffect, useMemo, useState } from "react";
import {
  AvatarUpload, Button, CommandPalette, DashboardGrid, LayoutTabs, MapBreadcrumbs, MediaPlayer, NotificationCenter, PlaceSearch, RegionMap, Segmented, Sparkline, WidgetPicker, WorldMap,
  cityMarkers, countryName, hasRegions, loadRegionShape, loadWorldShapes, useBrowserNotifications, useHotkey, useLayoutTabs, useMapDrill,
} from "../../lib";
import type { Command, GridItem, MapMarker, NotificationItem, RegionShape, WorldShapes } from "../../lib";

// #region setup
import cities from "../../maps/cities";
// #endregion

// #region MapClusters
export function MapClustersExample() {
  // Works on solid (filled) and dotted maps, with pins or with sized bubbles. A cluster of bubbles is one bubble sized by the total.
  const [variant, setVariant] = useState<"filled" | "dots">("filled");
  const [bubbles, setBubbles] = useState(false);
  const [world, setWorld] = useState<WorldShapes | null>(null);
  useEffect(() => { loadWorldShapes().then(setWorld); }, []);
  // 30 places: zoomed out they merge into numbered circles; zoom in (buttons, Ctrl/⌘ + wheel, double-click) and they split.
  const names = ["Dublin", "Cork", "Galway", "Limerick", "Belfast", "London", "Manchester", "Birmingham", "Paris", "Lyon", "Berlin", "Munich", "Hamburg", "Madrid", "Barcelona", "Rome", "Milan",
    "Amsterdam", "Brussels", "Vienna", "Zurich", "Lisbon", "Oslo", "Stockholm", "Helsinki", "Warsaw", "Prague", "New York", "Boston", "Chicago"];
  const { markers: pins } = cityMarkers(cities, names);
  const markers = useMemo(() => (bubbles ? pins.map((m, i) => ({ ...m, value: 100 + ((i * 37) % 400) })) : pins), [pins, bubbles]);
  const [picked, setPicked] = useState("");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div className="row">
        <Segmented label="Style" value={variant} onChange={setVariant} items={[{ id: "filled", label: "Solid" }, { id: "dots", label: "Dots" }]} />
        <Segmented label="Markers" value={bubbles ? "bubbles" : "pins"} onChange={(v) => setBubbles(v === "bubbles")} items={[{ id: "pins", label: "Pins" }, { id: "bubbles", label: "Bubbles" }]} />
      </div>
      <WorldMap variant={world ? variant : "dots"} shapes={world ?? undefined} markers={markers} cluster zoomable title="Offices" onClusterSelect={(m) => setPicked(`${m.length} offices: ${m.map((x) => x.label).join(", ")}`)} />
      <span className="tw-sub" aria-live="polite">{picked || "Click a numbered circle to zoom to it."}</span>
    </div>
  );
}
// #endregion

// #region MapScale
export function MapScaleExample() {
  const values = { US: 940, CA: 310, GB: 420, IE: 120, FR: 260, DE: 380, ES: 150, BR: 90, IN: 510, AU: 70, JP: 230, ZA: 40 };
  // legend="numbers" writes the range each shade stands for. The default is "Less … More".
  return <WorldMap values={values} legend="numbers" format={(v) => `${v} runs`} title="Runs by country" />;
}
// #endregion

// #region PlaceSearch
export function PlaceSearchExample() {
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <PlaceSearch data={cities} clearOnSelect minPopulation={20000}
        onSelect={(c) => setMarkers((m) => (m.some((x) => x.label === c.name) ? m : [...m, { lat: c.lat, lon: c.lon, label: c.name, detail: c.region }]))} />
      <WorldMap markers={markers} title="Places you added" />
      <span className="tw-sub">{markers.length ? markers.map((m) => m.label).join(", ") : "Search for a city to pin it."}</span>
    </div>
  );
}
// #endregion

// #region MapDrillBreadcrumbs
export function MapDrillBreadcrumbsExample() {
  const drill = useMapDrill({ id: "world", label: "World" });
  const [shape, setShape] = useState<RegionShape | null>(null);
  const code = drill.depth ? drill.current.id : null;
  useEffect(() => {
    let live = true;
    setShape(null);
    if (code) loadRegionShape(code).then((s) => { if (live) setShape(s); });
    return () => { live = false; };
  }, [code]);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <MapBreadcrumbs path={drill.path} onNavigate={drill.popTo} />
      {!code && <WorldMap values={{ IE: 30, GB: 40, US: 90, FR: 25, DE: 35 }} onSelect={(c) => { if (hasRegions(c)) drill.push({ id: c, label: countryName(c) }); }} />}
      {code && shape && <div style={{ maxWidth: 520 }}><RegionMap shape={shape} /></div>}
    </div>
  );
}
// #endregion

// #region RouteFlow
export function RouteFlowExample() {
  const DUBLIN = { lat: 53.35, lon: -6.26 }, NEW_YORK = { lat: 40.71, lon: -74.01 }, FRANKFURT = { lat: 50.11, lon: 8.68 };
  // flow animates dashes from `from` to `to`. It stands still for people who ask for reduced motion.
  return (
    <WorldMap title="Replication" lines={[
      { from: DUBLIN, to: NEW_YORK, flow: true, weight: 1.6, label: "Dublin → New York" },
      { from: DUBLIN, to: FRANKFURT, flow: true, tone: "ok", label: "Dublin → Frankfurt" },
    ]} markers={[{ ...DUBLIN, label: "Dublin" }, { ...NEW_YORK, label: "New York" }, { ...FRANKFURT, label: "Frankfurt", tone: "ok" }]} />
  );
}
// #endregion

// #region MediaTranscript
export function MediaTranscriptExample() {
  const cues = [
    { start: 0, speaker: "Aoife", text: "Welcome to the weekly operations call." },
    { start: 4, speaker: "Cian", text: "Two incidents this week. Both were resolved inside the hour." },
    { start: 9, speaker: "Aoife", text: "Good. Let's talk releases." },
    { start: 14, speaker: "Niamh", text: "Version two ships on Thursday, behind a flag." },
    { start: 20, speaker: "Aoife", text: "Thanks, everyone." },
  ];
  // Fake a preview sprite: five labelled frames, one every 5 seconds.
  const sprite = useMemo(() => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="90">${[0, 1, 2, 3, 4].map((i) =>
    `<rect x="${i * 160}" width="160" height="90" fill="hsl(${200 + i * 30} 40% 30%)"/><text x="${i * 160 + 80}" y="52" fill="#fff" font-size="22" text-anchor="middle" font-family="sans-serif">${i * 5}s</text>`).join("")}</svg>`)}`, []);
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
      <MediaPlayer src="/media/tide.mp4" title="Walkthrough with previews" thumbnails={{ src: sprite, width: 160, height: 90, columns: 5, interval: 5 }} />
      <MediaPlayer kind="audio" src="/media/tide.mp3" title="Weekly ops call" waveform transcript={cues} />
    </div>
  );
}
// #endregion

// #region WidgetPicker
export function WidgetPickerExample() {
  const catalog = [
    { id: "runs", title: "Runs", description: "Runs per day", preview: <Sparkline data={[3, 5, 4, 8, 6, 9, 12]} /> },
    { id: "errors", title: "Errors", description: "Failures in the last week", preview: <Sparkline data={[4, 3, 6, 2, 1, 2, 1]} /> },
    { id: "latency", title: "Latency", description: "p95 response time", preview: <Sparkline data={[9, 8, 8, 9, 7, 7, 6]} /> },
  ];
  const [ids, setIds] = useState(["runs"]);
  const widgets = ids.map((id) => ({ id, title: catalog.find((c) => c.id === id)!.title, content: <div style={{ padding: 12 }}>{catalog.find((c) => c.id === id)!.preview}</div>, defaultSize: { w: 6, h: 2 } }));
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div><WidgetPicker catalog={catalog} added={ids} onAdd={(id) => setIds((l) => [...l, id])} /></div>
      <DashboardGrid widgets={widgets} editable onRemove={(id) => setIds((l) => l.filter((x) => x !== id))} />
    </div>
  );
}
// #endregion

// #region LayoutTabs
export function LayoutTabsExample() {
  const start: GridItem[] = [{ id: "a", x: 0, y: 0, w: 6, h: 2 }, { id: "b", x: 6, y: 0, w: 6, h: 2 }];
  const lt = useLayoutTabs("docs-layout-tabs", [{ id: "main", name: "Overview", layout: start }]);
  // The + button saves a copy of the current layout as a new tab. Double-click or press F2 on a tab to rename it.
  return (
    <div>
      <LayoutTabs {...lt} />
      <DashboardGrid editable layout={lt.current.layout} onLayoutChange={lt.setLayout} label={lt.current.name}
        widgets={[{ id: "a", title: "Orders", content: <div style={{ padding: 12 }}>Orders</div> }, { id: "b", title: "Revenue", content: <div style={{ padding: 12 }}>Revenue</div> }]} />
      <Button size="sm" variant="ghost" onClick={lt.reset}>Reset layouts</Button>
    </div>
  );
}
// #endregion

// #region DashboardFullScreen
export function DashboardFullScreenExample() {
  // Every widget menu has "Full screen". Pass fullscreen={false} to hide it.
  const layout: GridItem[] = [{ id: "trend", x: 0, y: 0, w: 12, h: 3 }];
  return <DashboardGrid layout={layout} widgets={[{ id: "trend", title: "Weekly trend", subtitle: "Open the menu and choose Full screen", content: <div style={{ padding: 16, height: "100%" }}><Sparkline data={[3, 5, 4, 8, 6, 9, 12, 10, 14]} /></div> }]} />;
}
// #endregion

// #region CommandPaletteSources
export function CommandPaletteSourcesExample() {
  const [open, setOpen] = useState(false);
  useHotkey("u", () => setOpen(true)); // Cmd/Ctrl+U here, to keep clear of the other palette example
  const commands: Command[] = [{ id: "new", label: "New workflow", group: "Actions", run: () => {} }, { id: "settings", label: "Open settings", group: "Actions", run: () => {} }];
  // A source runs after the person stops typing. `signal` cancels it when they keep typing.
  const sources = useMemo(() => [{
    id: "people", group: "People",
    search: async (q: string, signal: AbortSignal) => {
      await new Promise((r) => setTimeout(r, 300));
      if (signal.aborted) return [];
      return ["Aoife Byrne", "Cian Murphy", "Niamh Kelly", "Oisín Walsh"].filter((n) => n.toLowerCase().includes(q.toLowerCase())).map((n) => ({ id: `person-${n}`, label: n, hint: "Profile", run: () => {} }));
    },
  }], []);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open palette (Ctrl/⌘ U)</Button>
      <CommandPalette open={open} onClose={() => setOpen(false)} commands={commands} sources={sources} recentKey="docs-palette-recent" />
    </div>
  );
}
// #endregion

// #region NotificationGroups
export function NotificationGroupsExample() {
  const now = Date.now();
  const [items, setItems] = useState<NotificationItem[]>([
    { id: "1", title: "Deploy finished", body: "api-gateway · production", time: now - 120000, tone: "ok", group: "Deployments" },
    { id: "2", title: "Aoife mentioned you", body: "In #ops", time: now - 3600000, group: "Mentions" },
    { id: "3", title: "Build failed", body: "web · main", time: now - 30 * 3600000, tone: "bad", group: "Deployments" },
    { id: "4", title: "Weekly report ready", time: now - 4 * 86400000, read: true, group: "Reports" },
  ]);
  const [by, setBy] = useState<"day" | "group">("day");
  return (
    <div className="row">
      <NotificationCenter items={items} groupBy={by} onRead={(id) => setItems((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)))} onReadAll={() => setItems((l) => l.map((n) => ({ ...n, read: true })))} />
      <Button size="sm" variant="ghost" onClick={() => setBy((b) => (b === "day" ? "group" : "day"))}>Grouped by {by}</Button>
    </div>
  );
}
// #endregion

// #region BrowserNotifications
export function BrowserNotificationsExample() {
  const bn = useBrowserNotifications();
  if (!bn.supported) return <p className="tw-sub">This browser does not support desktop notifications.</p>;
  return (
    <div className="row">
      {bn.permission === "default" && <Button onClick={() => void bn.request()}>Turn on desktop alerts</Button>}
      {bn.permission === "denied" && <span className="tw-sub">Alerts are blocked in the browser's site settings.</span>}
      {bn.permission === "granted" && (
        // By default nothing shows while the tab is in view; switch tabs within 3 seconds to see one.
        <Button onClick={() => setTimeout(() => bn.notify("Deploy failed", { body: "api-gateway · production", tag: "deploy" }), 3000)}>Send a test in 3 seconds</Button>
      )}
    </div>
  );
}
// #endregion

// #region AvatarUpload
export function AvatarUploadExample() {
  const [url, setUrl] = useState<string | undefined>();
  const [info, setInfo] = useState("");
  // onChange gives a cropped Blob. Upload it with fetch or FormData; the url is only for showing it now.
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <AvatarUpload name="Aoife Byrne" value={url} outputSize={256}
        onChange={({ blob, url: u }) => { setUrl(u); setInfo(`${Math.round(blob.size / 1024)} KB, ${blob.type}`); }} onRemove={() => { setUrl(undefined); setInfo(""); }} />
      {info && <span className="tw-sub">Saved {info}</span>}
    </div>
  );
}
// #endregion
