import { useEffect, useState } from "react";
import { ColorPicker, Countdown, DiffViewer, ImageGallery, JsonViewer, LogViewer, QRCode, ShortcutsDialog, SignaturePad, StarRating, Stopwatch, useHotkey } from "../../lib";
import type { Signature } from "../../lib";

// #region setup
const ORDER = {
  id: "ord_81723",
  status: "paid",
  total: 128.5,
  currency: "EUR",
  customer: { name: "Aoife Murphy", email: "aoife@example.ie", tags: ["trade", "newsletter"], address: { city: "Galway", county: "Galway", eircode: "H91 AB12" } },
  lines: [
    { sku: "TW-100", name: "Tidewater mug", qty: 2, price: 14.5 },
    { sku: "TW-210", name: "Desk mat", qty: 1, price: 99.5 },
  ],
  refunded: false,
  note: null,
};
const swatch = (hue: number, text: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="hsl(${hue} 45% 38%)"/><circle cx="470" cy="150" r="70" fill="hsl(${hue + 30} 60% 70%)"/><path d="M0 480 L200 250 L330 380 L450 290 L640 480Z" fill="hsl(${hue} 40% 22%)"/><text x="28" y="56" font-family="sans-serif" font-size="30" fill="white">${text}</text></svg>`,
  )}`;
// #endregion

// #region JsonViewer
export function JsonViewerExample() {
  return <JsonViewer label="Order" data={ORDER} defaultDepth={1} />;
}
// #endregion

// #region DiffViewer
export function DiffViewerExample() {
  const before = { name: "tidewater", version: "0.14.0", scripts: { dev: "vite", build: "tsc && vite build" }, license: "MIT" };
  const after = { name: "tidewater", version: "0.15.0", scripts: { dev: "vite --host", build: "tsc && vite build", test: "vitest run" }, license: "MIT" };
  const oldText = ["Dear Aoife,", "", "Your order has shipped.", "It should arrive on Tuesday.", "", "Thanks,", "The shop"].join("\n");
  const newText = ["Dear Aoife,", "", "Your order has shipped.", "It should arrive on Wednesday.", "Track it with the link below.", "", "Thanks,", "The shop"].join("\n");
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <DiffViewer before={before} after={after} beforeLabel="package.json (old)" afterLabel="package.json (new)" label="package.json changes" />
      <DiffViewer before={oldText} after={newText} view="split" label="Email changes" />
    </div>
  );
}
// #endregion

// #region LogViewer
export function LogViewerExample() {
  const [lines, setLines] = useState<string[]>(() => [
    "2026-12-05 09:00:01 INFO  server listening on :4000",
    "2026-12-05 09:00:02 DEBUG loaded 14 routes",
    "2026-12-05 09:00:09 WARN  slow query (812 ms) on orders",
    "2026-12-05 09:00:15 ERROR payment webhook failed: 502 from gateway",
    ...Array.from({ length: 40 }, (_, i) => `2026-12-05 09:01:${String(i).padStart(2, "0")} INFO  request GET /api/orders/${1000 + i} 200`),
  ]);
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => {
      n++;
      setLines((l) => [...l, `2026-12-05 09:02:${String(n % 60).padStart(2, "0")} ${n % 9 === 0 ? "ERROR upstream timeout" : "INFO  heartbeat ok"}`]);
    }, 1500);
    return () => clearInterval(t);
  }, []);
  return <LogViewer lines={lines} height={260} label="Server log" />;
}
// #endregion

// #region ShortcutsDialog
export function ShortcutsDialogExample() {
  const [saved, setSaved] = useState(0);
  useHotkey("s", () => setSaved((n) => n + 1), "Save the document");
  useHotkey("k", () => {}, "Open the command palette");
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <p className="tw-sub">Press <kbd className="tw-kbd">?</kbd> anywhere outside a text box. Saved {saved} times with Ctrl or ⌘ + S.</p>
      <ShortcutsDialog shortcuts={[
        { keys: "G then I", description: "Go to the inbox", group: "Navigation" },
        { keys: "Shift+?", description: "Show this list", group: "Navigation" },
      ]} />
    </div>
  );
}
// #endregion

// #region QRCode
export function QRCodeExample() {
  const [text, setText] = useState("https://example.ie/orders/81723");
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
      <QRCode value={text} size={170} label={`QR code for ${text}`} />
      <label style={{ display: "grid", gap: 6, fontSize: 13 }}>
        Text to encode
        <input className="tw-input" value={text} onChange={(e) => setText(e.target.value.slice(0, 120))} style={{ width: 280 }} />
      </label>
    </div>
  );
}
// #endregion

// #region Countdown
export function CountdownExample() {
  const [done, setDone] = useState(false);
  const [saleEnds] = useState(() => Date.now() + 3 * 86400_000 + 4 * 3600_000);
  return (
    <div style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "flex-start" }}>
      <div style={{ display: "grid", gap: 6 }}>
        <span className="tw-sub">Sale ends in</span>
        <Countdown to={saleEnds} label="Sale ends" />
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        <span className="tw-sub">{done ? "Time's up." : "Rest timer"}</span>
        <Countdown seconds={10} onDone={() => setDone(true)} label="Rest timer" />
      </div>
    </div>
  );
}
// #endregion

// #region Stopwatch
export function StopwatchExample() {
  return <Stopwatch />;
}
// #endregion

// #region StarRating
export function StarRatingExample() {
  const [rating, setRating] = useState(3.5);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <StarRating label="Your rating" value={rating} onChange={setRating} allowHalf size={26} />
      <span className="tw-sub" role="status">{rating ? `${rating} out of 5` : "No rating"}</span>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <StarRating label="Average rating" value={4.5} allowHalf size={16} />
        <span className="tw-sub">4.5 from 212 reviews</span>
      </div>
    </div>
  );
}
// #endregion

// #region ColorPicker
export function ColorPickerExample() {
  const [color, setColor] = useState("#6f9bff");
  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
      <ColorPicker value={color} onChange={setColor} label="Brand colour" />
      <div style={{ width: 160, height: 100, borderRadius: 10, background: color, display: "grid", placeItems: "center", color: "#fff", textShadow: "0 0 3px #000" }}>{color}</div>
    </div>
  );
}
// #endregion

// #region SignaturePad
export function SignaturePadExample() {
  const [sig, setSig] = useState<Signature | null>(null);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <SignaturePad onChange={setSig} />
      <span className="tw-sub" role="status">{sig ? `${sig.strokes.length} stroke${sig.strokes.length === 1 ? "" : "s"} captured.` : "Nothing signed yet."}</span>
    </div>
  );
}
// #endregion

// #region ImageGallery
export function ImageGalleryExample() {
  const images = ["Lough Corrib", "Connemara", "Slea Head", "Cliffs of Moher", "Giant's Causeway", "Glendalough"].map((name, i) => ({
    src: swatch(i * 48, name), alt: name, caption: `${name}, photo ${i + 1}`,
  }));
  return <ImageGallery images={images} columns={3} />;
}
// #endregion
