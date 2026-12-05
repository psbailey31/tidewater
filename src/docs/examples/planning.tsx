import { useState } from "react";
import { Badge, Button, Checklist, EventCalendar, Gantt, Input, KanbanBoard, SortableList, Tour, useLocalStorage } from "../../lib";
import type { CalendarEvent, ChecklistItem, GanttTask, KanbanColumn, TourStep } from "../../lib";

// #region setup
type Card = { id: string; title: string; owner: string; tag: "bug" | "feature" | "chore" };
const TAG_TONE = { bug: "bad", feature: "accent", chore: "neutral" } as const;
const day = (offset: number, hour = 0, minute = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, hour, minute);
};
// #endregion

// #region KanbanBoard
export function KanbanBoardExample() {
  const [columns, setColumns] = useState<KanbanColumn<Card>[]>([
    { id: "todo", title: "To do", items: [
      { id: "c1", title: "Fix the export that drops the last row", owner: "Aoife", tag: "bug" },
      { id: "c2", title: "Saved filters for the orders table", owner: "Cian", tag: "feature" },
      { id: "c3", title: "Remove unused icons", owner: "Niamh", tag: "chore" },
    ] },
    { id: "doing", title: "In progress", limit: 2, items: [
      { id: "c4", title: "Dark mode for the invoice PDF", owner: "Oisín", tag: "feature" },
    ] },
    { id: "done", title: "Done", items: [
      { id: "c5", title: "Upgrade the build image", owner: "Saoirse", tag: "chore" },
    ] },
  ]);
  return (
    <KanbanBoard label="Sprint board" columns={columns} onChange={setColumns}
      itemKey={(c) => c.id} itemLabel={(c) => c.title}
      renderCard={(c) => (
        <div style={{ display: "grid", gap: 6 }}>
          <span>{c.title}</span>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Badge tone={TAG_TONE[c.tag]}>{c.tag}</Badge>
            <span className="tw-sub">{c.owner}</span>
          </span>
        </div>
      )} />
  );
}
// #endregion

// #region SortableList
export function SortableListExample() {
  const [items, setItems] = useState([
    { id: "a", name: "Payments outage runbook", note: "Updated Tuesday" },
    { id: "b", name: "Onboarding checklist", note: "Updated last week" },
    { id: "c", name: "Quarter-end close", note: "Updated today" },
    { id: "d", name: "Vendor review", note: "Updated in March" },
  ]);
  return (
    <div style={{ maxWidth: 420 }}>
      <SortableList label="Pinned pages" items={items} onChange={setItems}
        itemKey={(i) => i.id} itemLabel={(i) => i.name}
        renderItem={(i, index) => (
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span>{index + 1}. {i.name}</span>
            <span className="tw-sub">{i.note}</span>
          </div>
        )} />
    </div>
  );
}
// #endregion

// #region Checklist
export function ChecklistExample() {
  const [items, setItems] = useState<ChecklistItem[]>([
    { id: "profile", label: "Add your company details", description: "Name, address and VAT number.", done: true },
    { id: "team", label: "Invite your team", description: "People you invite can see the dashboard.", done: false, action: <Button size="sm">Invite</Button> },
    { id: "source", label: "Connect a data source", description: "Orders, payments or a CSV file.", done: false, action: <Button size="sm">Connect</Button> },
    { id: "alert", label: "Set up one alert", done: false },
  ]);
  return (
    <Checklist title="Get started" items={items} doneMessage="You are all set. Nice work."
      onToggle={(id, done) => setItems((list) => list.map((i) => (i.id === id ? { ...i, done } : i)))} />
  );
}
// #endregion

// #region Tour
export function TourExample() {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useLocalStorage("tour-demo-seen", false);
  const steps: TourStep[] = [
    { target: "#tour-search", title: "Search everything", body: "Find an order, a customer or a report from one place." },
    { target: "#tour-new", title: "Create something", body: "New orders, invoices and reports start here.", placement: "top" },
    { title: "That is it", body: "You can run this tour again from the Help menu." },
  ];
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <Input id="tour-search" aria-label="Search" placeholder="Search…" style={{ maxWidth: 220 }} />
        <Button id="tour-new" variant="primary">New order</Button>
        <Button onClick={() => setOpen(true)}>{seen ? "Replay the tour" : "Start the tour"}</Button>
      </div>
      <Tour steps={steps} open={open} onClose={() => { setOpen(false); setSeen(true); }} />
    </div>
  );
}
// #endregion

// #region EventCalendar
export function EventCalendarExample() {
  const events: CalendarEvent[] = [
    { id: "e1", title: "Sprint planning", start: day(0, 10), end: day(0, 11, 30) },
    { id: "e2", title: "Design review", start: day(0, 10, 30), end: day(0, 11, 15), tone: "warn" },
    { id: "e3", title: "Release 2.4", start: day(2, 15), end: day(2, 16), tone: "ok" },
    { id: "e4", title: "Offsite", start: day(3), end: day(5), allDay: true, tone: "neutral" },
    { id: "e5", title: "Incident review", start: day(-2, 9), end: day(-2, 10), tone: "bad" },
    { id: "e6", title: "1:1 with Aoife", start: day(1, 14), end: day(1, 14, 30) },
    { id: "e7", title: "Standup", start: day(1, 9), end: day(1, 9, 15) },
    { id: "e8", title: "Retro", start: day(1, 16), end: day(1, 17) },
    { id: "e9", title: "Planning prep", start: day(1, 11), end: day(1, 12) },
  ];
  const [picked, setPicked] = useState<string>("Nothing chosen yet.");
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <EventCalendar events={events}
        onEventClick={(e) => setPicked(`Opened “${e.title}”.`)}
        onDayClick={(d) => setPicked(`New event on ${d.toLocaleString("en-IE", { dateStyle: "medium", timeStyle: d.getHours() ? "short" : undefined })}.`)} />
      <p className="tw-sub" role="status">{picked}</p>
    </div>
  );
}
// #endregion

// #region Gantt
export function GanttExample() {
  const [tasks, setTasks] = useState<GanttTask[]>([
    { id: "design", name: "Design", start: day(-6), end: day(2), progress: 100, tone: "ok" },
    { id: "build", name: "Build the API", start: day(3), end: day(16), progress: 40, deps: ["design"] },
    { id: "ui", name: "Build the screens", start: day(5), end: day(19), progress: 20, deps: ["design"] },
    { id: "test", name: "Test and fix", start: day(20), end: day(27), deps: ["build", "ui"], tone: "warn" },
    { id: "launch", name: "Launch", start: day(28), end: day(29), deps: ["test"], tone: "neutral" },
  ]);
  return <Gantt label="Project plan" tasks={tasks} onChange={setTasks} />;
}
// #endregion
