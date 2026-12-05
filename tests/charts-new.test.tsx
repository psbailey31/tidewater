import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BubbleChart, BulletChart, CandlestickChart, ChartGroup, HeatGrid, Histogram, LineChart, RadarChart, ScatterChart, ThemeProvider, Treemap, WaterfallChart } from "../src/lib";

const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);
const chart = (c: HTMLElement) => c.querySelector(".tw-chartwrap")!;
const live = (c: HTMLElement) => [...c.querySelectorAll("[aria-live]")].map((e) => e.textContent).join("|");
const summaryOf = (c: HTMLElement) => c.querySelector(".tw-sr[id]")?.textContent ?? "";

describe("ScatterChart and BubbleChart", () => {
  const pts = [{ x: 1, y: 2, label: "a" }, { x: 2, y: 4, label: "b" }, { x: 3, y: 6, label: "c" }, { x: 4, y: 8.5, label: "d" }];
  it("steps through points with the arrow keys and reads them", () => {
    const { container } = wrap(<ScatterChart points={pts} xLabel="Load" yLabel="Latency" />);
    fireEvent.keyDown(chart(container), { key: "ArrowRight" });
    expect(live(container)).toContain("a: Load 1, Latency 2");
    fireEvent.keyDown(chart(container), { key: "ArrowRight" });
    expect(live(container)).toContain("b:");
    fireEvent.keyDown(chart(container), { key: "Escape" });
    expect(live(container)).not.toContain("b:");
  });
  it("describes the correlation in words", () => {
    const { container } = wrap(<ScatterChart points={pts} xLabel="load" yLabel="latency" />);
    expect(summaryOf(container)).toMatch(/strong link \(correlation 1\.00\)/);
  });
  it("shows a tooltip on hover and gives groups different shapes", () => {
    const grouped = [{ x: 1, y: 1, group: "A" }, { x: 2, y: 2, group: "B" }, { x: 3, y: 3, group: "C" }];
    const { container } = wrap(<ScatterChart points={grouped} />);
    expect(container.querySelectorAll("svg.tw-chart circle[fill='transparent']").length).toBe(3);
    expect(container.querySelector("svg.tw-chart rect:not([fill='transparent'])")).toBeTruthy();
    expect(container.querySelector("svg.tw-chart path[d^='M']")).toBeTruthy();
    fireEvent.mouseEnter(container.querySelectorAll("svg.tw-chart circle[fill='transparent']")[1]);
    expect(container.querySelector(".tw-chart-tip")?.textContent).toContain("group");
  });
  it("reports bubble size", () => {
    const { container } = wrap(<BubbleChart points={[{ x: 1, y: 1, size: 10, label: "Small" }, { x: 2, y: 2, size: 90, label: "Big" }]} formatSize={(v) => `€${v}`} />);
    expect(summaryOf(container)).toContain("Largest bubble: Big (€90)");
  });
  it("does not crash with no points", () => {
    const { container } = wrap(<ScatterChart points={[]} />);
    expect(summaryOf(container)).toContain("no data");
  });
});

describe("Histogram", () => {
  const values = [...Array(50).fill(10), ...Array(30).fill(20), ...Array(15).fill(30), ...Array(5).fill(95)];
  it("counts values into the given edges", () => {
    const { container } = wrap(<Histogram values={values} bins={[0, 25, 50, 100]} animate={false} />);
    fireEvent.keyDown(chart(container), { key: "ArrowRight" });
    expect(live(container)).toContain("0 to 25: 80 values, 80%");
    fireEvent.keyDown(chart(container), { key: "ArrowRight" });
    expect(live(container)).toContain("25 to 50: 15 values");
    fireEvent.keyDown(chart(container), { key: "ArrowRight" });
    expect(live(container)).toContain("50 to 100: 5 values");
  });
  it("summarises the spread", () => {
    const { container } = wrap(<Histogram values={values} bins={[0, 25, 50, 100]} unit="ms" />);
    const t = summaryOf(container);
    expect(t).toContain("100 values from 10 to 95 ms");
    expect(t).toContain("Median 15");
    expect(t).toContain("most common range is 0 to 25");
    expect(t).toContain("tail of high values");
  });
  it("picks tidy bins when none are given", () => {
    const { container } = wrap(<Histogram values={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} />);
    expect(container.querySelectorAll(".tw-hist__bar").length).toBeGreaterThan(2);
  });
});

