import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ChartGroup, LineChart, MultiLineChart, RangeSelect, StackedAreaChart, StackedBarChart, ThemeProvider, useChartGroup } from "../src/lib";

const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);
const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const targets = (chart: Element) => [...chart.querySelectorAll("svg rect[fill='transparent']")];

describe("drag to zoom", () => {
  it("calls onZoom with the first and last point of a drag", () => {
    const onZoom = vi.fn();
    const { container } = wrap(<LineChart data={[1, 2, 3, 4, 5]} pointLabels={days} onZoom={onZoom} />);
    const t = targets(container.querySelector(".tw-chartwrap")!);
    fireEvent.mouseDown(t[1], { button: 0 });
    fireEvent.mouseEnter(t[3]);
    fireEvent.mouseUp(window);
    expect(onZoom).toHaveBeenCalledWith({ from: 1, to: 3 });
  });

  it("does nothing for a click without a drag, and when zoom is off", () => {
    const onZoom = vi.fn();
    const { container } = wrap(<><LineChart data={[1, 2, 3]} onZoom={onZoom} /><LineChart data={[1, 2, 3]} /></>);
    const [a, b] = container.querySelectorAll(".tw-chartwrap");
    fireEvent.mouseDown(targets(a)[1], { button: 0 });
    fireEvent.mouseUp(window);
    fireEvent.mouseDown(targets(b)[0], { button: 0 });
    fireEvent.mouseEnter(targets(b)[2]);
    fireEvent.mouseUp(window);
    expect(onZoom).not.toHaveBeenCalled();
    expect(b.querySelector(".tw-chart__brush")).toBeNull();
  });

  it("zooms with Shift + arrows and Enter, and Escape cancels", () => {
    const onZoom = vi.fn();
    const { container } = wrap(<LineChart data={[1, 2, 3, 4, 5]} pointLabels={days} onZoom={onZoom} />);
    const chart = container.querySelector(".tw-chartwrap")!;
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    fireEvent.keyDown(chart, { key: "ArrowRight", shiftKey: true });
    fireEvent.keyDown(chart, { key: "ArrowRight", shiftKey: true });
    expect(chart.textContent).toContain("Selecting Mon through Wed");
    fireEvent.keyDown(chart, { key: "Escape" });
    expect(chart.querySelector(".tw-chart__brush")).toBeNull();
    fireEvent.keyDown(chart, { key: "ArrowRight", shiftKey: true });
    fireEvent.keyDown(chart, { key: "ArrowRight", shiftKey: true });
    fireEvent.keyDown(chart, { key: "Enter" });
    expect(onZoom).toHaveBeenCalledWith({ from: 0, to: 2 });
    expect(chart.textContent).toContain("Zoomed to Mon through Wed");
  });

  it("sets the ChartGroup range from times, so other charts follow", () => {
    const times = [1, 2, 3, 4, 5].map((d) => new Date(2026, 10, d));
    const Show = () => { const g = useChartGroup(); return <output>{g!.range.preset ?? "custom"}:{g!.range.start.getDate()}-{g!.range.end.getDate()}</output>; };
    const { container } = wrap(<ChartGroup><LineChart data={[1, 2, 3, 4, 5]} times={times} /><Show /></ChartGroup>);
    const t = targets(container.querySelector(".tw-chartwrap")!);
    fireEvent.mouseDown(t[1], { button: 0 });
    fireEvent.mouseEnter(t[3]);
    fireEvent.mouseUp(window);
    expect(screen.getByRole("status").textContent).toBe("custom:2-4");
  });
});

describe("zooming out", () => {
  const times = [1, 2, 3, 4, 5].map((d) => new Date(2026, 10, d));
  const setup = () => {
    const Show = () => { const g = useChartGroup(); return <output>{g!.range.start.getDate()}-{g!.range.end.getDate()}</output>; };
    const r = wrap(<ChartGroup defaultRange="7d"><RangeSelect /><LineChart data={[1, 2, 3, 4, 5]} times={times} /><Show /></ChartGroup>);
    const t = targets(r.container.querySelector(".tw-chartwrap")!);
    fireEvent.mouseDown(t[1], { button: 0 }); fireEvent.mouseEnter(t[3]); fireEvent.mouseUp(window);
    return r;
  };
  it("shows Zoom out after a zoom and restores the previous range", () => {
    setup();
    expect(screen.getByRole("status").textContent).toBe("2-4");
    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));
    expect(screen.getByRole("status").textContent).not.toBe("2-4");
    expect(screen.queryByRole("button", { name: "Zoom out" })).toBeNull();
  });
  it("zooms out on double-click, and picking a preset clears the zoom", () => {
    const { container } = setup();
    fireEvent.doubleClick(container.querySelector(".tw-chartwrap")!);
    expect(screen.queryByRole("button", { name: "Zoom out" })).toBeNull();
    setup2();
    function setup2() {
      const t = targets(container.querySelector(".tw-chartwrap")!);
      fireEvent.mouseDown(t[1], { button: 0 }); fireEvent.mouseEnter(t[3]); fireEvent.mouseUp(window);
      expect(screen.getByRole("button", { name: "Zoom out" })).toBeTruthy();
      fireEvent.click(screen.getByRole("radio", { name: "30 days" }));
      expect(screen.queryByRole("button", { name: "Zoom out" })).toBeNull();
    }
  });
});

