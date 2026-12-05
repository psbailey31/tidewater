import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent as RPointerEvent } from "react";
import { Portal, useEscape, useFocusTrap, usePresence, useScrollLock } from "./a11y";
import { Button, IconButton, Input } from "./core";
import { Icon } from "./icons";
import { useNow } from "./live";
import { qrMatrix } from "./qr";
import type { QrLevel } from "./qr";
import { useStrings } from "./strings";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pad = (n: number, w = 2) => String(Math.floor(n)).padStart(w, "0");

/* ---------- QRCode ---------- */

/**
 * A QR code drawn as one SVG path, with no libraries and no network. It encodes the text as UTF-8 and holds up to
 * about 200 characters at the default level (see `qrCapacity`). The dark modules are always `fg` on a `bg` square,
 * with a four-module quiet zone, because scanners need dark on light even when the page is dark.
 */
export function QRCode({ value, size = 160, level = "M", fg = "#111111", bg = "#ffffff", margin = 4, label }: {
  /** The text or URL to encode. */
  value: string;
  /** Width and height in pixels. */
  size?: number;
  /** Error correction: L recovers about 7% damage, M 15%, Q 25%, H 30%. Higher levels hold less text. */
  level?: QrLevel;
  /** Colour of the dark modules. Keep it much darker than `bg`. */
  fg?: string;
  /** Colour of the light modules and the margin. */
  bg?: string;
  /** Quiet zone around the code, in modules. Scanners want at least 4. */
  margin?: number;
  /** Accessible name. Defaults to the encoded text. */
  label?: string;
}) {
  const { d, n } = useMemo(() => {
    const m = qrMatrix(value, level);
    let path = "";
    m.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        if (!row[x]) { x++; continue; }
        let e = x;
        while (e < row.length && row[e]) e++;
        path += `M${x + margin} ${y + margin}h${e - x}v1h${-(e - x)}z`;
        x = e;
      }
    });
    return { d: path, n: m.length + margin * 2 };
  }, [value, level, margin]);
  return (
    <svg className="tw-qr" width={size} height={size} viewBox={`0 0 ${n} ${n}`} role="img" aria-label={label ?? `QR code: ${value}`} shapeRendering="crispEdges">
      <rect width={n} height={n} fill={bg} />
      <path d={d} fill={fg} />
    </svg>
  );
}

/* ---------- Countdown and Stopwatch ---------- */

const spoken = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return [d && `${d} d`, (d || h) && `${h} h`, `${m} min`, `${sec} s`].filter(Boolean).join(" ");
};

/**
 * Counts down to a moment (`to`) or from a length of time (`seconds`, with Start, Pause and Reset buttons).
 * It shows days only when there are some. The display is a `timer` role, which screen readers do not read out every
 * second; its name carries the time left whenever someone moves to it.
 */
export function Countdown({ to, seconds = 60, autoStart = false, onDone, label }: {
  /** A date to count down to. When set, the buttons are hidden. */
  to?: Date | number | string;
  /** Length of a timer with buttons, when `to` is not set. */
  seconds?: number;
  /** Starts a timer with buttons straight away. */
  autoStart?: boolean;
  /** Called once when it reaches zero. */
  onDone?: () => void;
  /** Accessible name, for example "Sale ends". */
  label?: string;
}) {
  const str = useStrings();
  const now = useNow(250);
  const [run, setRun] = useState<{ endsAt: number | null; paused: number | null }>(() => ({ endsAt: autoStart ? Date.now() + seconds * 1000 : null, paused: null }));
  const target = to === undefined ? null : +new Date(to);
  const left = target !== null ? Math.max(0, target - now) : run.endsAt !== null ? Math.max(0, run.endsAt - now) : run.paused ?? seconds * 1000;
  const running = target !== null ? left > 0 : run.endsAt !== null && left > 0;
  const fired = useRef(false);
  const cb = useRef(onDone);
  cb.current = onDone;
  useEffect(() => {
    if (left > 0) { fired.current = false; return; }
    if (!fired.current && (target !== null || run.endsAt !== null)) { fired.current = true; cb.current?.(); }
  }, [left, target, run.endsAt]);

  const s = Math.ceil(left / 1000);
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const segs: [string, string][] = [...(d ? [[String(d), str.days] as [string, string]] : []), [pad(h), str.hours], [pad(m), str.minutes], [pad(sec), str.seconds]];
  const startOrResume = () => setRun((r) => ({ endsAt: Date.now() + (r.paused ?? seconds * 1000), paused: null }));
  return (
    <div className="tw-count">
      <div className="tw-count__time" role="timer" aria-label={`${label ?? str.timeLeft}: ${spoken(left)}`}>
        {segs.map(([v, u]) => (
          <span key={u} className="tw-count__seg"><span className="tw-count__num" aria-hidden="true">{v}</span><span className="tw-count__unit" aria-hidden="true">{u}</span></span>
        ))}
      </div>
      {target === null && (
        <div className="tw-count__btns">
          {running
            ? <Button size="sm" onClick={() => setRun({ endsAt: null, paused: left })}>{str.pause}</Button>
            : <Button size="sm" variant="primary" disabled={left === 0} onClick={startOrResume}>{run.paused !== null ? str.resume : str.start}</Button>}
          <Button size="sm" variant="ghost" onClick={() => setRun({ endsAt: null, paused: null })}>{str.reset}</Button>
        </div>
      )}
    </div>
  );
}

