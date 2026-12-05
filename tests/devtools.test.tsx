import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ColorPicker, Countdown, DiffViewer, ImageGallery, JsonViewer, LogViewer, QRCode, ShortcutsDialog, SignaturePad, StarRating, Stopwatch,
  ThemeProvider, diffLines, hexToHsv, hsvToHex, qrCapacity, qrMatrix, signatureToSvg, useHotkey,
} from "../src/lib";
import { reedSolomon } from "../src/lib/qr";

afterEach(() => { vi.useRealTimers(); });
const wrap = (ui: React.ReactElement) => render(<ThemeProvider>{ui}</ThemeProvider>);

describe("QR code", () => {
  it("makes the ISO 18004 check bytes", () => {
    // The worked example in the standard: "01234567" at version 1, level M.
    const data = [0x10, 0x20, 0x0c, 0x56, 0x61, 0x80, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11];
    expect(reedSolomon(data, 10)).toEqual([0xa5, 0x24, 0xd4, 0xc1, 0xed, 0x36, 0xc7, 0x87, 0x2c, 0x55]);
  });
  it("picks the smallest version and draws the three finder patterns", () => {
    const m = qrMatrix("hello");
    expect(m.length).toBe(21);
    for (const [x, y] of [[0, 0], [14, 0], [0, 14]]) {
      expect(m[y][x]).toBe(true);
      expect(m[y + 1][x + 1]).toBe(false);
      expect(m[y + 3][x + 3]).toBe(true);
      expect(m[y + 6][x + 6]).toBe(true);
    }
    expect(qrMatrix("a".repeat(40)).length).toBeGreaterThan(21);
  });
  it("writes a valid format word and matching copies", () => {
    const m = qrMatrix("https://example.ie");
    const n = m.length;
    const first: number[] = [];
    for (let i = 0; i <= 5; i++) first.push(m[i][8] ? 1 : 0);
    first.push(m[7][8] ? 1 : 0, m[8][8] ? 1 : 0, m[8][7] ? 1 : 0);
    for (let i = 9; i < 15; i++) first.push(m[8][14 - i] ? 1 : 0);
    const second: number[] = [];
    for (let i = 0; i < 8; i++) second.push(m[8][n - 1 - i] ? 1 : 0);
    for (let i = 8; i < 15; i++) second.push(m[n - 15 + i][8] ? 1 : 0);
    expect(second).toEqual(first);
    // The 15-bit word is a BCH code: dividing it by the generator leaves no remainder.
    let word = first.reduce((a, b, i) => a | (b << i), 0) ^ 0x5412;
    for (let i = 14; i >= 10; i--) if ((word >>> i) & 1) word ^= 0x537 << (i - 10);
    expect(word).toBe(0);
    expect(m[n - 8][8]).toBe(true);
  });
  it("handles accents and refuses text that is too long", () => {
    expect(() => qrMatrix("Éire go brách")).not.toThrow();
    expect(() => qrMatrix("x".repeat(qrCapacity("M") + 1))).toThrow(/too long/);
    expect(() => qrMatrix("x".repeat(qrCapacity("M")))).not.toThrow();
  });
  it("renders an svg with a name", () => {
    wrap(<QRCode value="https://example.ie" label="Order link" />);
    expect(screen.getByRole("img", { name: "Order link" })).toBeTruthy();
  });
});

describe("JsonViewer", () => {
  const data = { user: { name: "Aoife", roles: ["admin", "dev"] }, count: 3, ok: true, none: null };
  it("opens and closes a branch", async () => {
    wrap(<JsonViewer data={data} defaultDepth={2} />);
    expect(screen.getByText("name")).toBeTruthy();
    expect(screen.queryByText('"admin"')).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /^roles, array, 2 items/ }));
    expect(screen.getByText('"admin"')).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /^roles, array/ }));
    expect(screen.queryByText('"admin"')).toBeNull();
  });
  it("expand all and collapse all", async () => {
    wrap(<JsonViewer data={data} defaultDepth={0} />);
    await userEvent.click(screen.getByRole("button", { name: "Expand all" }));
    expect(screen.getByText('"dev"')).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Collapse all" }));
    expect(screen.queryByText('"dev"')).toBeNull();
  });
  it("filters to matching keys and values", async () => {
    wrap(<JsonViewer data={data} />);
    await userEvent.type(screen.getByLabelText("Filter keys and values"), "dev");
    expect(screen.getByText('"dev"')).toBeTruthy();
    expect(screen.queryByText('"admin"')).toBeNull();
    expect(screen.queryByText("count")).toBeNull();
  });
  it("copies a path", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    wrap(<JsonViewer data={data} defaultDepth={Infinity} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy path $.user.roles[1]" }));
    expect(writeText).toHaveBeenCalledWith("$.user.roles[1]");
  });
  it("cuts a cycle", () => {
    const loop: Record<string, unknown> = { a: 1 };
    loop.self = loop;
    wrap(<JsonViewer data={loop} />);
    expect(screen.getByText("[circular]")).toBeTruthy();
  });
});

