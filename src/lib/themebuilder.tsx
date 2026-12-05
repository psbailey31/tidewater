import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, Card, Field, Input, Segmented, Select, Switch } from "./core";
import { Progress, StatusChip } from "./display";
import { Checkbox } from "./forms";
import { CodeBlock } from "./datadisplay";
import { Sparkline } from "./charts";
import { ThemeProvider, luminance } from "./theme";
import type { ThemeName } from "./theme";

export type ThemeChoice = {
  theme: ThemeName;
  accent: string;
  radius: "none" | "small" | "medium" | "large";
  density: "comfortable" | "compact";
  /** Key from THEME_FONTS. */
  font: string;
};

/** Typefaces the builder offers. `google` is the Google Fonts family name, used when loadFonts is on. */
export const THEME_FONTS: { id: string; label: string; stack: string; google?: string }[] = [
  { id: "system", label: "System", stack: 'ui-sans-serif, -apple-system, "Segoe UI", system-ui, sans-serif' },
  { id: "atkinson", label: "Atkinson Hyperlegible", stack: '"Atkinson Hyperlegible", system-ui, sans-serif', google: "Atkinson+Hyperlegible:wght@400;700" },
  { id: "plex", label: "IBM Plex Sans", stack: '"IBM Plex Sans", system-ui, sans-serif', google: "IBM+Plex+Sans:wght@400;500;600" },
  { id: "overpass", label: "Overpass", stack: '"Overpass", system-ui, sans-serif', google: "Overpass:wght@400;500;600" },
  { id: "source", label: "Source Sans 3", stack: '"Source Sans 3", system-ui, sans-serif', google: "Source+Sans+3:wght@400;500;600" },
];

const ACCENTS = ["#6f9bff", "#2f5fd0", "#5fbfb0", "#1f8f80", "#c39be8", "#e8a36a", "#c26a1c", "#ef7d6e"];
const SURFACE: Record<ThemeName, string> = { dusk: "#1d1c1a", sand: "#ffffff" };