const clock = (ms: number) => {
  const t = Math.floor(ms / 10), cs = t % 100, s = Math.floor(t / 100) % 60, m = Math.floor(t / 6000) % 60, h = Math.floor(t / 360000);
  return `${h ? `${h}:${pad(m)}` : pad(m)}:${pad(s)}.${pad(cs)}`;
};

/** A stopwatch with Start/Pause, Lap and Reset. Laps list the split and the total, newest first. */
export function Stopwatch({ onLap, showLaps = true }: {
  /** Called with the split time and total time in milliseconds when Lap is pressed. */
  onLap?: (split: number, total: number) => void;
  /** Lists the laps under the display. */
  showLaps?: boolean;
}) {
  const str = useStrings();
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const base = useRef(0);
  const total = useRef(0);
  total.current = elapsed;
  useEffect(() => {
    if (!running) return;
    base.current = performance.now() - total.current;
    const t = window.setInterval(() => setElapsed(performance.now() - base.current), 40);
    return () => window.clearInterval(t);
  }, [running]);
  const lap = () => {
    const last = laps.length ? laps[laps.length - 1] : 0;
    setLaps([...laps, elapsed]);
    onLap?.(elapsed - last, elapsed);
  };
  return (
    <div className="tw-watch">
      <div className="tw-watch__time" role="timer" aria-label={clock(elapsed)}><span aria-hidden="true">{clock(elapsed)}</span></div>
      <div className="tw-count__btns">
        <Button size="sm" variant={running ? "default" : "primary"} onClick={() => setRunning(!running)}>{running ? str.pause : elapsed > 0 ? str.resume : str.start}</Button>
        <Button size="sm" disabled={!running} onClick={lap}>{str.lap}</Button>
        <Button size="sm" variant="ghost" disabled={elapsed === 0 && !running} onClick={() => { setRunning(false); setElapsed(0); setLaps([]); }}>{str.reset}</Button>
      </div>
      {showLaps && laps.length > 0 && (
        <ol className="tw-watch__laps" reversed aria-label={str.lap}>
          {[...laps].reverse().map((t, i) => {
            const idx = laps.length - 1 - i;
            return <li key={idx}><span>{str.lap} {idx + 1}</span><span>{clock(t - (idx ? laps[idx - 1] : 0))}</span><span className="tw-sub">{clock(t)}</span></li>;
          })}
        </ol>
      )}
    </div>
  );
}

/* ---------- StarRating ---------- */

/**
 * Shows or collects a rating. It is a slider: arrow keys change it, Home clears it, End gives the top rating.
 * With `onChange` missing it is read-only and shows its value in half stars when `allowHalf` is set.
 */