describe("diff", () => {
  it("finds added, removed and kept lines and marks the changed part", () => {
    const ops = diffLines(["a", "b", "c"], ["a", "x", "c", "d"]);
    expect(ops.map((o) => o.type)).toEqual(["same", "del", "add", "same", "add"]);
    const e = diffLines(["total: 10 items"], ["total: 12 items"]);
    expect(e[0].mark).toEqual([8, 9]);
    expect(e[1].mark).toEqual([8, 9]);
    expect(diffLines(["x"], ["x"]).every((o) => o.type === "same")).toBe(true);
  });
  it("shows signs and hidden labels, and folds unchanged lines", async () => {
    const lines = Array.from({ length: 30 }, (_, i) => `line ${i}`);
    const after = lines.map((l, i) => (i === 15 ? "changed" : l));
    wrap(<DiffViewer before={lines.join("\n")} after={after.join("\n")} context={2} />);
    expect(screen.getByText("1 added, 1 removed")).toBeTruthy();
    expect(screen.getByText("Added:")).toBeTruthy();
    expect(screen.getByText("Removed:")).toBeTruthy();
    const gap = screen.getAllByRole("button", { name: /Show \d+ unchanged lines/ });
    expect(gap).toHaveLength(2);
    expect(screen.queryByText("line 3")).toBeNull();
    await userEvent.click(gap[0]);
    expect(screen.getByText("line 3")).toBeTruthy();
  });
  it("ignores key order in JSON and says when there is no difference", () => {
    wrap(<DiffViewer before={{ a: 1, b: { c: 2, d: 3 } }} after={{ b: { d: 3, c: 2 }, a: 1 }} />);
    expect(screen.getByText("No differences")).toBeTruthy();
  });
  it("switches to the split view", async () => {
    wrap(<DiffViewer before={"a\nb"} after={"a\nc"} />);
    await userEvent.click(screen.getByRole("radio", { name: "Split" }));
    expect(screen.getByRole("columnheader", { name: "Before" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "After" })).toBeTruthy();
  });
});

describe("LogViewer", () => {
  const lines = [
    "10:00 INFO boot",
    "10:01 WARN slow disk",
    "10:02 ERROR failed to connect",
    ...Array.from({ length: 200 }, (_, i) => `10:${i} INFO tick ${i}`),
    "11:00 ERROR crash in worker",
  ];
  it("draws only the lines in view", () => {
    wrap(<LogViewer lines={lines} height={100} follow={false} />);
    expect(screen.getByText("10:00 INFO boot")).toBeTruthy();
    expect(screen.queryByText("11:00 ERROR crash in worker")).toBeNull();
    expect(screen.getByText(/^204 lines/)).toBeTruthy();
  });
  it("filters by search", async () => {
    wrap(<LogViewer lines={lines} height={100} follow={false} />);
    await userEvent.type(screen.getByLabelText("Search the log"), "slow");
    expect(screen.getByText("1 of 204 lines")).toBeTruthy();
    expect(screen.getByText("slow").tagName).toBe("MARK");
  });
  it("jumps between errors and announces them", async () => {
    wrap(<LogViewer lines={lines} height={100} follow={false} />);
    await userEvent.click(screen.getByRole("button", { name: "Next error" }));
    expect(screen.getByRole("status").textContent).toMatch(/Next error: 1 \/ 2, 3/);
    await userEvent.click(screen.getByRole("button", { name: "Next error" }));
    expect(screen.getByRole("status").textContent).toMatch(/2 \/ 2, 204/);
    expect(screen.getByText("11:00 ERROR crash in worker")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Next error" }));
    expect(screen.getByRole("status").textContent).toMatch(/1 \/ 2/);
  });
  it("follows new lines and can be switched off", async () => {
    const { rerender } = wrap(<LogViewer lines={lines.slice(0, 50)} height={100} />);
    expect(screen.getByText(/10:46 INFO tick 46/)).toBeTruthy();
    rerender(<ThemeProvider><LogViewer lines={lines.slice(0, 50).concat(["10:99 INFO newest"])} height={100} /></ThemeProvider>);
    expect(screen.getByText("10:99 INFO newest")).toBeTruthy();
    const box = screen.getByLabelText("Follow new lines") as HTMLInputElement;
    expect(box.checked).toBe(true);
    await userEvent.click(box);
    expect(box.checked).toBe(false);
  });
});

describe("ShortcutsDialog", () => {
  function App() {
    useHotkey("s", () => {}, "Save the document");
    return <ShortcutsDialog shortcuts={[{ keys: "G then I", description: "Go to the inbox", group: "Navigation" }]} />;
  }
  it("opens on ? and lists described hotkeys and extra shortcuts", async () => {
    wrap(<App />);
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.keyboard("?");
    const dlg = screen.getByRole("dialog", { name: "Keyboard shortcuts" });
    expect(within(dlg).getByText("Save the document")).toBeTruthy();
    expect(within(dlg).getByText("Go to the inbox")).toBeTruthy();
    expect(within(dlg).getByText("Navigation")).toBeTruthy();
    expect(within(dlg).getAllByText("S").length).toBeGreaterThan(0);
  });
  it("ignores ? typed in a field, and closes on Esc", async () => {
    wrap(<><input aria-label="Name" /><App /></>);
    await userEvent.type(screen.getByLabelText("Name"), "?");
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => { (document.activeElement as HTMLElement).blur(); });
    await userEvent.keyboard("?");
    expect(screen.getByRole("dialog")).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    await act(async () => { await new Promise((r) => setTimeout(r, 250)); });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("forgets a hotkey when its component unmounts", async () => {
    function Page() { const [on, setOn] = useState(true); return <><button onClick={() => setOn(false)}>remove</button>{on && <Holder />}<ShortcutsDialog open /></>; }
    function Holder() { useHotkey("j", () => {}, "Jump somewhere"); return null; }
    wrap(<Page />);
    expect(screen.getByText("Jump somewhere")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "remove" }));
    expect(screen.queryByText("Jump somewhere")).toBeNull();
  });
});

