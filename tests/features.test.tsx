import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  Button, DataTable, FunnelChart, MediaPlayer, Navbar, NotificationCenter, SankeyChart, ThemeBuilder, ThemeProvider, WorldMap,
  bearing, contrastRatio, distanceKm, formatBytes, formatCurrency, formatDelta, formatDistance, formatDuration, formatList,
  formatPercent, formatRelative, greatCircle, routeKm, themeCode, toCSV, useDebounced, useLocalStorage, useUndoToast,
} from "../src/lib";
import type { DataColumn, NotificationItem } from "../src/lib";

afterEach(() => { vi.useRealTimers(); });
const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);
const DUB = { lat: 53.35, lon: -6.26 }, LON = { lat: 51.51, lon: -0.13 };

describe("format helpers", () => {
  it("formats numbers, money, percentages and sizes for a locale", () => {
    expect(formatCurrency(7420, "EUR", { locale: "en-IE" })).toBe("€7,420.00");
    expect(formatCurrency(7420, "EUR", { locale: "de-DE" }).replace(/\s/g, " ")).toBe("7.420,00 €");
    expect(formatPercent(0.994, { locale: "en" })).toBe("99.4%");
    expect(formatPercent(50, { locale: "en", fromPercent: true })).toBe("50%");
    expect(formatDelta(0.204, { locale: "en", percent: true })).toBe("+20.4%");
    expect(formatDelta(-3, { locale: "en" })).toBe("−3");
    expect(formatBytes(1536, { locale: "en" })).toBe("1.5 kB");
  });
  it("formats durations, relative times and lists", () => {
    expect(formatDuration(3_725_000, { style: "clock" })).toBe("1:02:05");
    expect(formatDuration(65_000, { style: "clock" })).toBe("1:05");
    const now = Date.UTC(2026, 0, 10, 12);
    expect(formatRelative(now - 3 * 3_600_000, { locale: "en", now })).toBe("3 hours ago");
    expect(formatList(["a", "b", "c"], { locale: "en" })).toBe("a, b, and c");
  });
});

describe("geo", () => {
  it("measures great-circle distances and bearings", () => {
    expect(distanceKm(DUB, LON)).toBeGreaterThan(455);
    expect(distanceKm(DUB, LON)).toBeLessThan(470);
    expect(bearing(DUB, LON)).toBeGreaterThan(100);
    expect(bearing(DUB, LON)).toBeLessThan(130);
    expect(routeKm([DUB, LON, DUB])).toBeCloseTo(2 * distanceKm(DUB, LON), 6);
    const path = greatCircle(DUB, LON, 10);
    expect(path).toHaveLength(11);
    expect(path[10].lat).toBeCloseTo(LON.lat, 6);
  });
  it("formats distances in km or miles", () => {
    expect(formatDistance(464.2, { locale: "en", unit: "km" })).toBe("464 km");
    expect(formatDistance(464.2, { locale: "en", unit: "mi" })).toBe("288 mi");
    expect(formatDistance(4.26, { locale: "en", unit: "km" })).toBe("4.3 km");
  });
});

describe("CSV", () => {
  it("uses exportValue, quotes awkward values, and skips JSX", () => {
    type R = { id: string; note: string; n: number };
    const cols: DataColumn<R>[] = [
      { key: "id", header: "Run", render: (r) => <b>{r.id}</b> },
      { key: "note", header: "Note", render: (r) => r.note },
      { key: "n", header: "Amount", render: (r) => `€${r.n}`, exportValue: (r) => r.n },
    ];
    const csv = toCSV([{ id: "R-1", note: 'said "hi", then left', n: 5 }], cols);
    expect(csv.split("\r\n")).toEqual(["Run,Note,Amount", ',"said ""hi"", then left",5']);
  });
});

