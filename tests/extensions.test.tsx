import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import {
  AvatarUpload, CommandPalette, DashboardGrid, LayoutTabs, MapBreadcrumbs, MapOverlay, MapScale, MediaPlayer, NotificationCenter, PlaceSearch, ThemeProvider,
  TranscriptPanel, WidgetPicker, activeCue, centreCrop, clampCrop, clusterMarkers, cropSource, dayGroup, groupNotifications, useLayoutTabs, useMapDrill, valueBreaks, zoomCrop,
} from "../src/lib";
import type { Command, GridItem, MapMarker, NotificationItem } from "../src/lib";

const proj = (lat: number, lon: number) => ({ x: lon, y: -lat });

describe("map clusters", () => {
  const pts = [{ lat: 0, lon: 0 }, { lat: 0, lon: 1 }, { lat: 0, lon: 50 }];
  it("merges points inside the radius and averages their position", () => {
    const c = clusterMarkers(pts, proj, 5);
    expect(c.map((x) => x.members.length)).toEqual([2, 1]);
    expect(c[0].x).toBeCloseTo(0.5);
  });
  it("keeps every point when the radius is 0", () => expect(clusterMarkers(pts, proj, 0)).toHaveLength(3));
  it("drops points that do not project", () => expect(clusterMarkers(pts, (la, lo) => (lo > 10 ? null : proj(la, lo)), 5)).toHaveLength(1));

  it("MapOverlay draws a count and reports clicks", () => {
    const onClusterSelect = vi.fn();
    const markers: MapMarker[] = [{ lat: 0, lon: 0, label: "A" }, { lat: 0, lon: 1, label: "B" }, { lat: 0, lon: 90, label: "C" }];
    const { container } = render(<svg><MapOverlay markers={markers} project={proj} unit={1} cluster onClusterSelect={onClusterSelect} /></svg>);
    expect(container.querySelector(".tw-map__count")?.textContent).toBe("2");
    fireEvent.click(container.querySelector(".tw-map__cluster")!);
    expect(onClusterSelect.mock.calls[0][0].map((m: MapMarker) => m.label)).toEqual(["A", "B"]);
  });
});

describe("clusters of bubbles", () => {
  it("draws one bubble sized by the total and says the total on hover", () => {
    const onHover = vi.fn();
    const markers: MapMarker[] = [{ lat: 0, lon: 0, label: "A", value: 100 }, { lat: 0, lon: 1, label: "B", value: 300 }, { lat: 0, lon: 90, label: "C", value: 400 }];
    const { container } = render(<svg><MapOverlay markers={markers} project={proj} unit={1} cluster onHover={onHover} /></svg>);
    const cl = container.querySelector(".tw-map__cluster")!;
    expect(cl.classList.contains("is-bubble")).toBe(true);
    // 100 + 300 = 400 ties the biggest single marker, so both bubbles have the same radius.
    const radii = [...container.querySelectorAll(".tw-map__marker.is-bubble circle")].map((c) => c.getAttribute("r"));
    expect(new Set(radii).size).toBe(1);
    fireEvent.mouseEnter(cl);
    expect(onHover.mock.calls[0][0]).toContain("400 in total");
  });
});

describe("MapScale", () => {
  const values = { A: 10, B: 20, C: 30, D: 40, E: 50 };
  it("computes quartile breaks", () => expect(valueBreaks(values)).toEqual({ min: 10, cuts: [20, 30, 40], max: 50 }));
  it("writes the range of each shade", () => {
    render(<MapScale values={values} />);
    expect(screen.getByLabelText("Scale").textContent).toContain("Up to 20");
    expect(screen.getByLabelText("Scale").textContent).toContain("Over 40");
  });
});

describe("PlaceSearch and drill-down", () => {
  const data = { version: 1 as const, timeZones: ["Europe/Dublin"], rows: "" };
  it("renders a labelled combobox", () => {
    render(<PlaceSearch data={data} onSelect={() => {}} />);
    expect(screen.getByRole("combobox", { name: "Search for a place" })).toBeTruthy();
  });
  it("tracks the drill path", () => {
    function Probe() {
      const d = useMapDrill({ id: "world", label: "World" });
      return (
        <div>
          <button onClick={() => d.push({ id: "IE", label: "Ireland" })}>in</button>
          <MapBreadcrumbs path={d.path} onNavigate={d.popTo} />
          <div data-testid="depth">{d.depth}</div>
        </div>
      );
    }
    render(<Probe />);
    fireEvent.click(screen.getByText("in"));
    expect(screen.getByTestId("depth").textContent).toBe("1");
    expect(screen.getByText("Ireland").getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "World" }));
    expect(screen.getByTestId("depth").textContent).toBe("0");
  });
});

