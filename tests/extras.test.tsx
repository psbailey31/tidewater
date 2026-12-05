import { describe, expect, it } from "vitest";
import { render, screen, within, fireEvent } from "@testing-library/react";
import {
  BarChart, DashboardGrid, StackedBarChart, ThemeProvider, WorldClock, WorldMap, cityMarkers, cityOptions, compactLayout, describeParts,
  describeSeries, findCity, isDaylight, moveInLayout, nearestCity, searchCities, subsolarPoint, zoneOffset,
} from "../src/lib";
import type { GridItem } from "../src/lib";
import cities from "../src/maps/cities";

const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

describe("chart summaries", () => {
  it("describes direction, peak and outliers", () => {
    expect(describeSeries([100, 110, 120, 130, 125, 140, 150], { name: "Runs", pointLabels: days })).toBe("Runs rose 50% from 100 to 150.");
    expect(describeSeries([212, 240, 236, 980, 268, 255, 250], { name: "Runs", pointLabels: days }))
      .toBe("Runs rose 18% from 212 to 250, peaking at 980 on Thu. Unusual: a spike on Thu (980). It has fallen for the last 3 points.");
    expect(describeSeries([180, 176, 182, 179, 181, 178, 180], { name: "Latency", format: (v) => `${v} ms` })).toBe("Latency held steady around 179 ms.");
    expect(describeSeries([50, 40, 30, 20, 10, 5], { name: "Errors" })).toBe("Errors fell 90% from 50 to 5. It has fallen for the last 5 points.");
    expect(describeSeries([], { name: "Runs" })).toBe("Runs: no data.");
    expect(describeSeries([1, 2], { name: "Line chart" })).toMatch(/^The values rose/);
  });
  it("describes parts of a whole", () => {
    expect(describeParts([{ label: "Done", value: 90 }, { label: "Failed", value: 10 }], { name: "Outcomes" }))
      .toBe("Outcomes: Done is the largest share at 90% (90 of 100), then Failed at 10%.");
  });
  it("links the sentence to the chart and shows it on request", () => {
    const { container } = wrap(<BarChart data={[1, 2, 3, 4]} labels={["a", "b", "c", "d"]} title="Runs" summary />);
    const group = screen.getByRole("group");
    const id = group.getAttribute("aria-describedby")!;
    expect(document.getElementById(id)?.textContent).toBe("Runs rose 300% from 1 to 4.");
    expect(container.querySelector(".tw-chart__summary")).toBeTruthy();
  });
  it("keeps it for screen readers only by default, and off with summary={false}", () => {
    const { container, rerender } = wrap(<StackedBarChart labels={["a", "b"]} series={[{ label: "Done", data: [1, 2] }]} />);
    expect(container.querySelector(".tw-chart__summary")).toBeNull();
    expect(screen.getByRole("group").getAttribute("aria-describedby")).toBeTruthy();
    rerender(<ThemeProvider><StackedBarChart labels={["a", "b"]} series={[{ label: "Done", data: [1, 2] }]} summary={false} /></ThemeProvider>);
    expect(screen.getByRole("group").getAttribute("aria-describedby")).toBeNull();
  });
});

describe("cities", () => {
  it("finds places by name, other spelling and country", () => {
    expect(findCity(cities, "Cork")?.country).toBe("IE");
    expect(findCity(cities, "munchen")?.name).toBe("Munich");
    expect(findCity(cities, "London, CA")?.country).toBe("CA");
    expect(findCity(cities, "Cork, US")).toBeNull();
    expect(findCity(cities, "Paris")?.country).toBe("FR");
    expect(findCity(cities, "Atlantis")).toBeNull();
    expect(findCity(cities, "Dublin")?.timeZone).toBe("Europe/Dublin");
  });
  it("searches, lists and finds the nearest", () => {
    expect(searchCities(cities, "gal", { country: "IE" })[0].name).toBe("Galway");
    expect(cityOptions(cities, { country: "IE" })[0]).toMatchObject({ label: "Dublin" });
    expect(nearestCity(cities, { lat: 51.9, lon: -8.5 }, { minPopulation: 100000 })?.city.name).toBe("Cork");
    const { markers, missing } = cityMarkers(cities, ["Dublin", { city: "Cork", value: 4 }, "Nowhere-on-earth"]);
    expect(markers.map((m) => m.label)).toEqual(["Dublin", "Cork"]);
    expect(markers[1].value).toBe(4);
    expect(missing).toEqual(["Nowhere-on-earth"]);
  });
});

