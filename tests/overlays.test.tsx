import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Button, CommandPalette, DataTable, Menu, Modal, ThemeProvider, useConfirm } from "../src/lib";
import type { DataColumn } from "../src/lib";

const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);

describe("Button", () => {
  it("defaults to type=button and disables while loading", () => {
    wrap(<><Button>Save</Button><Button loading>Saving</Button></>);
    expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("button");
    const busy = screen.getByRole("button", { name: "Saving" });
    expect(busy).toHaveProperty("disabled", true);
    expect(busy.getAttribute("aria-busy")).toBe("true");
  });
});

describe("Modal", () => {
  function M() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Modal open={open} onClose={() => setOpen(false)} title="Delete?"
          actions={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button>Delete</Button></>} />
      </>
    );
  }
  it("traps Tab inside, closes on Esc and returns focus to the trigger", async () => {
    wrap(<M />);
    const user = userEvent.setup();
    const trigger = screen.getByRole("button", { name: "Open" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Delete?" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.tab(); await user.tab(); await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });
});

describe("Menu", () => {
  it("focuses the first item, moves with arrows, runs on Enter", async () => {
    const run = vi.fn(), dup = vi.fn();
    wrap(<Menu trigger={(p) => <Button {...p}>Actions</Button>} items={[
      { label: "Run now", onSelect: run }, { label: "Archive", disabled: true, onSelect: () => {} }, { label: "Duplicate", onSelect: dup },
    ]} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Actions" }));
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Run now" }));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Duplicate" }));
    await user.keyboard("{Enter}");
    expect(dup).toHaveBeenCalledOnce();
    expect(run).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("CommandPalette", () => {
  it("finds commands by fuzzy search", async () => {
    const go = vi.fn();
    wrap(<CommandPalette open onClose={() => {}} commands={[
      { id: "a", label: "Invoice reconciliation", run: go }, { id: "b", label: "Expense sync", run: () => {} },
    ]} />);
    const user = userEvent.setup();
    await user.keyboard("inv rec");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Invoice reconciliation"]);
    await user.keyboard("{Enter}");
    expect(go).toHaveBeenCalledOnce();
  });
});

describe("useConfirm", () => {
  it("resolves true when confirmed and false when cancelled", async () => {
    const results: boolean[] = [];
    function C() {
      const confirm = useConfirm();
      return <Button onClick={async () => results.push(await confirm({ title: "Delete it?", danger: true }))}>Ask</Button>;
    }
    wrap(<C />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(await screen.findByRole("button", { name: "Confirm" }));
    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(results).toEqual([true, false]));
  });
});

describe("DataTable", () => {
  type R = { id: string; name: string; n: number };
  const rows: R[] = [{ id: "1", name: "Beta", n: 2 }, { id: "2", name: "Alpha", n: 9 }, { id: "3", name: "Gamma", n: 5 }];
  const cols: DataColumn<R>[] = [
    { key: "name", header: "Name", render: (r) => r.name, sort: (r) => r.name },
    { key: "n", header: "Count", render: (r) => r.n, sort: (r) => r.n },
  ];
  const names = () => screen.getAllByRole("row").slice(1).map((r) => r.querySelectorAll("td")[r.querySelectorAll("td").length - 2]?.textContent);

  it("sorts ascending, then descending, then back", async () => {
    wrap(<DataTable columns={cols} rows={rows} rowKey={(r) => r.id} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(names()).toEqual(["Alpha", "Beta", "Gamma"]);
    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(names()).toEqual(["Gamma", "Beta", "Alpha"]);
    expect(screen.getByRole("columnheader", { name: /Name/ }).getAttribute("aria-sort")).toBe("descending");
  });

  it("pages rows and select-all covers the visible page", async () => {
    function T() {
      const [sel, setSel] = useState<string[]>([]);
      return <><DataTable columns={cols} rows={rows} rowKey={(r) => r.id} pageSize={2} selectable selected={sel} onSelectChange={setSel} /><output>{sel.join(",")}</output></>;
    }
    wrap(<T />);
    const user = userEvent.setup();
    expect(screen.getByText("Showing 1–2 of 3")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(document.querySelector("output")?.textContent).toBe("1,2");
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Showing 3–3 of 3")).toBeTruthy();
  });

  it("hides columns listed in hiddenColumns", () => {
    wrap(<DataTable columns={cols} rows={rows} rowKey={(r) => r.id} hiddenColumns={["n"]} />);
    expect(screen.queryByRole("columnheader", { name: /Count/ })).toBeNull();
  });
});

describe("ThemeProvider", () => {
  it("sets theme attributes and picks readable text for the accent", () => {
    render(<ThemeProvider theme="sand" accent="#f2c46d" radius="small" density="compact"><span>x</span></ThemeProvider>);
    const root = document.querySelector(".tw-root") as HTMLElement;
    expect(root.dataset.theme).toBe("sand");
    expect(root.dataset.radius).toBe("small");
    expect(root.dataset.density).toBe("compact");
    expect(root.style.getPropertyValue("--accent-ink")).toBe("#0b0f14");
  });
});

describe("DataTable sorting options", () => {
  type T = { id: string; ref: string; when: Date | null; status: "failed" | "running" | "done" };
  const rows: T[] = [
    { id: "a", ref: "R-100", when: new Date(2026, 0, 3), status: "done" },
    { id: "b", ref: "R-99", when: null, status: "failed" },
    { id: "c", ref: "R-7", when: new Date(2026, 0, 9), status: "running" },
  ];
  const ORDER = { failed: 0, running: 1, done: 2 };
  const cols: DataColumn<T>[] = [
    { key: "ref", header: "Run", render: (r) => r.ref, sort: (r) => r.ref },
    { key: "when", header: "Started", render: (r) => r.when?.toDateString() ?? "–", sort: (r) => r.when, firstDir: "desc" },
    { key: "status", header: "Status", render: (r) => r.status, compare: (a, b) => ORDER[a.status] - ORDER[b.status] },
    { key: "note", header: "Note", render: () => "" },
  ];
  const ids = () => screen.getAllByRole("row").slice(1).map((r) => r.querySelector("td")?.textContent);

  it("sorts strings naturally, dates newest first, and by a custom order", async () => {
    wrap(<DataTable columns={cols} rows={rows} rowKey={(r) => r.id} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Run/ }));
    expect(ids()).toEqual(["R-7", "R-99", "R-100"]);
    await user.click(screen.getByRole("button", { name: /Started/ }));
    expect(ids()).toEqual(["R-7", "R-100", "R-99"]); // newest first, empty date last
    await user.click(screen.getByRole("button", { name: /Status/ }));
    expect(ids()).toEqual(["R-99", "R-7", "R-100"]); // failed, running, done
    expect(screen.queryByRole("button", { name: /Note/ })).toBeNull(); // no sort, no compare: not sortable
  });

  it("starts from defaultSort and reports changes for server-side sorting", async () => {
    const onSortChange = vi.fn();
    wrap(<DataTable columns={cols} rows={rows} rowKey={(r) => r.id} defaultSort={{ key: "ref", dir: "desc" }} onSortChange={onSortChange} />);
    expect(ids()).toEqual(["R-100", "R-99", "R-7"]);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Status/ }));
    expect(onSortChange).toHaveBeenCalledWith({ key: "status", dir: "asc" });
  });
});
