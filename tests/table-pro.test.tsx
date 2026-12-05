import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataTable, SavedViews, ThemeProvider } from "../src/lib";
import type { DataColumn, SortKey } from "../src/lib";

type Row = { id: string; name: string; team: string; n: number };
const ROWS: Row[] = [
  { id: "1", name: "Ada", team: "B", n: 3 },
  { id: "2", name: "Bo", team: "A", n: 2 },
  { id: "3", name: "Cy", team: "B", n: 1 },
  { id: "4", name: "Di", team: "A", n: 2 },
];
const COLS: DataColumn<Row>[] = [
  { key: "name", header: "Name", render: (r) => r.name, sort: (r) => r.name },
  { key: "team", header: "Team", render: (r) => r.team, sort: (r) => r.team },
  { key: "n", header: "Count", render: (r) => r.n, sort: (r) => r.n, total: (rows) => rows.reduce((s, r) => s + r.n, 0) },
];
const names = () => screen.getAllByRole("row").slice(1).map((r) => within(r).queryAllByRole("cell")[0]?.textContent);

describe("multi-column sort", () => {
  it("adds a second sort with Shift and numbers the headers", async () => {
    const user = userEvent.setup();
    const onSorts = vi.fn();
    render(<DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} multiSort onSortsChange={onSorts} />);
    await user.click(screen.getByRole("button", { name: /Team/ }));
    await user.keyboard("{Shift>}");
    await user.click(screen.getByRole("button", { name: /Count/ }));
    await user.keyboard("{/Shift}");
    expect(onSorts).toHaveBeenLastCalledWith([{ key: "team", dir: "asc" }, { key: "n", dir: "asc" }]);
    expect(names()).toEqual(["Bo", "Di", "Cy", "Ada"]);
    expect(screen.getByRole("button", { name: /Team/ }).textContent).toMatch("1");
    expect(screen.getByRole("button", { name: /Count/ }).textContent).toMatch("2");
  });
  it("still reports the first column through onSortChange, and a plain click replaces the list", async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();
    render(<DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} multiSort defaultSorts={[{ key: "team", dir: "asc" }, { key: "n", dir: "desc" }]} onSortChange={onSort} />);
    expect(names()).toEqual(["Bo", "Di", "Ada", "Cy"]);
    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(onSort).toHaveBeenLastCalledWith({ key: "name", dir: "asc" });
    expect(names()).toEqual(["Ada", "Bo", "Cy", "Di"]);
  });
  it("keeps working with a single sort prop", () => {
    render(<DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} sort={{ key: "n", dir: "desc" }} />);
    expect(names()[0]).toBe("Ada");
  });
});

describe("resize and reorder", () => {
  it("resizes from the keyboard and never goes below the minimum", async () => {
    const user = userEvent.setup();
    const onW = vi.fn();
    render(<DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} resizable columnWidths={{ name: 200, team: 100, n: 100 }} onColumnWidthsChange={onW} />);
    const handle = screen.getByRole("separator", { name: "Resize Name column" });
    handle.focus();
    await user.keyboard("{ArrowRight}");
    expect(onW).toHaveBeenLastCalledWith(expect.objectContaining({ name: 216 }));
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    const small = screen.getByRole("separator", { name: "Resize Team column" });
    small.focus();
    await user.keyboard("{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}");
    expect(onW.mock.calls.at(-1)![0].team).toBe(64);
  });
  it("skips columns marked resizable: false", () => {
    render(<DataTable columns={[{ ...COLS[0], resizable: false }, COLS[1]]} rows={ROWS} rowKey={(r) => r.id} resizable />);
    expect(screen.queryByRole("separator", { name: "Resize Name column" })).toBeNull();
    expect(screen.getByRole("separator", { name: "Resize Team column" })).toBeTruthy();
  });
  it("moves a column with the arrow keys on its grip and announces it", async () => {
    const user = userEvent.setup();
    function T() {
      const [order, setOrder] = useState<string[]>([]);
      return <DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} reorderable columnOrder={order} onColumnOrderChange={setOrder} />;
    }
    render(<T />);
    const heads = () => screen.getAllByRole("columnheader").map((h) => h.textContent);
    expect(heads()[0]).toMatch(/^Name/);
    await user.click(screen.getByRole("button", { name: /Move Name column/ }));
    await user.keyboard("{ArrowRight}");
    expect(heads()[0]).toMatch(/^Team/);
    expect(screen.getByText("Name moved to position 2 of 3")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Move Name column/ }));
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(heads()[0]).toMatch(/^Name/);
  });
  it("moves a column by drop", () => {
    const onOrder = vi.fn();
    render(<DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} reorderable onColumnOrderChange={onOrder} />);
    const grip = screen.getByRole("button", { name: /Move Count column/ });
    const target = screen.getAllByRole("columnheader")[0];
    const data = { setData: vi.fn(), effectAllowed: "" };
    fireEvent.dragStart(grip, { dataTransfer: data });
    fireEvent.dragOver(target, { dataTransfer: data });
    fireEvent.drop(target, { dataTransfer: data });
    expect(onOrder).toHaveBeenCalledWith(["n", "name", "team"]);
  });
});

