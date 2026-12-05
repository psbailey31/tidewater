import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checklist, EventCalendar, Gantt, KanbanBoard, SortableList, ThemeProvider, Tour, moveCard, reorderList } from "../src/lib";
import type { CalendarEvent, GanttTask, KanbanColumn } from "../src/lib";

type Card = { id: string; t: string };
const COLS: KanbanColumn<Card>[] = [
  { id: "a", title: "To do", items: [{ id: "1", t: "One" }, { id: "2", t: "Two" }, { id: "3", t: "Three" }] },
  { id: "b", title: "Doing", limit: 1, items: [{ id: "4", t: "Four" }] },
  { id: "c", title: "Done", items: [] },
];
const ids = (cols: KanbanColumn<Card>[]) => cols.map((c) => c.items.map((i) => i.id).join(""));

function Board({ onChange }: { onChange?: (c: KanbanColumn<Card>[]) => void }) {
  const [cols, setCols] = useState(COLS);
  return (
    <ThemeProvider>
      <KanbanBoard columns={cols} onChange={(c) => { setCols(c); onChange?.(c); }} itemKey={(i) => i.id} itemLabel={(i) => i.t}
        renderCard={(i) => <span>{i.t}</span>} />
      <div data-testid="state">{ids(cols).join("|")}</div>
    </ThemeProvider>
  );
}
const state = () => screen.getByTestId("state").textContent;

describe("moveCard and reorderList", () => {
  it("moves a card to another column and inside a column", () => {
    expect(ids(moveCard(COLS, (i) => i.id, "1", { col: 2, index: 0 }))).toEqual(["23", "4", "1"]);
    expect(ids(moveCard(COLS, (i) => i.id, "1", { col: 0, index: 3 }))).toEqual(["231", "4", ""]);
    expect(moveCard(COLS, (i) => i.id, "nope", { col: 0, index: 0 })).toBe(COLS);
  });
  it("reorders a copy", () => {
    const a = [1, 2, 3];
    expect(reorderList(a, 0, 2)).toEqual([2, 3, 1]);
    expect(a).toEqual([1, 2, 3]);
  });
});

describe("KanbanBoard", () => {
  it("moves a card with the keyboard and announces each step", async () => {
    const user = userEvent.setup();
    render(<Board />);
    screen.getByRole("listitem", { name: "One" }).focus();
    await user.keyboard(" ");
    expect(screen.getByRole("status").textContent).toMatch(/One picked up, position 1 of 3/);
    await user.keyboard("{ArrowDown}");
    expect(state()).toBe("213|4|");
    await user.keyboard("{ArrowRight}");
    // Doing is full (limit 1), so the card steps over it into Done.
    expect(state()).toBe("23|4|1");
    await user.keyboard("{ArrowRight}");
    await user.keyboard(" ");
    expect(screen.getByRole("status").textContent).toMatch(/One dropped in Done/);
  });
  it("keeps focus on the card when it changes column, and back", async () => {
    const user = userEvent.setup();
    render(<Board />);
    screen.getByRole("listitem", { name: "Three" }).focus();
    await user.keyboard(" {ArrowRight}");
    expect(state()).toBe("12|4|3");
    expect(document.activeElement).toBe(screen.getByRole("listitem", { name: "Three" }));
    await user.keyboard("{ArrowLeft}");
    expect(state()).toBe("312|4|");
  });
  it("Esc puts the card back", async () => {
    const user = userEvent.setup();
    render(<Board />);
    screen.getByRole("listitem", { name: "Two" }).focus();
    await user.keyboard(" {ArrowDown}");
    expect(state()).toBe("132|4|");
    await user.keyboard("{Escape}");
    expect(state()).toBe("123|4|");
    expect(screen.getByRole("status").textContent).toMatch(/Move cancelled/);
  });
  it("drops a dragged card at the end of another column", () => {
    const onChange = vi.fn();
    render(<Board onChange={onChange} />);
    const card = screen.getByRole("listitem", { name: "One" });
    const data = { setData: vi.fn(), effectAllowed: "" };
    fireEvent.dragStart(card, { dataTransfer: data });
    const lists = screen.getAllByRole("list");
    fireEvent.dragOver(lists[2], { dataTransfer: data });
    fireEvent.drop(lists[2], { dataTransfer: data });
    expect(state()).toBe("23|4|1");
  });
  it("refuses a drop into a full column", () => {
    render(<Board />);
    const card = screen.getByRole("listitem", { name: "One" });
    const data = { setData: vi.fn(), effectAllowed: "" };
    fireEvent.dragStart(card, { dataTransfer: data });
    const lists = screen.getAllByRole("list");
    fireEvent.dragOver(lists[1], { dataTransfer: data });
    fireEvent.drop(lists[1], { dataTransfer: data });
    expect(state()).toBe("123|4|");
  });
  it("shows the count against the limit and a message in an empty column", () => {
    render(<Board />);
    expect(screen.getByText("1 of 1")).toBeTruthy();
    expect(screen.getByText("Nothing here")).toBeTruthy();
  });
});

