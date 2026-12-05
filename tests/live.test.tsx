import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import {
  AnimatedNumber, BarChart, ChartGroup, DashboardGrid, Freshness, LineChart, RangeSelect, ThemeProvider, inRange, rangeFromPreset, useLiveData,
} from "../src/lib";
import type { ChartRange } from "../src/lib";

const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);
const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
/* The transparent hover targets, one per point, after the chart's own shapes. */
const targets = (chart: Element) => [...chart.querySelectorAll("svg rect[fill='transparent']")];

describe("ChartGroup", () => {
  it("shows the hovered point on every chart in the group, matched by name", () => {
    const { container } = wrap(
      <ChartGroup>
        <LineChart data={[1, 2, 3, 4, 5]} pointLabels={days} title="Runs" />
        {/* Different order of days: matching by name must still find Wed. */}
        <BarChart data={[5, 4, 3]} pointLabels={["Wed", "Thu", "Fri"]} title="Failures" />
      </ChartGroup>,
    );
    const [a, b] = container.querySelectorAll(".tw-chartwrap");
    fireEvent.mouseEnter(targets(a)[2]);
    const remote = b.querySelector(".tw-chart-tip.is-remote");
    expect(remote?.textContent).toContain("Wed");
    expect(remote?.textContent).toContain("5");
    fireEvent.mouseLeave(a);
    expect(b.querySelector(".tw-chart-tip")).toBeNull();
  });
  it("draws group and chart markers and lists them in the summary", () => {
    const { container } = wrap(
      <ChartGroup markers={[{ at: "Tue", label: "Deploy" }]}>
        <LineChart data={[1, 2, 3, 4, 5]} pointLabels={days} title="Runs" markers={[{ at: 4, label: "Outage", tone: "bad" }]} />
      </ChartGroup>,
    );
    expect(container.querySelectorAll(".tw-chart__marker")).toHaveLength(2);
    expect(container.querySelector(".tw-chart__marker--bad text")?.textContent).toBe("Outage");
    const id = container.querySelector(".tw-chartwrap")!.getAttribute("aria-describedby")!;
    expect(document.getElementById(id)?.textContent).toContain("Marked: Deploy (Tue); Outage (Fri).");
  });
  it("RangeSelect sets the group's range", () => {
    const seen: ChartRange[] = [];
    function T() {
      const [r, setR] = useState(() => rangeFromPreset("7d"));
      return <ChartGroup range={r} onRangeChange={(x) => { seen.push(x); setR(x); }}><RangeSelect /></ChartGroup>;
    }
    wrap(<T />);
    expect(screen.getByRole("radio", { name: "7 days" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("radio", { name: "30 days" }));
    expect(seen[0].preset).toBe("30d");
    expect(Math.round((+seen[0].end - +seen[0].start) / 864e5)).toBe(30);
    expect(screen.getByRole("radio", { name: "30 days" }).getAttribute("aria-checked")).toBe("true");
  });
  it("rangeFromPreset and inRange", () => {
    const r = rangeFromPreset("24h", Date.UTC(2026, 0, 2));
    expect(inRange(Date.UTC(2026, 0, 1, 12), r)).toBe(true);
    expect(inRange(Date.UTC(2025, 11, 31), r)).toBe(false);
  });
});

describe("live data", () => {
  it("AnimatedNumber gives screen readers the final value and lands on it", async () => {
    const { container, rerender } = render(<AnimatedNumber value={10} duration={50} />);
    rerender(<AnimatedNumber value={200} duration={50} />);
    expect(container.querySelector(".tw-sr")?.textContent).toBe("200");
    await waitFor(() => expect(container.querySelector("[aria-hidden]")?.textContent).toBe("200"));
  });
  it("useLiveData loads, keeps data when a reload fails, and reports the error", async () => {
    let fail = false;
    const load = vi.fn(async () => { if (fail) throw new Error("HTTP 503"); return 42; });
    let api: ReturnType<typeof useLiveData<number>> | null = null;
    function T() { api = useLiveData(load, { interval: 60_000 }); return <span>{api.data ?? "none"}</span>; }
    render(<T />);
    await screen.findByText("42");
    expect(api!.updatedAt).not.toBeNull();
    fail = true;
    await act(async () => { await api!.refresh(); });
    expect(screen.getByText("42")).toBeTruthy();
    expect(api!.error?.message).toBe("HTTP 503");
  });
  it("Freshness says when data is stale or a refresh failed", () => {
    const { container } = wrap(<>
      <Freshness updatedAt={Date.now() - 2_000} />
      <Freshness updatedAt={Date.now() - 10 * 60_000} staleAfter={60_000} />
      <Freshness updatedAt={Date.now() - 30_000} error="HTTP 503" />
    </>);
    const [fresh, stale, failed] = container.querySelectorAll(".tw-fresh");
    expect(fresh.textContent).toContain("Updated just now");
    expect(stale.className).toContain("is-stale");
    expect(stale.textContent).toContain("Stale · updated");
    expect(failed.textContent).toContain("HTTP 503");
  });
  it("DashboardGrid widgets show their freshness and refresh", () => {
    const refresh = vi.fn();
    wrap(<DashboardGrid layout={[]} widgets={[{ id: "a", title: "Queue", content: <p>x</p>, updatedAt: Date.now() - 1000, onRefresh: refresh }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Refresh now" }));
    expect(refresh).toHaveBeenCalled();
  });
});