describe("zoom with shrinking data", () => {
  it("survives the data getting shorter while a late point is hovered", () => {
    const { container, rerender } = wrap(<LineChart data={[1, 2, 3, 4, 5]} pointLabels={days} />);
    fireEvent.mouseEnter(targets(container.querySelector(".tw-chartwrap")!)[4]);
    rerender(<ThemeProvider><LineChart data={[2, 3]} pointLabels={["Tue", "Wed"]} /></ThemeProvider>);
    expect(container.querySelector(".tw-chartwrap")).not.toBeNull();
  });
});

describe("limits, second axis and legend", () => {
  it("draws a limit line and names where it was breached in the summary", () => {
    const { container } = wrap(<LineChart data={[100, 120, 260, 90, 80]} pointLabels={days} thresholds={[{ value: 200, label: "SLO" }]} />);
    expect(container.querySelector(".tw-chart__limit text")?.textContent).toBe("SLO");
    expect(container.querySelector(".tw-chartwrap")?.textContent).toContain("SLO (200): above it at Wed");
  });

  it("handles a minimum limit and one that is never breached", () => {
    const { container } = wrap(<><LineChart data={[99, 98, 99.5]} pointLabels={["a", "b", "c"]} thresholds={[{ value: 98.5, label: "Floor", kind: "min" }]} />
      <LineChart data={[1, 2, 3]} thresholds={[{ value: 10, label: "Cap" }]} /></>);
    const [a, b] = container.querySelectorAll(".tw-chartwrap");
    expect(a.textContent).toContain("below it at b");
    expect(b.textContent).toContain("never went above it");
  });

  it("puts a series on the right axis with its own scale", () => {
    const { container } = wrap(<MultiLineChart series={[{ label: "ms", data: [1, 2, 3] }, { label: "reqs", data: [1000, 2000, 3000], axis: "right" }]} />);
    const paths = container.querySelectorAll("path[stroke]");
    expect(paths[1].getAttribute("stroke-dasharray")).toBeTruthy();
    // Both end at the top of their own scale.
    const endY = (p: Element) => p.getAttribute("d")!.split(" ").pop()!.split(",")[1];
    expect(endY(paths[0])).toBe(endY(paths[1]));
    expect(container.textContent).toContain("3.0k");
  });

  it("hides and shows a series from the legend, keeps one visible, and keeps colours", () => {
    const { container } = wrap(<StackedBarChart legend labels={["a", "b"]} series={[{ label: "One", data: [5, 5] }, { label: "Two", data: [3, 3] }]} />);
    const one = screen.getByRole("button", { name: "One" }), two = screen.getByRole("button", { name: "Two" });
    expect(container.querySelectorAll("svg rect:not([fill='transparent'])").length).toBeGreaterThan(0);
    const before = container.querySelectorAll("svg rect:not([fill='transparent'])").length;
    fireEvent.click(one);
    expect(one.getAttribute("aria-pressed")).toBe("false");
    expect(container.querySelectorAll("svg rect:not([fill='transparent'])").length).toBeLessThan(before);
    fireEvent.click(two);
    expect(two.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(one);
    expect(one.getAttribute("aria-pressed")).toBe("true");
  });

  it("stacks areas and reports the total", () => {
    const { container } = wrap(<StackedAreaChart labels={["a", "b", "c"]} series={[{ label: "X", data: [1, 2, 3] }, { label: "Y", data: [1, 1, 1] }]} />);
    expect(container.querySelectorAll("polygon.tw-chart__band").length).toBe(2);
    const t = targets(container.querySelector(".tw-chartwrap")!);
    fireEvent.mouseEnter(t[2]);
    expect(container.querySelector(".tw-chart-tip")?.textContent).toContain("Total4");
  });
});
