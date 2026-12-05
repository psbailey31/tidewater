import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  Calendar, Combobox, FileDrop, NumberInput, OtpInput, Pagination, StringsProvider, Tabs, ThemeProvider, parseTime,
} from "../src/lib";
import type { Option } from "../src/lib";

const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);

describe("Tabs", () => {
  it("moves the selection with the arrow keys and wraps", async () => {
    function T() {
      const [v, setV] = useState<"a" | "b" | "c">("a");
      return <Tabs value={v} onChange={setV} items={[{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }]} />;
    }
    wrap(<T />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("tab", { name: "A" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "B" }).getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "C" }).getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "C" }));
  });
});

describe("Combobox", () => {
  const options: Option[] = [
    { value: "dana", label: "Dana Kim" }, { value: "priya", label: "Priya Shah" },
    { value: "mia", label: "Mia Chen", disabled: true }, { value: "tomas", label: "Tomás Rivera" },
  ];
  it("filters as you type and picks with Enter", async () => {
    const onChange = vi.fn();
    wrap(<Combobox label="Owner" options={options} value={null} onChange={onChange} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("combobox", { name: "Owner" }));
    await user.keyboard("pri");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Priya Shah"]);
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("priya");
  });
  it("skips disabled options with the arrow keys", async () => {
    const onChange = vi.fn();
    wrap(<Combobox label="Owner" options={options} value={null} onChange={onChange} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("tomas");
  });
});

describe("NumberInput", () => {
  function N({ onChange }: { onChange?: (v: number | null) => void }) {
    const [v, setV] = useState<number | null>(3);
    return <NumberInput aria-label="Retries" value={v} onChange={(n) => { setV(n); onChange?.(n); }} min={0} max={10} />;
  }
  it("steps with the arrow keys, by 10 with Shift, within min and max", async () => {
    wrap(<N />);
    const user = userEvent.setup();
    const input = screen.getByRole("spinbutton");
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveProperty("value", "4");
    await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
    expect(input).toHaveProperty("value", "10");
  });
  it("clamps a typed value on blur", async () => {
    wrap(<N />);
    const user = userEvent.setup();
    const input = screen.getByRole("spinbutton");
    await user.clear(input);
    await user.type(input, "42");
    await user.tab();
    expect(input).toHaveProperty("value", "10");
  });
});

describe("OtpInput", () => {
  it("fills every box from a paste and reports completion", () => {
    const onComplete = vi.fn();
    function O() { const [v, setV] = useState(""); return <OtpInput label="Code" value={v} onChange={setV} onComplete={onComplete} />; }
    wrap(<O />);
    const group = screen.getByRole("group", { name: "Code" });
    fireEvent.paste(group, { clipboardData: { getData: () => "12 34 56" } });
    const boxes = screen.getAllByRole("textbox");
    expect(boxes.map((b) => (b as HTMLInputElement).value).join("")).toBe("123456");
    expect(onComplete).toHaveBeenCalledWith("123456");
  });
});

describe("parseTime", () => {
  it.each([["930", "09:30"], ["9:5", "09:05"], ["14", "14:00"], ["2pm", "14:00"], ["12am", "00:00"], ["25:00", null], ["", null]])(
    "%s → %s", (input, out) => expect(parseTime(input)).toBe(out));
});

describe("Calendar", () => {
  it("moves by day with the arrow keys and picks with Enter", async () => {
    const onChange = vi.fn();
    wrap(<Calendar value={new Date(2026, 11, 4)} onChange={onChange} locale="en-GB" />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("gridcell", { name: /\b4 December 2026/ }));
    onChange.mockClear();
    await user.keyboard("{ArrowRight}{ArrowDown}{Enter}");
    const picked = onChange.mock.calls[0][0] as Date;
    expect([picked.getFullYear(), picked.getMonth(), picked.getDate()]).toEqual([2026, 11, 12]);
  });
});

describe("FileDrop", () => {
  it("refuses files over maxSize and says which", () => {
    const onChange = vi.fn();
    wrap(<FileDrop files={[]} onChange={onChange} maxSize={10} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const big = new File(["x".repeat(50)], "big.csv"), small = new File(["x"], "small.csv");
    act(() => { fireEvent.change(input, { target: { files: [big, small] } }); });
    expect(onChange).toHaveBeenCalledWith([small]);
    expect(screen.getByRole("alert").textContent).toContain("big.csv");
  });
});

describe("Strings", () => {
  it("replaces interface text from the provider", () => {
    render(
      <ThemeProvider strings={{ nextPage: "Página siguiente" }}>
        <StringsProvider strings={{ previousPage: "Página anterior" }}>
          <Pagination page={2} pages={3} onChange={() => {}} note="" />
        </StringsProvider>
      </ThemeProvider>,
    );
    expect(screen.getByRole("button", { name: "Página siguiente" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Página anterior" })).toBeTruthy();
  });
});