describe("DataTable upgrades", () => {
  type R = { id: string; name: string; seats: number };
  const rows: R[] = [{ id: "a", name: "Harbour", seats: 4 }, { id: "b", name: "Tern", seats: 9 }];
  it("expands a row to show detail", async () => {
    wrap(<DataTable columns={[{ key: "name", header: "Name", render: (r: R) => r.name }]} rows={rows} rowKey={(r) => r.id} expandable={(r) => <p>Seats: {r.seats}</p>} />);
    const btn = screen.getByRole("button", { name: "Details for b" });
    expect((btn).getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(btn);
    expect((btn).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Seats: 9")).toBeTruthy();
  });
  it("edits a cell inline, validates, and commits on Enter", async () => {
    function T() {
      const [rs, setRs] = useState(rows);
      return <DataTable rows={rs} rowKey={(r) => r.id} columns={[{
        key: "seats", header: "Seats", render: (r: R) => r.seats,
        edit: { type: "number", value: (r) => r.seats, onCommit: (r, v) => setRs((x) => x.map((y) => (y.id === r.id ? { ...y, seats: Number(v) } : y))), validate: (v) => (Number(v) > 0 ? null : "Must be above 0") },
      }]} />;
    }
    wrap(<T />);
    const [first] = screen.getAllByRole("button", { name: "Edit Seats" });
    first.focus();
    await userEvent.keyboard("{Enter}");
    const input = screen.getByRole("spinbutton", { name: "Seats" });
    await userEvent.clear(input);
    await userEvent.type(input, "0{Enter}");
    expect((screen.getByRole("alert"))?.textContent).toContain("Must be above 0");
    await userEvent.clear(input);
    await userEvent.type(input, "12{Enter}");
    expect(screen.queryByRole("spinbutton")).toBeNull();
    expect((screen.getAllByRole("button", { name: "Edit Seats" })[0])?.textContent).toContain("12");
  });
  it("labels cells for card mode and marks sticky tables", () => {
    const { container } = wrap(<DataTable columns={[{ key: "name", header: "Name", render: (r: R) => r.name }]} rows={rows} rowKey={(r) => r.id} cards stickyFirst />);
    expect(container.querySelector("table")?.className).toMatch(/tw-table--sticky.*tw-table--cards/);
    expect((container.querySelector("td[data-label='Name']"))?.textContent).toContain("Harbour");
  });
});

describe("NotificationCenter", () => {
  it("shows the unread count and marks items read", async () => {
    const onRead = vi.fn(), onReadAll = vi.fn();
    const items: NotificationItem[] = [
      { id: "1", title: "Sync failed", time: Date.now() - 60_000, tone: "bad" },
      { id: "2", title: "Backfill done", time: Date.now(), read: true },
    ];
    wrap(<NotificationCenter items={items} onRead={onRead} onReadAll={onReadAll} />);
    await userEvent.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    await userEvent.click(screen.getByRole("button", { name: /Sync failed/ }));
    expect(onRead).toHaveBeenCalledWith("1");
    await userEvent.click(screen.getByRole("button", { name: "Mark all read" }));
    expect(onReadAll).toHaveBeenCalled();
  });
});

describe("useUndoToast", () => {
  it("applies now, commits after the timeout, and skips commit on Undo", async () => {
    vi.useFakeTimers();
    const apply = vi.fn(), undo = vi.fn(), commit = vi.fn();
    function T() {
      const undoable = useUndoToast();
      return <Button onClick={() => undoable("Deleted", { apply, undo, commit, duration: 1000 })}>Delete</Button>;
    }
    wrap(<T />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(apply).toHaveBeenCalledOnce();
    act(() => { vi.advanceTimersByTime(1100); });
    expect(commit).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Undo" }).at(-1)!);
    expect(undo).toHaveBeenCalledOnce();
    act(() => { vi.advanceTimersByTime(1100); });
    expect(commit).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
});

describe("hooks", () => {
  it("useLocalStorage saves JSON and useDebounced waits", () => {
    vi.useFakeTimers();
    window.localStorage.removeItem("tw-test");
    let set: (v: number) => void = () => {};
    function T({ q }: { q: string }) {
      const [v, s] = useLocalStorage("tw-test", 1);
      set = s;
      const d = useDebounced(q, 200);
      return <span data-testid="out">{v}|{d}</span>;
    }
    const { rerender } = render(<T q="a" />);
    act(() => set(5));
    expect(window.localStorage.getItem("tw-test")).toBe("5");
    rerender(<T q="ab" />);
    expect((screen.getByTestId("out"))?.textContent).toContain("5|a");
    act(() => { vi.advanceTimersByTime(250); });
    expect((screen.getByTestId("out"))?.textContent).toContain("5|ab");
    vi.useRealTimers();
  });
});

describe("charts", () => {
  it("FunnelChart shows step conversion as text", () => {
    wrap(<FunnelChart stages={[{ label: "Visited", value: 1000 }, { label: "Signed up", value: 250 }, { label: "Paid", value: 50 }]} />);
    expect(screen.getByText("25%")).toBeTruthy();
    expect(screen.getByText("20%")).toBeTruthy();
    expect(screen.getByText(/Overall: 5\.0%/)).toBeTruthy();
  });
  it("SankeyChart lists every link for screen readers", () => {
    const { container } = wrap(<SankeyChart links={[{ source: "A", target: "B", value: 3 }, { source: "B", target: "C", value: 2 }]} />);
    expect(container.querySelectorAll(".tw-sankey__band")).toHaveLength(2);
    expect(screen.getByRole("rowheader", { name: "A → B" })).toBeTruthy();
  });
});

describe("maps", () => {
  it("draws lines with distances and sized bubbles, and zooms", async () => {
    const { container } = wrap(<WorldMap zoomable lines={[{ from: DUB, to: LON, label: "DUB-LON", showDistance: true }]}
      markers={[{ ...DUB, label: "Dublin", value: 10 }, { ...LON, label: "London", value: 40 }]} distanceUnit="km" />);
    expect(container.querySelectorAll(".tw-mapov__path")).toHaveLength(1);
    expect(container.querySelector(".tw-mapov__label")?.textContent).toMatch(/km$/);
    const bubbles = [...container.querySelectorAll(".tw-map__marker.is-bubble circle")].map((c) => Number(c.getAttribute("r")));
    expect(bubbles[1]).toBeGreaterThan(bubbles[0]);
    const svg = container.querySelector("svg.tw-map__svg")!;
    const before = svg.getAttribute("viewBox");
    await userEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(svg.getAttribute("viewBox")).not.toBe(before);
    await userEvent.click(screen.getByRole("button", { name: "Reset zoom" }));
    expect(svg.getAttribute("viewBox")).toBe(before);
  });
});

describe("MediaPlayer", () => {
  it("has labelled controls and toggles play with the keyboard", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    wrap(<MediaPlayer src="/x.mp4" title="Demo" tracks={[{ src: "/x.vtt", label: "English", srclang: "en" }]} />);
    const region = screen.getByRole("region", { name: "Demo" });
    for (const name of ["Back 10 seconds", "Forward 10 seconds", "Mute", "Captions", "Full screen"]) expect(within(region).getByRole("button", { name })).toBeTruthy();
    expect(within(region).getByRole("slider", { name: "Seek" })).toBeTruthy();
    fireEvent.keyDown(region, { key: "k" });
    expect(play).toHaveBeenCalled();
    play.mockRestore();
  });
});

describe("Navbar", () => {
  it("marks the active link and calls onClick", async () => {
    const go = vi.fn();
    wrap(<Navbar brand="Fieldnote" items={[{ id: "a", label: "Runs", active: true }, { id: "b", label: "Workflows", onClick: go }]} />);
    const nav = screen.getAllByRole("navigation")[0];
    expect((within(nav).getByRole("link", { name: "Runs" })).getAttribute("aria-current")).toBe("page");
    await userEvent.click(within(nav).getByRole("link", { name: "Workflows" }));
    expect(go).toHaveBeenCalled();
  });
});

describe("ThemeBuilder", () => {
  it("writes code for the choice and checks contrast", async () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(themeCode({ theme: "sand", accent: "#2f5fd0", radius: "large", density: "compact", font: "system" }).jsx)
      .toContain('<ThemeProvider theme="sand" accent="#2f5fd0" radius="large" density="compact">');
    const onChange = vi.fn();
    wrap(<ThemeBuilder onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Square" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ radius: "none" }));
    expect((document.querySelector(".tw-themeb__preview")).getAttribute("data-radius")).toBe("none");
  });
});