describe("SortableList", () => {
  function List() {
    const [items, set] = useState([{ id: "a", n: "Alpha" }, { id: "b", n: "Beta" }, { id: "c", n: "Gamma" }]);
    return (
      <ThemeProvider>
        <SortableList items={items} onChange={set} itemKey={(i) => i.id} itemLabel={(i) => i.n} renderItem={(i) => <span>{i.n}</span>} />
        <div data-testid="order">{items.map((i) => i.n).join(",")}</div>
      </ThemeProvider>
    );
  }
  it("reorders from the grip with the keyboard, and Esc restores", async () => {
    const user = userEvent.setup();
    render(<List />);
    screen.getByRole("button", { name: "Reorder Alpha" }).focus();
    await user.keyboard(" {ArrowDown}{ArrowDown}");
    expect(screen.getByTestId("order").textContent).toBe("Beta,Gamma,Alpha");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Reorder Alpha" }));
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("order").textContent).toBe("Alpha,Beta,Gamma");
  });
  it("keeps the new order when dropped", async () => {
    const user = userEvent.setup();
    render(<List />);
    screen.getByRole("button", { name: "Reorder Gamma" }).focus();
    await user.keyboard(" {ArrowUp} ");
    expect(screen.getByTestId("order").textContent).toBe("Alpha,Gamma,Beta");
  });
  it("moves a dragged row to the end", () => {
    render(<List />);
    const rows = screen.getAllByRole("listitem");
    const data = { setData: vi.fn(), effectAllowed: "" };
    fireEvent.dragStart(rows[0], { dataTransfer: data });
    fireEvent.dragOver(screen.getByRole("list"), { dataTransfer: data });
    fireEvent.drop(screen.getByRole("list"), { dataTransfer: data });
    expect(screen.getByTestId("order").textContent).toBe("Beta,Gamma,Alpha");
  });
});

describe("Checklist", () => {
  const items = [
    { id: "a", label: "First", done: true },
    { id: "b", label: "Second", done: false, action: <button>Do it</button> },
  ];
  it("shows progress and reports toggles", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<ThemeProvider><Checklist items={items} onToggle={onToggle} /></ThemeProvider>);
    expect(screen.getByText("1 of 2 done")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("50");
    await user.click(screen.getByRole("checkbox", { name: /Second/ }));
    expect(onToggle).toHaveBeenCalledWith("b", true);
    expect(screen.getByText("Do it")).toBeTruthy();
  });
  it("is read-only without onToggle and says which steps are done", () => {
    render(<ThemeProvider><Checklist items={items} /></ThemeProvider>);
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(screen.getByText(", done")).toBeTruthy();
    expect(screen.getByText(", to do")).toBeTruthy();
  });
  it("collapses, dismisses and shows the done message", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const all = items.map((i) => ({ ...i, done: true }));
    render(<ThemeProvider><Checklist items={all} onDismiss={onDismiss} doneMessage="All set" /></ThemeProvider>);
    expect(screen.getByText("All set")).toBeTruthy();
    const toggle = screen.getByRole("button", { name: "Hide checklist" });
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalled();
  });
});