describe("Countdown and Stopwatch", () => {
  it("counts down to a date and reports done once", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-05T10:00:00Z"));
    const done = vi.fn();
    wrap(<Countdown to={new Date("2026-12-07T11:00:05Z").getTime()} onDone={done} label="Sale ends" />);
    expect(screen.getByRole("timer").getAttribute("aria-label")).toBe("Sale ends: 2 d 1 h 0 min 5 s");
    act(() => { vi.advanceTimersByTime(3 * 86400_000); });
    expect(screen.getByRole("timer").getAttribute("aria-label")).toBe("Sale ends: 0 min 0 s");
    expect(done).toHaveBeenCalledTimes(1);
  });
  it("runs a timer with buttons, pauses and resets", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-05T10:00:00Z"));
    wrap(<Countdown seconds={30} />);
    const label = () => screen.getByRole("timer").getAttribute("aria-label");
    expect(label()).toBe("Time left: 0 min 30 s");
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => { vi.advanceTimersByTime(10_000); });
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(label()).toMatch(/20 s$/);
    act(() => { vi.advanceTimersByTime(5_000); });
    expect(label()).toMatch(/20 s$/);
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    act(() => { vi.advanceTimersByTime(5_000); });
    expect(label()).toMatch(/15 s$/);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(label()).toMatch(/30 s$/);
  });
  it("times, laps and resets", () => {
    vi.useFakeTimers();
    const onLap = vi.fn();
    wrap(<Stopwatch onLap={onLap} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => { vi.advanceTimersByTime(1500); });
    fireEvent.click(screen.getByRole("button", { name: "Lap" }));
    expect(onLap).toHaveBeenCalledTimes(1);
    expect(onLap.mock.calls[0][0]).toBeGreaterThanOrEqual(1400);
    expect(screen.getByText("Lap 1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("timer").getAttribute("aria-label")).toBe("00:00.00");
    expect(screen.queryByText("Lap 1")).toBeNull();
  });
});

describe("StarRating", () => {
  function Rate({ half = false, start = 2 }: { half?: boolean; start?: number }) {
    const [v, setV] = useState(start);
    return <><StarRating value={v} onChange={setV} allowHalf={half} /><div data-testid="v">{v}</div></>;
  }
  it("is a slider that follows the arrow keys", async () => {
    wrap(<Rate />);
    const s = screen.getByRole("slider", { name: "Rating" });
    expect(s.getAttribute("aria-valuetext")).toBe("2 of 5 stars");
    s.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByTestId("v").textContent).toBe("4");
    await userEvent.keyboard("{End}");
    expect(screen.getByTestId("v").textContent).toBe("5");
    await userEvent.keyboard("{Home}");
    expect(screen.getByTestId("v").textContent).toBe("0");
  });
  it("steps by halves when allowed", async () => {
    wrap(<Rate half start={3} />);
    screen.getByRole("slider").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByTestId("v").textContent).toBe("3.5");
  });
  it("sets by click and clears on the same click", async () => {
    wrap(<Rate />);
    const stars = screen.getByRole("slider").querySelectorAll(".tw-star");
    await userEvent.click(stars[3]);
    expect(screen.getByTestId("v").textContent).toBe("4");
    await userEvent.click(stars[3]);
    expect(screen.getByTestId("v").textContent).toBe("0");
  });
  it("is an image when read-only", () => {
    wrap(<StarRating value={4.5} allowHalf label="Average" />);
    expect(screen.getByRole("img", { name: "Average: 4.5 of 5 stars" })).toBeTruthy();
  });
});

