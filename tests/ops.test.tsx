import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CronBuilder, IncidentTimeline, PipelineGraph, SloBurnDown, ThemeProvider, UptimeBar, describeCron, nextCronRuns, parseCron, uptimePercent } from "../src/lib";
import type { Incident, PipelineStep } from "../src/lib";

describe("cron", () => {
  it("parses fields, names and steps", () => {
    const r = parseCron("*/15 9-17 * jan-mar mon-fri");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.fields.minute.values).toEqual([0, 15, 30, 45]);
      expect(r.fields.hour.values).toHaveLength(9);
      expect(r.fields.month.values).toEqual([1, 2, 3]);
      expect(r.fields.dow.values).toEqual([1, 2, 3, 4, 5]);
    }
    const sun = parseCron("0 0 * * 7");
    expect(sun.ok && sun.fields.dow.values).toEqual([0]);
  });
  it("rejects bad expressions with a reason", () => {
    expect(parseCron("* * * *")).toMatchObject({ ok: false });
    expect(parseCron("61 * * * *")).toMatchObject({ ok: false, error: expect.stringContaining("Minute") });
    expect(parseCron("*/0 * * * *")).toMatchObject({ ok: false });
    expect(parseCron("a * * * *")).toMatchObject({ ok: false });
    expect(describeCron("* * * *")).toMatch(/five fields/);
  });
  it("describes common schedules in words", () => {
    expect(describeCron("* * * * *")).toBe("Every minute");
    expect(describeCron("*/5 * * * *")).toBe("Every 5 minutes");
    expect(describeCron("0 * * * *")).toBe("Every hour, on the hour");
    expect(describeCron("30 * * * *")).toBe("At minute 30 of every hour");
    expect(describeCron("0 9 * * *")).toBe("At 09:00, every day");
    expect(describeCron("0 9 * * 1-5")).toBe("At 09:00, on weekdays");
    expect(describeCron("0 9 * * 1")).toBe("At 09:00, on Mondays");
    expect(describeCron("0 9 1 * *")).toBe("At 09:00, on the 1st of the month");
    expect(describeCron("0 0 * * 0,6")).toBe("At 00:00, on weekends");
    expect(describeCron("0 8 15 6 *")).toBe("At 08:00, on the 15th of the month in June");
    expect(describeCron("*/15 9-17 * * 1-5")).toBe("Every 15 minutes, during 09:00 to 17:59, on weekdays");
    expect(describeCron("0 9,17 * * *")).toBe("At 09:00 and 17:00, every day");
  });
  it("finds the next runs", () => {
    const from = new Date(2026, 11, 5, 10, 20); // Saturday 5 Dec 2026
    const runs = nextCronRuns("0 9 * * 1-5", 3, from);
    expect(runs.map((d) => [d.getMonth(), d.getDate(), d.getHours()])).toEqual([[11, 7, 9], [11, 8, 9], [11, 9, 9]]);
    expect(nextCronRuns("*/30 * * * *", 2, from).map((d) => d.getMinutes())).toEqual([30, 0]);
    expect(nextCronRuns("0 0 29 2 *", 1, from)[0].getFullYear()).toBe(2028);
    expect(nextCronRuns("nope", 3, from)).toEqual([]);
  });
  it("uses either day field when both are set", () => {
    const from = new Date(2026, 11, 5);
    const r = nextCronRuns("0 0 10 * 1", 3, from).map((d) => d.getDate());
    expect(r).toEqual([7, 10, 14]);
  });
});

function Cron({ start = "0 9 * * 1-5", onChange }: { start?: string; onChange?: (v: string) => void }) {
  const [v, setV] = useState(start);
  return <ThemeProvider><CronBuilder value={v} onChange={(x) => { setV(x); onChange?.(x); }} now={new Date(2026, 11, 5, 10, 0)} /></ThemeProvider>;
}