describe("transcript and media", () => {
  const cues = [{ start: 0, text: "Hello" }, { start: 5, text: "Second line", speaker: "Aoife" }, { start: 10, text: "Third" }];
  it("finds the active cue", () => {
    expect(activeCue(cues, -1)).toBe(-1);
    expect(activeCue(cues, 0)).toBe(0);
    expect(activeCue(cues, 7)).toBe(1);
    expect(activeCue(cues, 99)).toBe(2);
  });
  it("highlights the current line and seeks when one is chosen", () => {
    const onSeek = vi.fn();
    render(<TranscriptPanel cues={cues} time={6} onSeek={onSeek} />);
    expect(screen.getByRole("button", { name: /Second line/ }).getAttribute("aria-current")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: /Third/ }));
    expect(onSeek).toHaveBeenCalledWith(10);
  });
  it("draws a waveform from peaks and shows the transcript under the player", () => {
    const { container } = render(<MediaPlayer kind="audio" src="/x.mp3" title="Call" peaks={[0.2, 0.9, 0.5]} transcript={cues} />);
    expect(container.querySelectorAll(".tw-player__wave i")).toHaveLength(3);
    expect(screen.getByRole("region", { name: "Transcript" })).toBeTruthy();
  });
});

describe("dashboard extras", () => {
  it("lists the catalog and disables widgets already added", () => {
    const onAdd = vi.fn();
    render(<ThemeProvider><WidgetPicker catalog={[{ id: "a", title: "Revenue" }, { id: "b", title: "Errors" }]} added={["a"]} onAdd={onAdd} /></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: /Add widget/ }));
    expect((screen.getByRole("button", { name: "Revenue is already on the dashboard" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Add Errors" }));
    expect(onAdd).toHaveBeenCalledWith("b");
  });

  const L = (id: string): GridItem[] => [{ id, x: 0, y: 0, w: 4, h: 3 }];
  function Tabs() {
    const lt = useLayoutTabs("lt-test", [{ id: "main", name: "Overview", layout: L("a") }]);
    return (
      <div>
        <LayoutTabs {...lt} />
        <div data-testid="n">{lt.tabs.length}</div>
        <div data-testid="act">{lt.current.name}</div>
        <button onClick={() => lt.setLayout(L("zz"))}>save</button>
        <div data-testid="first">{lt.current.layout[0].id}</div>
      </div>
    );
  }
  it("adds, switches, renames and saves layouts per tab, and persists them", () => {
    window.localStorage.removeItem("lt-test");
    const { unmount } = render(<Tabs />);
    fireEvent.click(screen.getByRole("button", { name: "Save layout as a new tab" }));
    expect(screen.getByTestId("n").textContent).toBe("2");
    expect(screen.getByTestId("act").textContent).toBe("Layout 2");
    fireEvent.click(screen.getByText("save"));
    expect(screen.getByTestId("first").textContent).toBe("zz");
    fireEvent.click(screen.getByRole("tab", { name: "Overview" }));
    expect(screen.getByTestId("first").textContent).toBe("a");
    unmount();
    render(<Tabs />);
    expect(screen.getByTestId("n").textContent).toBe("2");
  });
  it("moves between tabs with the arrow keys", () => {
    window.localStorage.removeItem("lt-test");
    render(<Tabs />);
    fireEvent.click(screen.getByRole("button", { name: "Save layout as a new tab" }));
    fireEvent.keyDown(screen.getByRole("tab", { name: "Layout 2" }), { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");
  });

  it("opens a widget full screen from its menu and closes with Escape", async () => {
    render(<ThemeProvider><DashboardGrid widgets={[{ id: "a", title: "Orders", content: <p>chart body</p> }]} layout={L("a")} /></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Orders options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: /Full screen/ }));
    expect(screen.getByRole("dialog", { name: "Orders" })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Orders" })).toBeNull());
  });
});

describe("CommandPalette sources and recent", () => {
  const base: Command[] = [{ id: "home", label: "Go home", run: vi.fn() }, { id: "billing", label: "Open billing", run: vi.fn() }];
  it("shows results from an async source after typing", async () => {
    const run = vi.fn();
    const search = vi.fn(async (q: string) => [{ id: `p-${q}`, label: `Person ${q}`, run }]);
    render(<ThemeProvider><CommandPalette open onClose={() => {}} commands={base} sources={[{ id: "people", group: "People", search, debounce: 10 }]} /></ThemeProvider>);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "zed" } });
    expect(await screen.findByText("Person zed")).toBeTruthy();
    expect(search).toHaveBeenCalledWith("zed", expect.any(AbortSignal));
    fireEvent.click(screen.getByText("Person zed"));
    expect(run).toHaveBeenCalled();
  });
  it("remembers what was run and lists it under Recent", () => {
    window.localStorage.removeItem("pal-recent");
    function Host() {
      const [open, setOpen] = useState(true);
      return <div><button onClick={() => setOpen(true)}>open</button><CommandPalette open={open} onClose={() => setOpen(false)} commands={base} recentKey="pal-recent" /></div>;
    }
    render(<ThemeProvider><Host /></ThemeProvider>);
    fireEvent.click(screen.getByText("Open billing"));
    expect(JSON.parse(window.localStorage.getItem("pal-recent")!)).toEqual(["billing"]);
    fireEvent.click(screen.getByText("open"));
    expect(screen.getByRole("group", { name: "Recent" }).textContent).toContain("Open billing");
  });
});