describe("ColorPicker", () => {
  it("converts between hex and hsv", () => {
    expect(hsvToHex({ h: 0, s: 1, v: 1 })).toBe("#ff0000");
    expect(hsvToHex({ h: 120, s: 1, v: 1 })).toBe("#00ff00");
    expect(hexToHsv("#0000ff")).toEqual({ h: 240, s: 1, v: 1 });
    expect(hexToHsv("fff")).toEqual({ h: 0, s: 0, v: 1 });
    expect(hexToHsv("nope")).toBeNull();
    const back = hsvToHex(hexToHsv("#6f9bff")!);
    expect(back).toBe("#6f9bff");
  });
  function Pick() {
    const [c, setC] = useState("#6f9bff");
    return <><ColorPicker value={c} onChange={setC} /><div data-testid="c">{c}</div></>;
  }
  it("takes a typed hex, a swatch and the arrow keys", async () => {
    wrap(<Pick />);
    const hex = screen.getByLabelText("Hex colour") as HTMLInputElement;
    await userEvent.clear(hex);
    await userEvent.type(hex, "#ff0000");
    expect(screen.getByTestId("c").textContent).toBe("#ff0000");
    await userEvent.click(screen.getByRole("button", { name: "#6cc28e" }));
    expect(screen.getByTestId("c").textContent).toBe("#6cc28e");
    const area = screen.getByRole("slider", { name: "Saturation / Brightness" });
    area.focus();
    const before = screen.getByTestId("c").textContent;
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByTestId("c").textContent).not.toBe(before);
  });
  it("shows a bad hex as invalid and restores it on blur", async () => {
    wrap(<Pick />);
    const hex = screen.getByLabelText("Hex colour") as HTMLInputElement;
    await userEvent.clear(hex);
    await userEvent.type(hex, "#12");
    expect(hex.getAttribute("aria-invalid")).toBe("true");
    await userEvent.tab();
    expect(hex.value).toBe("#6f9bff");
  });
});

describe("SignaturePad", () => {
  it("records strokes, undoes and clears", () => {
    const seen: (number | null)[] = [];
    wrap(<SignaturePad onChange={(s) => seen.push(s ? s.strokes.length : null)} />);
    const pad = screen.getByRole("img");
    for (let i = 0; i < 2; i++) { fireEvent.pointerDown(pad, { clientX: 10, clientY: 10 }); fireEvent.pointerUp(pad); }
    expect(seen).toEqual([1, 2]);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(seen).toEqual([1, 2, 1]);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(seen).toEqual([1, 2, 1, null]);
    expect((screen.getByRole("button", { name: "Clear" }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("writes the signature as svg", () => {
    const svg = signatureToSvg({ width: 600, height: 200, strokes: [[[0, 0], [10, 10]], [[5, 5]]] }, { background: "#fff" });
    expect(svg).toContain('viewBox="0 0 600 200"');
    expect(svg).toContain("M0.0 0.0L10.0 10.0");
    expect(svg).toContain('fill="#fff"');
  });
});

describe("ImageGallery", () => {
  const images = [
    { src: "a.jpg", alt: "Lake", caption: "The lake" },
    { src: "b.jpg", alt: "Hill" },
    { src: "c.jpg", alt: "Coast" },
  ];
  it("opens full screen, moves with arrows, wraps, and closes with Esc", async () => {
    wrap(<ImageGallery images={images} />);
    const thumb = screen.getByRole("button", { name: "Open Hill full screen" });
    await userEvent.click(thumb);
    const dlg = screen.getByRole("dialog", { name: "Hill" });
    expect(within(dlg).getByRole("status").textContent).toBe("Image 2 of 3");
    await userEvent.keyboard("{ArrowRight}");
    expect(within(dlg).getByRole("img", { name: "Coast" })).toBeTruthy();
    await userEvent.keyboard("{ArrowRight}");
    expect(within(dlg).getByRole("img", { name: "Lake" })).toBeTruthy();
    expect(within(dlg).getByText("The lake")).toBeTruthy();
    await userEvent.keyboard("{End}");
    expect(within(dlg).getByRole("status").textContent).toBe("Image 3 of 3");
    await userEvent.keyboard("{Escape}");
    await act(async () => { await new Promise((r) => setTimeout(r, 250)); });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(thumb);
  });
  it("hides the arrows with one picture", async () => {
    wrap(<ImageGallery images={[images[0]]} />);
    await userEvent.click(screen.getByRole("button", { name: "Open Lake full screen" }));
    expect(screen.queryByRole("button", { name: "Next image" })).toBeNull();
  });
});