describe("CronBuilder", () => {
  it("reads the schedule back and lists upcoming runs", () => {
    render(<Cron />);
    expect(screen.getByRole("status").textContent).toContain("At 09:00, on weekdays");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
  it("applies a preset", async () => {
    const onChange = vi.fn();
    render(<Cron onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Hourly" }));
    expect(onChange).toHaveBeenLastCalledWith("0 * * * *");
    expect(screen.getByRole("status").textContent).toContain("Every hour");
  });
  it("edits one field", () => {
    const onChange = vi.fn();
    render(<Cron onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Hour"), { target: { value: "14" } });
    expect(onChange).toHaveBeenLastCalledWith("0 14 * * 1-5");
  });
  it("flags an invalid expression", () => {
    render(<Cron start="99 * * * *" />);
    expect(screen.getByRole("status").textContent).toMatch(/Minute must be/);
    expect(screen.getByLabelText("Expression").getAttribute("aria-invalid")).toBe("true");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});

describe("UptimeBar", () => {
  const days = [
    { date: "Mon", status: "up" as const, uptime: 100 },
    { date: "Tue", status: "down" as const, uptime: 90, note: "Failover" },
    { date: "Wed", status: "degraded" as const },
    { date: "Thu", status: "unknown" as const },
  ];
  it("computes the total from days with data", () => {
    expect(uptimePercent(days)).toBeCloseTo((100 + 90 + 99) / 3);
    expect(uptimePercent([{ date: "x", status: "unknown" }])).toBeNull();
  });
  it("summarises for screen readers and lists bad days", () => {
    render(<UptimeBar days={days} label="API" />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("API: 96.33% available over 4 days, 1 outage, 1 degraded");
    expect(screen.getByText(/Tue: Outage. Failover/)).toBeTruthy();
    expect(screen.getByText(/Wed: Degraded/)).toBeTruthy();
  });
});

const STEPS: PipelineStep[] = [
  { id: "a", name: "Build", status: "success", duration: 5000 },
  { id: "b", name: "Test", status: "failed", duration: 61000, deps: ["a"] },
  { id: "c", name: "Lint", status: "success", deps: ["a"] },
  { id: "d", name: "Ship", status: "skipped", deps: ["b", "c"] },
];

describe("PipelineGraph", () => {
  it("names each step with status, time and dependencies", () => {
    render(<PipelineGraph steps={STEPS} />);
    expect(screen.getByRole("group", { name: "Test: failed, 1m 1s, after Build" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Ship: skipped, after Test and Lint" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Pipeline: 1 failed, 2 passed, 1 skipped" })).toBeTruthy();
  });
  it("lays steps out in dependency columns", () => {
    render(<PipelineGraph steps={STEPS} />);
    const left = (name: RegExp) => Number((screen.getByRole("group", { name }) as HTMLElement).style.left.replace("px", ""));
    expect(left(/^Build/)).toBeLessThan(left(/^Test/));
    expect(left(/^Test/)).toBe(left(/^Lint/));
    expect(left(/^Test/)).toBeLessThan(left(/^Ship/));
  });
  it("makes steps buttons when clickable", async () => {
    const onStepClick = vi.fn();
    render(<PipelineGraph steps={STEPS} onStepClick={onStepClick} selected="b" />);
    const b = screen.getByRole("button", { name: /^Test/ });
    expect(b.getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(b);
    expect(onStepClick).toHaveBeenCalledWith(STEPS[1]);
  });
  it("does not hang on a cycle", () => {
    render(<PipelineGraph steps={[{ id: "x", name: "X", status: "queued", deps: ["y"] }, { id: "y", name: "Y", status: "queued", deps: ["x"] }]} />);
    expect(screen.getByRole("group", { name: /^X/ })).toBeTruthy();
  });
});

describe("SloBurnDown", () => {
  const day = (bad: number) => ({ total: 10000, bad });
  it("says how much budget is left and when it runs out", () => {
    // 99.9% of 10000 over 10 days: budget 100. 20 bad a day burns 2x too fast.
    render(<SloBurnDown days={[day(20), day(20), day(20)]} target={99.9} windowDays={10} />);
    const s = screen.getByRole("status").textContent!;
    expect(s).toContain("40% of the error budget is left after 3 of 10 days");
    expect(s).toContain("burning at 2.0×");
    expect(s).toContain("runs out on day 5");
    expect(screen.getByText("Burning fast")).toBeTruthy();
  });
  it("is on track when the pace is slow", () => {
    render(<SloBurnDown days={[day(1), day(2), day(1)]} target={99.9} windowDays={10} />);
    expect(screen.getByText("On track")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("lasts the whole window");
  });
  it("reports an exhausted budget", () => {
    render(<SloBurnDown days={[day(60), day(60)]} target={99.9} windowDays={10} />);
    expect(screen.getByText("Exhausted")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("used up");
  });
  it("reads single days with the arrow keys", async () => {
    render(<SloBurnDown days={[day(10), day(30)]} target={99.9} windowDays={10} />);
    const plot = screen.getByRole("group", { name: /chart/ });
    plot.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("status").textContent).toContain("Day 1: 90% of the budget left. 10 of 10,000 failed");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("status").textContent).toContain("after 2 of 10 days");
  });
  it("handles no data", () => {
    render(<SloBurnDown days={[]} target={99.9} />);
    expect(screen.getByRole("status").textContent).toBe("No data yet.");
  });
});

const NOW = new Date(2026, 11, 5, 12, 0);
const at = (h: number, m = 0) => new Date(2026, 11, 5, h, m);
const INC: Incident[] = [
  { id: "old", title: "Old outage", severity: "critical", status: "resolved", start: at(1), end: at(2, 30), updates: [{ at: at(1), text: "Down." }] },
  { id: "now", title: "Slow checkout", severity: "major", status: "monitoring", start: at(10), affected: ["Checkout"],
    updates: [{ at: at(11), status: "monitoring", text: "Fix is out." }, { at: at(10, 5), status: "investigating", text: "Looking." }] },
];

describe("IncidentTimeline", () => {
  it("lists newest first and opens unresolved incidents", () => {
    render(<IncidentTimeline incidents={INC} now={NOW} />);
    const heads = screen.getAllByRole("button");
    expect(heads[0].textContent).toContain("Slow checkout");
    expect(heads[0].getAttribute("aria-expanded")).toBe("true");
    expect(heads[1].getAttribute("aria-expanded")).toBe("false");
    expect(heads[0].textContent).toContain("open for 2h");
    expect(heads[1].textContent).toContain("lasted 1h 30m");
    expect(heads[0].textContent).toContain("major");
  });
  it("shows updates oldest first and toggles", async () => {
    render(<IncidentTimeline incidents={INC} now={NOW} />);
    const texts = screen.getAllByText(/Looking\.|Fix is out\./).map((e) => e.textContent);
    expect(texts).toEqual(["Looking.", "Fix is out."]);
    expect(screen.getByText("Affected: Checkout")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /Old outage/ }));
    expect(screen.getByText("Down.")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /Slow checkout/ }));
    expect(screen.queryByText("Fix is out.")).toBeNull();
  });
  it("shows a message when empty", () => {
    render(<IncidentTimeline incidents={[]} />);
    expect(screen.getByRole("status").textContent).toBe("No incidents in this period.");
  });
});