export function StarRating({ value, onChange, max = 5, allowHalf = false, clearable = true, size = 20, label = "Rating", name }: {
  /** Current rating from 0 to `max`. */
  value: number;
  /** Called with the new rating. Without it the stars are read-only. */
  onChange?: (value: number) => void;
  /** Number of stars. */
  max?: number;
  /** Lets the reader pick halves: left half of a star, or the arrow keys, step by 0.5. */
  allowHalf?: boolean;
  /** Pressing the current rating again sets it to 0. */
  clearable?: boolean;
  /** Star size in pixels. */
  size?: number;
  /** Accessible name. */
  label?: string;
  /** Adds a hidden input with this name so the value posts with a form. */
  name?: string;
}) {
  const str = useStrings();
  const [hover, setHover] = useState<number | null>(null);
  const step = allowHalf ? 0.5 : 1;
  const shown = hover ?? value;
  const set = (v: number) => onChange?.(clamp(v, 0, max));
  const from = (e: { clientX: number; currentTarget: HTMLElement }, i: number) => {
    const r = e.currentTarget.getBoundingClientRect();
    return allowHalf && r.width > 0 && e.clientX - r.left < r.width / 2 ? i - 0.5 : i;
  };
  const stars = Array.from({ length: max }, (_, k) => k + 1);
  const body = stars.map((i) => {
    const frac = clamp(shown - (i - 1), 0, 1);
    return (
      <span key={i} className="tw-star" style={{ width: size, height: size }}
        onClick={onChange ? (e) => { const v = from(e, i); set(clearable && v === value ? 0 : v); } : undefined}
        onMouseMove={onChange ? (e) => setHover(from(e, i)) : undefined}>
        <Icon name="star" size={size} className="tw-star__bg" />
        <span className="tw-star__fill" style={{ width: `${frac * 100}%` }}><Icon name="star" size={size} filled /></span>
      </span>
    );
  });
  if (!onChange) {
    return <span className="tw-stars" role="img" aria-label={`${label}: ${str.ratingOf(value, max)}`}>{body}</span>;
  }
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    const to = k === "ArrowRight" || k === "ArrowUp" ? value + step : k === "ArrowLeft" || k === "ArrowDown" ? value - step
      : k === "Home" ? 0 : k === "End" ? max : null;
    if (to === null) return;
    e.preventDefault();
    set(to);
  };
  return (
    <>
      <span className="tw-stars tw-stars--input" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}
        aria-valuetext={str.ratingOf(value, max)} onKeyDown={onKey} onMouseLeave={() => setHover(null)}>
        {body}
      </span>
      {name && <input type="hidden" name={name} value={value} />}
    </>
  );
}

/* ---------- ColorPicker ---------- */

type Hsv = { h: number; s: number; v: number };