describe("sun and time zones", () => {
  it("puts the sun over the Tropic of Cancer at the June solstice", () => {
    const s = subsolarPoint(Date.UTC(2026, 5, 21, 12));
    expect(s.lat).toBeGreaterThan(23.2);
    expect(s.lat).toBeLessThan(23.6);
    expect(Math.abs(s.lon)).toBeLessThan(2);
    expect(isDaylight(53.35, -6.26, Date.UTC(2026, 5, 21, 12))).toBe(true);
    expect(isDaylight(53.35, -6.26, Date.UTC(2026, 11, 21, 23))).toBe(false);
  });
  it("knows offsets with daylight saving", () => {
    expect(zoneOffset("Asia/Kolkata")).toBe(330);
    expect(zoneOffset("Europe/Dublin", Date.UTC(2026, 6, 1))).toBe(60);
    expect(zoneOffset("Europe/Dublin", Date.UTC(2026, 0, 1))).toBe(0);
  });
  it("WorldClock shows day offset and working hours for a fixed moment", () => {
    // Monday 10:00 in Dublin.
    wrap(<WorldClock now={Date.UTC(2026, 0, 5, 10)} locale="en-GB" zones={[{ label: "Dublin", timeZone: "Europe/Dublin" }, { label: "Sydney", timeZone: "Australia/Sydney" }]} timeline />);
    const rows = document.querySelectorAll(".tw-clock__row");
    expect(rows[0].textContent).toContain("Working hours");
    expect(rows[0].querySelector("time")?.textContent).toBe("10:00");
    expect(rows[1].textContent).toContain("+11h");
    expect(rows[1].querySelector("time")?.textContent).toBe("21:00");
    expect(rows[1].querySelectorAll(".tw-clock__strip i")).toHaveLength(24);
  });
  it("WorldMap shades the night side", () => {
    const { container } = wrap(<WorldMap night={Date.UTC(2026, 5, 21, 12)} />);
    expect(container.querySelector(".tw-map__night")?.getAttribute("d")).toMatch(/^M.*Z$/);
  });
});

describe("DashboardGrid layout", () => {
  const L: GridItem[] = [{ id: "a", x: 0, y: 0, w: 6, h: 2 }, { id: "b", x: 6, y: 0, w: 6, h: 2 }, { id: "c", x: 0, y: 2, w: 12, h: 2 }];
  it("compacts upwards and pushes covered widgets down", () => {
    expect(compactLayout([{ id: "a", x: 0, y: 5, w: 4, h: 2 }])[0].y).toBe(0);
    const moved = moveInLayout(L, "c", { y: 0 });
    const get = (id: string) => moved.find((m) => m.id === id)!;
    expect(get("c").y).toBe(0);
    expect(get("a").y).toBe(2);
    expect(get("b").y).toBe(2);
  });
  it("moves a widget with the keyboard and announces it", () => {
    let last: GridItem[] = [];
    wrap(<DashboardGrid editable layout={L} onLayoutChange={(l) => { last = l; }}
      widgets={["a", "b", "c"].map((id) => ({ id, title: `Widget ${id}`, content: <p>{id}</p> }))} />);
    const grip = screen.getByRole("button", { name: "Move or resize Widget c" });
    fireEvent.keyDown(grip, { key: "ArrowUp" });
    expect(last.find((l) => l.id === "c")!.y).toBe(0);
    fireEvent.keyDown(grip, { key: "ArrowRight", shiftKey: true });
    expect(screen.getByText(/Widget c: \d+ columns wide/)).toBeTruthy();
  });
  it("places widgets missing from the layout and offers a menu", () => {
    wrap(<DashboardGrid layout={[]} widgets={[{ id: "x", title: "Runs", content: <p>x</p>, csv: () => "a,b" }]} />);
    const region = screen.getByRole("region", { name: "Dashboard" });
    expect(within(region).getByRole("button", { name: "Runs options" })).toBeTruthy();
  });
});