describe("Tour", () => {
  function Host({ onClose }: { onClose: (r: string) => void }) {
    return (
      <ThemeProvider>
        <button id="t1">First target</button>
        <Tour open onClose={onClose} steps={[
          { target: "#t1", title: "Step one", body: "Look here" },
          { target: "#missing", title: "Step two", body: "Nothing to point at" },
        ]} />
      </ThemeProvider>
    );
  }
  it("walks through the steps and finishes", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Host onClose={onClose} />);
    const dialog = screen.getByRole("dialog", { name: "Step one" });
    expect(within(dialog).getByText("Step 1 of 2")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "Step two" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("dialog", { name: "Step one" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Finish" }));
    expect(onClose).toHaveBeenCalledWith("finish");
  });
  it("skips with Esc and with the button", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Host onClose={onClose} />);
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenLastCalledWith("skip");
    await user.click(screen.getByRole("button", { name: "Skip tour" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
  it("renders nothing when closed", () => {
    render(<ThemeProvider><Tour open={false} onClose={() => {}} steps={[{ title: "x", body: "y" }]} /></ThemeProvider>);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("EventCalendar", () => {
  const events: CalendarEvent[] = [
    { id: "1", title: "Planning", start: new Date(2026, 11, 9, 10), end: new Date(2026, 11, 9, 11) },
    { id: "2", title: "Offsite", start: new Date(2026, 11, 10), end: new Date(2026, 11, 11), allDay: true },
    { id: "3", title: "Standup", start: new Date(2026, 11, 9, 10, 30), end: new Date(2026, 11, 9, 10, 45) },
    { id: "4", title: "Extra A", start: new Date(2026, 11, 15, 9) },
    { id: "5", title: "Extra B", start: new Date(2026, 11, 15, 10) },
    { id: "6", title: "Extra C", start: new Date(2026, 11, 15, 11) },
    { id: "7", title: "Extra D", start: new Date(2026, 11, 15, 12) },
  ];
  const D = new Date(2026, 11, 9);
  it("shows the month, events as buttons, and a multi-day event on each day", async () => {
    const user = userEvent.setup();
    const onEventClick = vi.fn();
    render(<ThemeProvider><EventCalendar events={events} date={D} onEventClick={onEventClick} /></ThemeProvider>);
    expect(screen.getByRole("heading", { name: /December 2026/ })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^Offsite/ })).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: /^Planning/ }));
    expect(onEventClick).toHaveBeenCalledWith(events[0]);
  });
  it("folds crowded days into +N more, which opens the week", async () => {
    const user = userEvent.setup();
    render(<ThemeProvider><EventCalendar events={events} defaultDate={D} maxPerDay={3} /></ThemeProvider>);
    await user.click(screen.getByRole("button", { name: "1 more" }));
    expect(screen.getByRole("radio", { name: "Week", checked: true })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Extra D/ })).toBeTruthy();
  });
  it("moves by month and returns to today", async () => {
    const user = userEvent.setup();
    const onDateChange = vi.fn();
    render(<ThemeProvider><EventCalendar events={[]} defaultDate={D} onDateChange={onDateChange} /></ThemeProvider>);
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: /January 2027/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Previous" }));
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByRole("heading", { name: /November 2026/ })).toBeTruthy();
    expect(onDateChange).toHaveBeenCalledTimes(3);
    expect(screen.getByText("No events")).toBeTruthy();
  });
  it("lays out overlapping week events side by side and reports slot clicks", async () => {
    const user = userEvent.setup();
    const onDayClick = vi.fn();
    render(<ThemeProvider><EventCalendar events={events} date={D} view="week" onDayClick={onDayClick} /></ThemeProvider>);
    const a = screen.getByRole("button", { name: /^Planning/ }).style;
    const b = screen.getByRole("button", { name: /^Standup/ }).style;
    expect(a.width).toBe("50%");
    expect(b.width).toBe("50%");
    expect(a.left).not.toBe(b.left);
    expect(screen.getAllByRole("button", { name: /^Offsite/ }).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: /New event on Wednesday, December 9 09:00/ }));
    expect(onDayClick.mock.calls[0][0]).toEqual(new Date(2026, 11, 9, 9));
  });
});

describe("Gantt", () => {
  const T0 = new Date(2026, 11, 7);
  const tasks: GanttTask[] = [
    { id: "a", name: "Design", start: T0, end: new Date(2026, 11, 9), progress: 50 },
    { id: "b", name: "Build", start: new Date(2026, 11, 10), end: new Date(2026, 11, 14), deps: ["a"] },
  ];
  function Host({ onChange }: { onChange?: (t: GanttTask[]) => void }) {
    const [t, set] = useState(tasks);
    return <ThemeProvider><Gantt tasks={t} onChange={(n) => { set(n); onChange?.(n); }} /></ThemeProvider>;
  }
  it("names each bar with dates, progress and dependencies", () => {
    render(<Host />);
    expect(screen.getByRole("button", { name: /Design, Dec 7 to Dec 9, 50% done/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Build.*Depends on Design/ })).toBeTruthy();
  });
  it("moves a task a day with the arrows and changes its length with Shift", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Host onChange={onChange} />);
    screen.getByRole("button", { name: /^Design/ }).focus();
    await user.keyboard("{ArrowRight}");
    let t = onChange.mock.lastCall![0] as GanttTask[];
    expect(t[0].start).toEqual(new Date(2026, 11, 8));
    expect(t[0].end).toEqual(new Date(2026, 11, 10));
    await user.keyboard("{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}");
    t = onChange.mock.lastCall![0] as GanttTask[];
    expect(t[0].end).toEqual(new Date(2026, 11, 8));
    // A task is never shorter than one day.
    await user.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    t = onChange.mock.lastCall![0] as GanttTask[];
    expect(t[0].end >= t[0].start).toBe(true);
  });
  it("is read-only without onChange", async () => {
    const user = userEvent.setup();
    const onTaskClick = vi.fn();
    render(<ThemeProvider><Gantt tasks={tasks} onTaskClick={onTaskClick} /></ThemeProvider>);
    screen.getByRole("button", { name: /^Design/ }).focus();
    await user.keyboard("{ArrowRight}");
    await user.click(screen.getByRole("button", { name: /^Build/ }));
    expect(onTaskClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/Arrow keys move/)).toBeNull();
  });
  it("switches scale", async () => {
    const user = userEvent.setup();
    render(<Host />);
    await user.click(screen.getByRole("radio", { name: "Days" }));
    expect(screen.getByRole("radio", { name: "Days", checked: true })).toBeTruthy();
  });
});