/** Hex colour (`#rgb` or `#rrggbb`) to hue (0-360), saturation and value (0-1). Returns null when it is not a colour. */
export function hexToHsv(hex: string): Hsv | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let t = m[1];
  if (t.length === 3) t = t.split("").map((c) => c + c).join("");
  const n = parseInt(t, 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: mx ? d / mx : 0, v: mx };
}
/** Hue (0-360), saturation and value (0-1) to `#rrggbb`. */
export function hsvToHex({ h, s, v }: Hsv): string {
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  const to = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${to(f(5))}${to(f(3))}${to(f(1))}`;
}

const DEFAULT_SWATCHES = ["#e5484d", "#f08c3a", "#e5b45a", "#6cc28e", "#3fa7a0", "#6f9bff", "#8e7cc3", "#d6409f", "#1c1b19", "#8a8780", "#edebe7", "#ffffff"];

/**
 * A colour picker: a square for saturation and brightness, a hue slider, a hex box and optional swatches.
 * The value is always `#rrggbb`. The square answers to the arrow keys (Shift for bigger steps).
 */
export function ColorPicker({ value, onChange, swatches = DEFAULT_SWATCHES, label = "Colour" }: {
  /** Current colour as `#rrggbb`. */
  value: string;
  onChange: (hex: string) => void;
  /** Colours to pick in one click. Pass an empty list to hide them. */
  swatches?: string[];
  /** Accessible name of the picker. */
  label?: string;
}) {
  const str = useStrings();
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value) ?? { h: 0, s: 0, v: 0 });
  const [text, setText] = useState(value);
  // Follow the controlled value, but keep our hue when the colour is grey (grey has no hue of its own).
  useEffect(() => {
    if (hsvToHex(hsv).toLowerCase() === value.toLowerCase()) return;
    const next = hexToHsv(value);
    if (next) setHsv(next.s === 0 || next.v === 0 ? { ...next, h: hsv.h } : next);
    setText(value);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const area = useRef<HTMLDivElement>(null);
  const commit = (n: Hsv) => { setHsv(n); const hex = hsvToHex(n); setText(hex); onChange(hex); };
  const fromPointer = (e: RPointerEvent) => {
    const r = area.current?.getBoundingClientRect();
    if (!r || !r.width || !r.height) return;
    commit({ ...hsv, s: clamp((e.clientX - r.left) / r.width, 0, 1), v: 1 - clamp((e.clientY - r.top) / r.height, 0, 1) });
  };
  const onKey = (e: KeyboardEvent) => {
    const d = e.shiftKey ? 0.1 : 0.02;
    const to = e.key === "ArrowRight" ? { ...hsv, s: clamp(hsv.s + d, 0, 1) } : e.key === "ArrowLeft" ? { ...hsv, s: clamp(hsv.s - d, 0, 1) }
      : e.key === "ArrowUp" ? { ...hsv, v: clamp(hsv.v + d, 0, 1) } : e.key === "ArrowDown" ? { ...hsv, v: clamp(hsv.v - d, 0, 1) } : null;
    if (!to) return;
    e.preventDefault();
    commit(to);
  };
  const hex = hsvToHex(hsv);
  return (
    <div className="tw-color" role="group" aria-label={label}>
      <div ref={area} className="tw-color__area" tabIndex={0} role="slider" aria-roledescription="2D slider" aria-label={`${str.saturation} / ${str.brightness}`}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={`${str.saturation} ${Math.round(hsv.s * 100)}%, ${str.brightness} ${Math.round(hsv.v * 100)}%`}
        style={{ ["--hue" as string]: `hsl(${hsv.h} 100% 50%)` }} onKeyDown={onKey}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); fromPointer(e); }}
        onPointerMove={(e) => { if (e.buttons) fromPointer(e); }}>
        <span className="tw-color__knob" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }} />
      </div>
      <input type="range" className="tw-color__hue" min={0} max={360} step={1} value={Math.round(hsv.h)} aria-label={str.hue}
        onChange={(e) => commit({ ...hsv, h: Number(e.target.value) })} />
      <div className="tw-color__row">
        <span className="tw-color__chip" style={{ background: hex }} aria-hidden="true" />
        <Input className="tw-color__hex tw-mono" aria-label={str.colorHex} value={text} maxLength={7} spellCheck={false}
          invalid={!hexToHsv(text)}
          onChange={(e) => { setText(e.target.value); const n = hexToHsv(e.target.value); if (n) { setHsv(n.s === 0 || n.v === 0 ? { ...n, h: hsv.h } : n); onChange(hsvToHex(n)); } }}
          onBlur={() => setText(hex)} />
      </div>
      {swatches.length > 0 && (
        <div className="tw-color__swatches">
          {swatches.map((c) => (
            <button key={c} type="button" className={cx("tw-color__sw", c.toLowerCase() === hex.toLowerCase() && "is-on")} style={{ background: c }}
              aria-label={c} aria-pressed={c.toLowerCase() === hex.toLowerCase()} onClick={() => { const n = hexToHsv(c); if (n) commit(n); }} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- SignaturePad ---------- */

/** A drawn signature: strokes of [x, y] points in a `width` by `height` box. */
export type Signature = { width: number; height: number; strokes: [number, number][][] };

const strokePath = (pts: [number, number][]) =>
  pts.length === 1 ? `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}h.01`
    : pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** The signature as a standalone SVG string, to save or upload. Use `svgToPng` for a PNG. */
export function signatureToSvg(sig: Signature, opts: { stroke?: string; strokeWidth?: number; background?: string } = {}): string {
  const { stroke = "#111111", strokeWidth = 2.5, background } = opts;
  const paths = sig.strokes.map((s) => `<path d="${strokePath(s)}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sig.width} ${sig.height}" width="${sig.width}" height="${sig.height}">${background ? `<rect width="100%" height="100%" fill="${background}"/>` : ""}<g fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`;
}

/**
 * A box to sign in with a mouse, finger or pen. The signature is kept as vector strokes, so it stays sharp at any size.
 * Drawing needs a pointer; if you need another route, offer a typed-name field beside it.
 */
export function SignaturePad({ value, onChange, aspect = 3, label }: {
  /** The signature (controlled). Leave out to let the pad keep its own. */
  value?: Signature | null;
  /** Called with the signature after each stroke, and with null when cleared. */
  onChange?: (sig: Signature | null) => void;
  /** Width divided by height of the drawing box. */
  aspect?: number;
  /** Accessible name. */
  label?: string;
}) {
  const str = useStrings();
  const W = 600, H = Math.round(W / aspect);
  const [own, setOwn] = useState<Signature | null>(null);
  const sig = value === undefined ? own : value;
  const [live, setLive] = useState<[number, number][] | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const strokes = sig?.strokes ?? [];
  const emit = (next: [number, number][][]) => {
    const s = next.length ? { width: W, height: H, strokes: next } : null;
    setOwn(s);
    onChange?.(s);
  };
  const at = (e: RPointerEvent): [number, number] => {
    const r = svg.current?.getBoundingClientRect();
    const sx = r && r.width ? W / r.width : 1, sy = r && r.height ? H / r.height : 1;
    return [((e.clientX || 0) - (r?.left ?? 0)) * sx, ((e.clientY || 0) - (r?.top ?? 0)) * sy];
  };
  return (
    <div className="tw-sign">
      <svg ref={svg} className="tw-sign__box" viewBox={`0 0 ${W} ${H}`} style={{ aspectRatio: `${W} / ${H}` }} role="img" aria-label={label ?? str.signatureLabel}
        onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); setLive([at(e)]); }}
        onPointerMove={(e) => { if (live) { const p = at(e); const l = live[live.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 1.5) setLive([...live, p]); } }}
        onPointerUp={() => { if (live) { emit([...strokes, live]); setLive(null); } }}
        onPointerCancel={() => setLive(null)}>
        <line x1="24" x2={W - 24} y1={H - 34} y2={H - 34} className="tw-sign__line" />
        {strokes.length === 0 && !live && <text x={W / 2} y={H / 2} textAnchor="middle" className="tw-sign__hint">{str.signatureEmpty}</text>}
        <g className="tw-sign__ink">
          {strokes.map((s, i) => <path key={i} d={strokePath(s)} />)}
          {live && <path d={strokePath(live)} />}
        </g>
      </svg>
      <div className="tw-count__btns">
        <Button size="sm" variant="ghost" disabled={!strokes.length} icon={<Icon name="undo" size={14} />} onClick={() => emit(strokes.slice(0, -1))}>{str.undo}</Button>
        <Button size="sm" variant="ghost" disabled={!strokes.length} onClick={() => emit([])}>{str.clear}</Button>
      </div>
    </div>
  );
}

/* ---------- ImageGallery ---------- */

/** One picture in an `ImageGallery`. */
export type GalleryImage = {
  src: string;
  /** What the picture shows. Required: it is the name of the thumbnail button. */
  alt: string;
  /** Smaller version for the grid. Defaults to `src`. */
  thumb?: string;
  /** Text under the picture in the full-screen view. */
  caption?: string;
};

/**
 * A grid of thumbnails. Pressing one opens it full screen, where the arrow keys, Home and End move between pictures
 * and Esc closes. Focus goes back to the thumbnail that opened it.
 */
export function ImageGallery({ images, columns = 4, aspect = "4 / 3", label = "Images" }: {
  images: GalleryImage[];
  /** Thumbnails per row on a wide screen. Narrower screens use fewer. */
  columns?: number;
  /** Shape of each thumbnail, as a CSS aspect-ratio. */
  aspect?: string;
  /** Accessible name of the gallery. */
  label?: string;
}) {
  const str = useStrings();
  const [index, setIndex] = useState<number | null>(null);
  const [last, setLast] = useState<number | null>(null);
  const open = index !== null;
  const { mounted, state } = usePresence(open);
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const close = () => setIndex(null);
  useEscape(open, close);
  useScrollLock(open);
  useFocusTrap(ref, open && mounted);
  const shownIndex = index ?? last ?? 0;
  useEffect(() => { if (index !== null) setLast(index); }, [index]);
  const go = (to: number) => setIndex(((to % images.length) + images.length) % images.length);
  const img = images[shownIndex];
  const onKey = (e: KeyboardEvent) => {
    if (index === null) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(images.length - 1); }
  };
  return (
    <>
      <ul className="tw-gallery" aria-label={label} style={{ ["--cols" as string]: columns }}>
        {images.map((im, i) => (
          <li key={im.src + i}>
            <button type="button" className="tw-gallery__thumb" style={{ aspectRatio: aspect }} aria-label={str.galleryOpen(im.alt)} onClick={() => setIndex(i)}>
              <img src={im.thumb ?? im.src} alt="" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      {mounted && img && (
        <Portal>
          <div className="tw-overlay tw-lightbox" data-state={state} onMouseDown={close}>
            <div ref={ref} tabIndex={-1} className="tw-lightbox__box" role="dialog" aria-modal="true" aria-labelledby={titleId} data-state={state}
              onKeyDown={onKey} onMouseDown={(e) => e.stopPropagation()}>
              <h3 id={titleId} className="tw-sr">{img.alt}</h3>
              <div className="tw-lightbox__top">
                <span className="tw-lightbox__count" role="status">{str.galleryCount(shownIndex + 1, images.length)}</span>
                <IconButton label={str.galleryClose} variant="ghost" onClick={close}><Icon name="x" size={16} /></IconButton>
              </div>
              <div className="tw-lightbox__stage">
                {images.length > 1 && <IconButton label={str.galleryPrev} variant="ghost" onClick={() => go(shownIndex - 1)}><Icon name="chevron-left" size={18} /></IconButton>}
                <img className="tw-lightbox__img" src={img.src} alt={img.alt} />
                {images.length > 1 && <IconButton label={str.galleryNext} variant="ghost" onClick={() => go(shownIndex + 1)}><Icon name="chevron-right" size={18} /></IconButton>}
              </div>
              {img.caption && <p className="tw-lightbox__cap">{img.caption}</p>}
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