describe("WaterfallChart", () => {
  const steps = [{ label: "Start", kind: "total" as const, value: 100 }, { label: "Up", value: 30 }, { label: "Down", value: -50 }, { label: "End", kind: "total" as const }];
  it("keeps a running total and reads each step", () => {
    const { container } = wrap(<WaterfallChart steps={steps} animate={false} />);
    fireEvent.keyDown(chart(container), { key: "End" });
    expect(live(container)).toContain("End: total 80");
    fireEvent.keyDown(chart(container), { key: "ArrowLeft" });
    expect(live(container)).toContain("Down: \u221250, running total 80");
  });
  it("names the biggest increase and decrease, with signs as text", () => {
    const { container } = wrap(<WaterfallChart steps={steps} />);
    const t = summaryOf(container);
    expect(t).toContain("went down from 100 to 80");
    expect(t).toContain("Biggest increase: Up (+30)");
    expect(t).toContain("Biggest decrease: Down (\u221250)");
    expect(container.querySelector(".tw-water__bar--up")).toBeTruthy();
    expect(container.querySelector(".tw-water__bar--down")).toBeTruthy();
  });
});

describe("HeatGrid", () => {
  const grid = Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => (d === 2 && h === 14 ? 90 : 5 + h)));
  it("uses weekdays and hours by default and moves in two dimensions", () => {
    const { container } = wrap(<HeatGrid values={grid} />);
    const c = chart(container);
    fireEvent.keyDown(c, { key: "ArrowDown" });
    expect(live(container)).toContain("Mon 0:00");
    fireEvent.keyDown(c, { key: "ArrowDown" });
    expect(live(container)).toContain("Tue 0:00");
    fireEvent.keyDown(c, { key: "ArrowRight" });
    expect(live(container)).toContain("Tue 1:00");
    fireEvent.keyDown(c, { key: "ArrowUp" });
    expect(live(container)).toContain("Mon 1:00");
  });
  it("names the busiest cell", () => {
    const { container } = wrap(<HeatGrid values={grid} />);
    expect(summaryOf(container)).toContain("highest at Wed 14:00 (90)");
  });
  it("takes custom labels", () => {
    const { container } = wrap(<HeatGrid values={[[1, 2], [3, 4]]} rows={["A", "B"]} columns={["x", "y"]} />);
    fireEvent.keyDown(chart(container), { key: "End" });
    expect(live(container)).toContain("B y: 4");
  });
});

describe("RadarChart", () => {
  const axes = ["Speed", "Safety", "Cost"];
  it("lists every series for a measure", () => {
    const { container } = wrap(<RadarChart axes={axes} max={10} animate={false} series={[{ label: "A", data: [9, 5, 3] }, { label: "B", data: [4, 8, 6] }]} />);
    fireEvent.keyDown(chart(container), { key: "ArrowRight" });
    expect(live(container)).toContain("Speed: A 9, B 4");
  });
  it("summarises strengths and the widest gap", () => {
    const { container } = wrap(<RadarChart axes={axes} series={[{ label: "A", data: [9, 5, 3] }, { label: "B", data: [4, 8, 6] }]} />);
    const t = summaryOf(container);
    expect(t).toContain("A is strongest on Speed (9) and weakest on Cost (3)");
    expect(t).toContain("widest gap between A and B is on Speed (5)");
  });
  it("tells series apart by line style too", () => {
    const { container } = wrap(<RadarChart axes={axes} series={[{ label: "A", data: [1, 2, 3] }, { label: "B", data: [3, 2, 1] }]} />);
    const dashes = [...container.querySelectorAll("polygon[fill-opacity]")].map((p) => p.getAttribute("stroke-dasharray"));
    expect(dashes[0]).toBeNull();
    expect(dashes[1]).toBeTruthy();
  });
});