describe("groups and totals", () => {
  it("groups rows, shows subtotals, collapses and totals everything", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} groupBy={(r) => r.team} showTotals />);
    const groupA = screen.getByRole("button", { name: "A 2" });
    expect(groupA.getAttribute("aria-expanded")).toBe("true");
    const rowA = groupA.closest("tr")!;
    expect(within(rowA).getByText("4")).toBeTruthy(); // 2 + 2
    expect(within(screen.getByRole("button", { name: "B 2" }).closest("tr")!).getByText("4")).toBeTruthy(); // 3 + 1
    expect(screen.getByText("Bo")).toBeTruthy();
    await user.click(groupA);
    expect(groupA.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Bo")).toBeNull();
    expect(screen.getByText("Ada")).toBeTruthy();
    const foot = screen.getAllByRole("row").at(-1)!;
    expect(within(foot).getByText("Total")).toBeTruthy();
    expect(within(foot).getByText("8")).toBeTruthy();
  });
  it("selects a whole group from its checkbox", async () => {
    const user = userEvent.setup();
    const onSel = vi.fn();
    render(<DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} groupBy={(r) => r.team} selectable selected={[]} onSelectChange={onSel} />);
    await user.click(screen.getByRole("checkbox", { name: "Select A" }));
    expect(onSel).toHaveBeenCalledWith(["2", "4"]);
  });
  it("can start with every group closed", () => {
    render(<DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} groupBy={(r) => r.team} groupsStartClosed />);
    expect(screen.queryByText("Ada")).toBeNull();
    expect(screen.getAllByRole("button", { expanded: false })).toHaveLength(2);
  });
});

describe("bulk actions", () => {
  it("shows the bar while rows are selected and passes them to the actions", async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    function T() {
      const [sel, setSel] = useState<string[]>([]);
      return (
        <DataTable columns={COLS} rows={ROWS} rowKey={(r) => r.id} selectable selected={sel} onSelectChange={setSel} pageSize={2}
          bulkActions={({ ids, rows, clear }) => <button onClick={() => { run(ids, rows.map((r) => r.name)); clear(); }}>Archive</button>} />
      );
    }
    render(<T />);
    expect(screen.queryByRole("region", { name: "Bulk actions" })).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "Select 2" }));
    expect(screen.getByRole("region", { name: "Bulk actions" })).toBeTruthy();
    expect(screen.getByText("1 selected")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Select all 4 rows" }));
    expect(screen.getByText("4 selected")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Archive" }));
    expect(run).toHaveBeenCalledWith(["1", "2", "3", "4"], ["Ada", "Bo", "Cy", "Di"]);
    expect(screen.queryByRole("region", { name: "Bulk actions" })).toBeNull();
  });
});

describe("virtual rows", () => {
  const many = Array.from({ length: 2000 }, (_, i) => ({ id: String(i), name: `Row ${i}`, team: i % 2 ? "A" : "B", n: i }));
  it("draws only the rows in view and moves the window on scroll", () => {
    render(<DataTable columns={COLS} rows={many} rowKey={(r) => r.id} virtual height={200} rowHeight={40} />);
    const region = screen.getByRole("region", { name: "Table, 2000 rows" });
    const drawn = () => screen.getAllByRole("row").filter((r) => r.hasAttribute("aria-rowindex")).length;
    expect(drawn()).toBeLessThan(30);
    expect(screen.getByText("Row 0")).toBeTruthy();
    expect(screen.queryByText("Row 1500")).toBeNull();
    region.scrollTop = 1500 * 40;
    fireEvent.scroll(region);
    expect(screen.getByText("Row 1500")).toBeTruthy();
    expect(screen.queryByText("Row 0")).toBeNull();
    expect(screen.getByText("Row 1500").closest("tr").getAttribute("aria-rowindex")).toBe("1502");
  });
  it("sorts the whole set before windowing", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={COLS} rows={many} rowKey={(r) => r.id} virtual height={200} defaultSorts={[{ key: "n", dir: "desc" }]} />);
    expect(screen.getByText("Row 1999")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Count/ }));
    await user.click(screen.getByRole("button", { name: /Count/ }));
    expect(screen.getByText("Row 0")).toBeTruthy();
  });
});

describe("saved views", () => {
  type V = { sorts: SortKey[]; search: string };
  const DEFAULT: V = { sorts: [], search: "" };
  function Harness({ onApply }: { onApply: (v: V) => void }) {
    const [views, setViews] = useState([{ id: "a", name: "By count", state: { sorts: [{ key: "n", dir: "desc" as const }], search: "" } }]);
    const [current, setCurrent] = useState<V>(DEFAULT);
    return (
      <ThemeProvider>
        <button onClick={() => setCurrent({ sorts: [], search: "x" })}>change</button>
        <SavedViews views={views} current={current} defaultState={DEFAULT}
          onApply={(s) => { setCurrent(s); onApply(s); }}
          onSave={(name, state) => { setViews((v) => [...v, { id: "new", name, state }]); return "new"; }}
          onUpdate={(id, state) => setViews((v) => v.map((x) => (x.id === id ? { ...x, state } : x)))}
          onDelete={(id) => setViews((v) => v.filter((x) => x.id !== id))} />
      </ThemeProvider>
    );
  }
  it("applies, saves, flags changes and deletes", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<Harness onApply={onApply} />);
    const trigger = () => screen.getByRole("button", { name: /^Views:/ });
    expect(trigger().textContent).toMatch("Default view");
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "By count" }));
    expect(onApply).toHaveBeenCalledWith({ sorts: [{ key: "n", dir: "desc" }], search: "" });
    expect(trigger().textContent).toMatch("By count");
    expect(trigger().textContent).not.toContain("changed");
    await user.click(screen.getByRole("button", { name: "change" }));
    expect(trigger().textContent).toMatch("changed");
    if (!screen.queryByRole("dialog")) await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Update “By count”" }));
    expect(trigger().textContent).not.toContain("changed");
    await user.type(screen.getByRole("textbox", { name: "View name" }), "Mine");
    await user.click(screen.getByRole("button", { name: "Save view" }));
    expect(trigger().textContent).toMatch("Mine");
    await user.click(screen.getByRole("button", { name: "Delete view Mine" }));
    expect(screen.queryByRole("button", { name: "Delete view Mine" })).toBeNull();
    expect(trigger().textContent).toMatch("Default view");
  });
});