/** WCAG contrast ratio between two #rrggbb colours, or null if either can't be read. */
export function contrastRatio(a: string, b: string) {
  const la = luminance(a), lb = luminance(b);
  if (la === null || lb === null) return null;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** The JSX and CSS that reproduce a theme choice in your app. */
export function themeCode(c: ThemeChoice) {
  const font = THEME_FONTS.find((f) => f.id === c.font) ?? THEME_FONTS[0];
  const attrs = [`theme="${c.theme}"`, `accent="${c.accent}"`, c.radius !== "medium" && `radius="${c.radius}"`, c.density !== "comfortable" && `density="${c.density}"`, font.id !== "system" && `font={'${font.stack}'}`].filter(Boolean);
  const jsx = `<ThemeProvider ${attrs.join(" ")}>\n  <App />\n</ThemeProvider>`;
  const css = [
    `/* Without ThemeProvider: put these on the element with class="tw-root". */`,
    `.tw-root {`,
    `  --accent: ${c.accent};`,
    `  --font-body: ${font.stack};`,
    `  --font-display: var(--font-body);`,
    `}`,
    `/* and data-theme="${c.theme}" data-radius="${c.radius}" data-density="${c.density}" on the same element. */`,
    font.google ? `/* Font: https://fonts.google.com/specimen/${font.label.replace(/ /g, "+")} */` : "",
  ].filter(Boolean).join("\n");
  return { jsx, css };
}

/**
 * Pick an accent, radius, density, typeface and base theme, see them on real components, and copy the code.
 * `loadFonts` adds a Google Fonts stylesheet so the typefaces show; leave it off if your app must not call Google.
 */
export function ThemeBuilder({ initial, onChange, loadFonts = false }: {
  initial?: Partial<ThemeChoice>;
  onChange?: (c: ThemeChoice) => void;
  loadFonts?: boolean;
}) {
  const [c, setC] = useState<ThemeChoice>({ theme: "dusk", accent: "#6f9bff", radius: "medium", density: "comfortable", font: "system", ...initial });
  const set = <K extends keyof ThemeChoice>(k: K, v: ThemeChoice[K]) => setC((s) => ({ ...s, [k]: v }));
  const cb = useRef(onChange);
  cb.current = onChange;
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } cb.current?.(c); }, [c]);
  useEffect(() => {
    if (!loadFonts || typeof document === "undefined") return;
    const families = THEME_FONTS.filter((f) => f.google).map((f) => `family=${f.google}`).join("&");
    const href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    if (document.querySelector(`link[href="${href}"]`)) return;
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = href;
    document.head.appendChild(l);
  }, [loadFonts]);
  const font = THEME_FONTS.find((f) => f.id === c.font) ?? THEME_FONTS[0];
  const ratio = contrastRatio(c.accent, SURFACE[c.theme]);
  const code = useMemo(() => themeCode(c), [c]);
  const validHex = /^#[\da-f]{6}$/i.test(c.accent);
  const [check, setCheck] = useState(true);
  const [on, setOn] = useState(true);

  return (
    <div className="tw-themeb">
      <div className="tw-themeb__controls">
        <Field label="Base theme">{() => (
          <Segmented label="Base theme" value={c.theme} onChange={(v) => set("theme", v)} items={[{ id: "dusk", label: "Dusk" }, { id: "sand", label: "Sand" }]} />
        )}</Field>
        <Field label="Accent" hint={ratio !== null ? `${ratio.toFixed(1)}:1 against the ${c.theme} surface${ratio < 3 ? ". Below 3:1: focus rings and chart lines will be hard to see." : ""}` : "Use a #rrggbb colour."}>{(id) => (
          <div className="tw-themeb__accent">
            <div className="tw-themeb__swatches" role="radiogroup" aria-label="Preset accents">
              {ACCENTS.map((a) => (
                <button key={a} type="button" role="radio" aria-checked={c.accent.toLowerCase() === a} aria-label={a} className="tw-themeb__swatch" style={{ background: a }} onClick={() => set("accent", a)} />
              ))}
            </div>
            <input type="color" aria-label="Custom accent" className="tw-themeb__picker" value={validHex ? c.accent : "#6f9bff"} onChange={(e) => set("accent", e.target.value)} />
            <Input id={id} value={c.accent} invalid={!validHex} onChange={(e) => set("accent", e.target.value)} style={{ width: 100 }} spellCheck={false} />
          </div>
        )}</Field>
        <Field label="Corners">{() => (
          <Segmented label="Corners" value={c.radius} onChange={(v) => set("radius", v)} items={[{ id: "none", label: "Square" }, { id: "small", label: "Small" }, { id: "medium", label: "Medium" }, { id: "large", label: "Large" }]} />
        )}</Field>
        <Field label="Density">{() => (
          <Segmented label="Density" value={c.density} onChange={(v) => set("density", v)} items={[{ id: "comfortable", label: "Comfortable" }, { id: "compact", label: "Compact" }]} />
        )}</Field>
        <Field label="Typeface" hint={loadFonts || font.id === "system" ? undefined : "Shown only if the font is installed. Turn on loadFonts to preview it."}>{(id) => (
          <Select id={id} value={c.font} onChange={(e) => set("font", e.target.value)}>
            {THEME_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </Select>
        )}</Field>
      </div>

      <ThemeProvider key={c.theme} theme={c.theme} accent={validHex ? c.accent : undefined} radius={c.radius} density={c.density} font={font.id === "system" ? undefined : font.stack} className="tw-themeb__preview">
        <div className="tw-themeb__grid">
          <Card title="Deploy pipeline" subtitle="main · 4 min ago" actions={<Badge tone="ok" dot>Healthy</Badge>}>
            <div className="tw-themeb__stack">
              <div className="tw-themeb__row"><StatusChip status="running" /><StatusChip status="done" /><StatusChip status="failed" /></div>
              <Progress value={64} label="Build" />
              <Sparkline data={[4, 6, 5, 8, 7, 9, 12, 10, 13]} />
            </div>
          </Card>
          <Card title="Settings">
            <div className="tw-themeb__stack">
              <Field label="Workspace name">{(id) => <Input id={id} defaultValue="Tidewater" />}</Field>
              <Checkbox label="Email me when a run fails" checked={check} onChange={(e) => setCheck(e.target.checked)} />
              <div className="tw-themeb__row"><Switch label="Auto-retry failed steps" checked={on} onChange={setOn} /><span aria-hidden="true">Auto-retry failed steps</span></div>
              <div className="tw-themeb__row"><Button variant="primary">Save</Button><Button>Cancel</Button><Button variant="ghost">Reset</Button></div>
            </div>
          </Card>
        </div>
      </ThemeProvider>

      <div className="tw-themeb__code">
        <CodeBlock title="With ThemeProvider" language="tsx" code={code.jsx} />
        <CodeBlock title="Or as CSS" language="css" code={code.css} />
      </div>
    </div>
  );
}
