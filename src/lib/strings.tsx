import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";

/* Every piece of fixed interface text in the kit. Pass a partial object to
   <ThemeProvider strings={...}> (or <StringsProvider>) to translate or reword. */
export const defaultStrings = {
  // Fields and pickers
  select: "Select…",
  add: "Add…",
  pickDate: "Pick a date",
  pickRange: "Pick dates",
  pickTime: "Pick a time",
  noMatches: "No matches",
  noMatchesFor: (q: string) => `No matches for “${q}”`,
  clear: "Clear",
  clearSearch: "Clear search",
  clearDate: "Clear date",
  remove: (name: string) => `Remove ${name}`,
  decrease: "Decrease",
  increase: "Increase",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  showPassword: "Show password",
  hidePassword: "Hide password",
  capsLock: "Caps Lock is on",
  digit: (n: number, of: number) => `Digit ${n} of ${of}`,
  // Files
  dropFiles: "Drop files here",
  or: "or",
  browse: "browse",
  upTo: (size: string) => `Up to ${size} each`,
  notAdded: (names: string[]) => `${names.join(", ")} ${names.length === 1 ? "was" : "were"} not added (type or size).`,
  // Overlays and feedback
  close: "Close",
  dismiss: "Dismiss",
  confirm: "Confirm",
  cancel: "Cancel",
  notifications: "Notifications",
  loading: "Loading",
  somethingWrong: "Something went wrong",
  tryAgain: "Try again",
  commandPlaceholder: "Type a command or search…",
  commandPalette: "Command palette",
  move: "move",
  run: "run",
  copy: "Copy",
  copied: "Copied",
  // Tables and navigation
  nothingHere: "Nothing here",
  noRows: "No rows match.",
  selectAll: "Select all",
  selectRow: (id: string) => `Select ${id}`,
  previousPage: "Previous page",
  nextPage: "Next page",
  showing: (from: number, to: number, total: number) => (total === 0 ? "No rows" : `Showing ${from}–${to} of ${total}`),
  columns: "Columns",
  selectedCount: (n: number) => `${n} selected`,
  clearSelection: "Clear selection",
  selectAllRows: (n: number) => `Select all ${n} rows`,
  bulkActions: "Bulk actions",
  resizeColumn: (name: string) => `Resize ${name} column`,
  moveColumn: (name: string) => `Move ${name} column. Use the left and right arrow keys.`,
  columnMoved: (name: string, pos: number, of: number) => `${name} moved to position ${pos} of ${of}`,
  toggleGroup: (name: string) => `Show or hide ${name}`,
  total: "Total",
  tableRows: (n: number) => `Table, ${n} rows`,
  views: "Views",
  viewModified: "changed",
  defaultView: "Default view",
  saveView: "Save view",
  viewName: "View name",
  saveAsNewView: "Save as new view",
  updateView: (name: string) => `Update “${name}”`,
  deleteView: (name: string) => `Delete view ${name}`,
  noViews: "No saved views yet",
  search: "Search",
  mainNav: "Main",
  openMenu: "Open menu",
  resize: "Resize panels",
  // Boards and planning
  grabHint: "Press Space to pick up, arrow keys to move, Space to drop, Esc to cancel.",
  grabbed: (name: string, pos: number, of: number) => `${name} picked up, position ${pos} of ${of}.`,
  movedTo: (name: string, pos: number, of: number, where?: string) => `${name} moved to ${where ? `${where}, ` : ""}position ${pos} of ${of}.`,
  dropped: (name: string, pos: number, of: number, where?: string) => `${name} dropped in ${where ? `${where}, ` : ""}position ${pos} of ${of}.`,
  cancelledMove: (name: string) => `Move cancelled. ${name} is back where it was.`,
  dragHandle: (name: string) => `Reorder ${name}`,
  emptyColumn: "Nothing here",
  limitOf: (n: number, limit: number) => `${n} of ${limit}`,
  stepsDone: (done: number, total: number) => `${done} of ${total} done`,
  showChecklist: "Show checklist",
  hideChecklist: "Hide checklist",
  tourStep: (n: number, of: number) => `Step ${n} of ${of}`,
  back: "Back",
  next: "Next",
  finish: "Finish",
  skipTour: "Skip tour",
  today: "Today",
  previous: "Previous",
  monthView: "Month",
  weekView: "Week",
  allDay: "All day",
  moreEvents: (n: number) => `${n} more`,
  noEvents: "No events",
  calendarViews: "Calendar view",
  newEventOn: (day: string) => `New event on ${day}`,
  ganttTask: (name: string, from: string, to: string, pct?: number) => `${name}, ${from} to ${to}${pct === undefined ? "" : `, ${pct}% done`}`,
  ganttHint: "Arrow keys move a task by a day. Shift and arrow keys change its length.",
  ganttTasks: "Tasks",
  dayZoom: "Days",
  weekZoom: "Weeks",
  monthZoom: "Months",
  dependsOn: (names: string) => `Depends on ${names}`,
};

export type Strings = typeof defaultStrings;

const Ctx = createContext<Strings>(defaultStrings);

/** The current interface text. Components call this; you only need it for your own components. */
export const useStrings = () => useContext(Ctx);

/** Overrides some or all strings for everything inside. Nested providers merge with their parent. */
export function StringsProvider({ strings, children }: { strings?: Partial<Strings>; children: ReactNode }) {
  const parent = useContext(Ctx);
  const value = useMemo(() => (strings ? { ...parent, ...strings } : parent), [parent, strings]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