describe("notifications", () => {
  const now = new Date(2026, 11, 5, 15, 0).getTime();
  const items: NotificationItem[] = [
    { id: "1", title: "A", time: now - 1000, group: "Deploys" },
    { id: "2", title: "B", time: now - 26 * 3600000, group: "Mentions" },
    { id: "3", title: "C", time: now - 5 * 86400000, group: "Deploys", read: true },
  ];
  it("labels days", () => {
    expect(dayGroup(now - 1000, now)).toBe("Today");
    expect(dayGroup(now - 26 * 3600000, now)).toBe("Yesterday");
    expect(dayGroup(now - 5 * 86400000, now)).toBe("Earlier");
  });
  it("groups by day or by item group", () => {
    expect(groupNotifications(items, "day", now).map((g) => g.title)).toEqual(["Today", "Yesterday", "Earlier"]);
    expect(groupNotifications(items, "group", now).map((g) => [g.title, g.items.length])).toEqual([["Deploys", 2], ["Mentions", 1]]);
  });
  it("renders headings in the popover", () => {
    render(<ThemeProvider><NotificationCenter items={items} groupBy="group" /></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: /Notifications/ }));
    expect(screen.getByText("Deploys", { exact: false })).toBeTruthy();
    expect(screen.getByText("Mentions", { exact: false })).toBeTruthy();
  });
});

describe("avatar crop maths", () => {
  it("fills the window at zoom 1 and centres the long side", () => {
    expect(centreCrop(400, 200, 100, 1)).toEqual({ x: -50, y: 0 });
  });
  it("never lets the image leave a gap", () => {
    expect(clampCrop(400, 200, 100, 1, { x: 30, y: 30 })).toEqual({ x: 0, y: 0 });
    expect(clampCrop(400, 200, 100, 1, { x: -999, y: -999 })).toEqual({ x: -100, y: 0 });
  });
  it("keeps the pixel under the centre when zooming", () => {
    const p = centreCrop(400, 200, 100, 1);
    const q = zoomCrop(400, 200, 100, 1, 2, p);
    const a = cropSource(400, 200, 100, 1, p), b = cropSource(400, 200, 100, 2, q);
    expect(a.sx + a.size / 2).toBeCloseTo(b.sx + b.size / 2);
    expect(b.size).toBeCloseTo(a.size / 2);
  });
  it("rejects a file that is not an image", () => {
    render(<ThemeProvider><AvatarUpload name="Aoife Byrne" onChange={() => {}} /></ThemeProvider>);
    const input = document.querySelector("input[type=file]") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "a.txt", { type: "text/plain" })] } });
    expect(screen.getByRole("alert").textContent).toContain("image file");
  });
});
