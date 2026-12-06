import { useState } from "react";
import { AvatarGroup, Badge, Button, Card, EventCalendar, Gantt, Icon, KanbanBoard, Progress, Tabs } from "../lib";
import type { CalendarEvent, GanttTask, KanbanColumn } from "../lib";

/* A product team planning the "Checkout 2.0" release. */
type Task = { id: string; title: string; owner: string; tag: "bug" | "feature" | "design" | "chore"; points: number; due?: string };
const TAG_TONE = { bug: "bad", feature: "accent", design: "warn", chore: "neutral" } as const;
const day = (offset: number, hour = 0, minute = 0) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, hour, minute); };
const TEAM = [
  { name: "Aoife Byrne", status: "online" as const }, { name: "Cian Walsh", status: "online" as const }, { name: "Niamh Kelly", status: "away" as const },
  { name: "Oisín Ryan" }, { name: "Saoirse Doyle", status: "busy" as const }, { name: "Fionn Murphy" },
];

export function ProjectShowcase() {
  const [view, setView] = useState<"board" | "timeline" | "calendar">("board");
  const [columns, setColumns] = useState<KanbanColumn<Task>[]>([
    { id: "backlog", title: "Backlog", items: [
      { id: "t1", title: "Apple Pay on the payment step", owner: "Cian", tag: "feature", points: 5 },
      { id: "t2", title: "Address lookup by Eircode", owner: "Niamh", tag: "feature", points: 3 },
      { id: "t3", title: "Remove the old coupon field", owner: "Fionn", tag: "chore", points: 1 },
    ] },
    { id: "todo", title: "To do", items: [
      { id: "t4", title: "Error states for declined cards", owner: "Saoirse", tag: "design", points: 2, due: "Thu" },
      { id: "t5", title: "Totals jump when shipping loads", owner: "Oisín", tag: "bug", points: 2 },
    ] },
    { id: "doing", title: "In progress", limit: 3, items: [
      { id: "t6", title: "One-page checkout layout", owner: "Aoife", tag: "feature", points: 8, due: "Fri" },
      { id: "t7", title: "Tax for EU countries", owner: "Cian", tag: "feature", points: 5 },
    ] },
    { id: "review", title: "In review", items: [
      { id: "t8", title: "Saved cards for returning customers", owner: "Niamh", tag: "feature", points: 5 },
    ] },
    { id: "done", title: "Done", items: [
      { id: "t9", title: "Checkout copy review", owner: "Saoirse", tag: "design", points: 1 },
      { id: "t10", title: "Double charge on slow networks", owner: "Oisín", tag: "bug", points: 3 },
    ] },
  ]);
  const [tasks, setTasks] = useState<GanttTask[]>([
    { id: "research", name: "Research and interviews", start: day(-14), end: day(-6), progress: 100, tone: "ok" },
    { id: "design", name: "Design", start: day(-7), end: day(2), progress: 80, deps: ["research"] },
    { id: "build", name: "Build checkout", start: day(0), end: day(14), progress: 35, deps: ["design"] },
    { id: "pay", name: "Payment providers", start: day(4), end: day(16), progress: 10, deps: ["design"] },
    { id: "test", name: "Beta with 5% of customers", start: day(17), end: day(24), deps: ["build", "pay"], tone: "warn" },
    { id: "launch", name: "Launch", start: day(25), end: day(26), deps: ["test"], tone: "neutral" },
  ]);
  const events: CalendarEvent[] = [
    { id: "e1", title: "Sprint planning", start: day(0, 10), end: day(0, 11), tone: "accent" },
    { id: "e2", title: "Design review", start: day(1, 14), end: day(1, 15) },
    { id: "e3", title: "Standup", start: day(2, 9, 30), end: day(2, 9, 45) },
    { id: "e4", title: "Payments call with Stripe", start: day(3, 16), end: day(3, 16, 30), tone: "warn" },
    { id: "e5", title: "Demo day", start: day(4, 15), end: day(4, 16), tone: "ok" },
    { id: "e6", title: "Beta starts", start: day(17), allDay: true, tone: "warn" },
    { id: "e7", title: "Launch", start: day(25), allDay: true, tone: "ok" },
  ];
  const all = columns.flatMap((c) => c.items);
  const donePts = columns.find((c) => c.id === "done")!.items.reduce((s, t) => s + t.points, 0);
  const totalPts = all.reduce((s, t) => s + t.points, 0);

  return (
    <div className="sc-project">
      <header className="sc-project__head">
        <div>
          <span className="tw-sub">Harbourline · Product</span>
          <h1 className="sc-h1">Checkout 2.0</h1>
        </div>
        <div className="sc-project__meta">
          <AvatarGroup people={TEAM} max={5} size="sm" label="Team, 6 people" />
          <div className="sc-project__progress"><Progress value={Math.round((donePts / totalPts) * 100)} label={`Sprint 14 · ${donePts} of ${totalPts} points done`} /></div>
          <Button icon={<Icon name="share" animate />}>Share</Button>
          <Button variant="primary" icon={<Icon name="plus" />}>New task</Button>
        </div>
      </header>

      <Tabs label="View" value={view} onChange={setView} items={[
        { id: "board", label: "Board", count: all.length }, { id: "timeline", label: "Timeline" }, { id: "calendar", label: "Calendar" },
      ]} />

      {view === "board" && (
        <KanbanBoard label="Sprint 14" columns={columns} onChange={setColumns} itemKey={(t) => t.id} itemLabel={(t) => t.title}
          renderCard={(t) => (
            <div className="sc-task">
              <span>{t.title}</span>
              <span className="sc-task__meta">
                <Badge tone={TAG_TONE[t.tag]}>{t.tag}</Badge>
                <span className="tw-sub tw-num">{t.points} pt</span>
                {t.due && <span className="tw-sub"><Icon name="calendar" size={12} /> {t.due}</span>}
                <span className="sc-task__owner tw-sub">{t.owner}</span>
              </span>
            </div>
          )} />
      )}
      {view === "timeline" && <Card padding="sm"><Gantt label="Checkout 2.0 plan" tasks={tasks} onChange={setTasks} /></Card>}
      {view === "calendar" && <Card padding="sm"><EventCalendar events={events} /></Card>}
    </div>
  );
}