describe("BulletChart", () => {
  const rows = [{ label: "Revenue", value: 120, target: 100, ranges: [50, 80, 150] }, { label: "Signups", value: 40, target: 80 }];
  it("gives each row a readable sentence", () => {
    wrap(<BulletChart rows={rows} animate={false} />);
    expect(screen.getByLabelText("Revenue: 120, target 100, 20 over target")).toBeTruthy();
    expect(screen.getByLabelText("Signups: 40, target 80, 40 below target")).toBeTruthy();
  });
  it("summarises how many reached target", () => {
    const { container } = wrap(<BulletChart rows={rows} />);
    expect(summaryOf(container)).toContain("1 of 2 reached their target. Furthest behind: Signups at 40 of 80 (50%)");
  });
  it("shows the readout on focus", () => {
    const { container } = wrap(<BulletChart rows={rows} />);
    fireEvent.focus(screen.getByLabelText(/^Signups/));
    expect(container.querySelector("figcaption")?.textContent).toContain("Signups: 40");
  });
});

describe("Treemap", () => {
  const items = [{ label: "A", value: 50, group: "x" }, { label: "B", value: 30, group: "x" }, { label: "C", value: 15, group: "y" }, { label: "D", value: 5, group: "y" }, { label: "Zero", value: 0 }];
  it("drops non-positive items and fills the whole block", () => {
    const { container } = wrap(<Treemap items={items} />);
    const tiles = [...container.querySelectorAll<HTMLElement>(".tw-treemap__tile")];
    expect(tiles.length).toBe(4);
    const area = tiles.reduce((s, t) => s + parseFloat(t.style.width) * parseFloat(t.style.height), 0);
    expect(Math.round(area)).toBe(10000);
    const biggest = tiles[0];
    expect(parseFloat(biggest.style.width) * parseFloat(biggest.style.height)).toBeCloseTo(5000, 0);
  });
  it("reads a tile on focus and summarises groups", () => {
    const { container } = wrap(<Treemap items={items} />);
    fireEvent.focus(screen.getByLabelText(/^B:/));
    expect(container.querySelector("figcaption")?.textContent).toBe("B: 30, 30% of the total (x)");
    expect(summaryOf(container)).toContain("Largest group: x (80%)");
  });
});

describe("CandlestickChart", () => {
  const data = [
    { label: "Mon", open: 10, high: 12, low: 9, close: 11 },
    { label: "Tue", open: 11, high: 13, low: 10, close: 10.5 },
    { label: "Wed", open: 10.5, high: 15, low: 10, close: 14 },
  ];
  it("reads open, high, low and close", () => {
    const { container } = wrap(<CandlestickChart data={data} animate={false} />);
    fireEvent.keyDown(chart(container), { key: "ArrowRight" });
    fireEvent.keyDown(chart(container), { key: "ArrowRight" });
    expect(live(container)).toContain("Tue: open 11, high 13, low 10, close 10.5, down 0.5");
  });
  it("marks up and down candles differently and lists markers in the summary", () => {
    const { container } = wrap(<CandlestickChart data={data} markers={[{ at: "Tue", label: "Release" }]} />);
    expect(container.querySelectorAll(".tw-candle--up").length).toBe(2);
    expect(container.querySelectorAll(".tw-candle--down").length).toBe(1);
    const t = summaryOf(container);
    expect(t).toContain("rose 40% from 10 to 14");
    expect(t).toContain("Highest 15 on Wed, lowest 9 on Mon");
    expect(t).toContain("Marked: Release (Tue)");
  });
  it("links hover with other charts in a ChartGroup", () => {
    const { container } = wrap(
      <ChartGroup>
        <LineChart data={[1, 2, 3]} pointLabels={["Mon", "Tue", "Wed"]} />
        <CandlestickChart data={data} animate={false} />
      </ChartGroup>,
    );
    const [line, candle] = container.querySelectorAll(".tw-chartwrap");
    fireEvent.keyDown(line, { key: "ArrowRight" });
    fireEvent.keyDown(line, { key: "ArrowRight" });
    expect(candle.querySelector(".tw-chart-tip")?.textContent).toContain("Tue");
  });
});
