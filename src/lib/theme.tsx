import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ToastProvider } from "./core";
import { PortalCtx } from "./a11y";
import { StringsProvider } from "./strings";
import { ConfirmProvider } from "./overlays2";
import type { Strings } from "./strings";

export type ThemeName = "dusk" | "sand";
type ThemeCtx = { theme: ThemeName; setTheme: (t: ThemeName) => void; accent: string; setAccent: (c: string) => void };
const Ctx = createContext<ThemeCtx | null>(null);

/** Read or switch the theme and accent from anywhere under <ThemeProvider>. */
export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme must be used inside <ThemeProvider>");
  return c;
}

/* Picks black or white text for a given accent so primary buttons stay readable. */
/** Relative luminance (WCAG) of a #rrggbb colour, or null if it can't be read. */
export function luminance(hex: string) {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex.trim());
  if (!m) return null;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function inkFor(hex: string) {
  const l = luminance(hex);
  return l === null ? undefined : l > 0.4 ? "#0b0f14" : "#ffffff";
}

/**
 * Wrap your app once. Sets theme, accent and base styles, hosts overlays and toasts.
 * `theme="system"` follows the OS light/dark setting.
 */
export function ThemeProvider({ children, theme: initialTheme = "dusk", accent: initialAccent, radius = "medium", density = "comfortable", font, displayFont, strings, fullHeight, className, style }: {
  children: ReactNode; theme?: ThemeName | "system"; accent?: string;
  /** Replaces some or all of the kit's interface text, for translation or rewording. */
  strings?: Partial<Strings>;
  /** Scales every corner radius. */
  radius?: "none" | "small" | "medium" | "large";
  /** Compact lowers control heights and table row padding. */
  density?: "comfortable" | "compact";
  /** CSS font-family for body text, such as `"Atkinson Hyperlegible", system-ui, sans-serif`. Load the font yourself. */
  font?: string;
  /** CSS font-family for headings. Defaults to `font`. */
  displayFont?: string;
  fullHeight?: boolean; className?: string; style?: CSSProperties;
}) {
  const sys = () => (typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: light)").matches ? "sand" : "dusk");
  const [theme, setTheme] = useState<ThemeName>(() => (initialTheme === "system" ? sys() : initialTheme));
  const [accent, setAccent] = useState(initialAccent ?? "");
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialTheme !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: light)");
    const h = () => setTheme(mq.matches ? "sand" : "dusk");
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, [initialTheme]);

  const value = useMemo(() => ({ theme, setTheme, accent, setAccent }), [theme, accent]);
  // Without an accent prop the theme's own accent applies (it differs per theme for contrast).
  const vars = {
    ...(accent ? { ["--accent" as string]: accent, ["--accent-ink" as string]: inkFor(accent) } : {}),
    ...(font ? { ["--font-body" as string]: font, ["--font-display" as string]: displayFont ?? font } : displayFont ? { ["--font-display" as string]: displayFont } : {}),
  } as CSSProperties;
  return (
    <Ctx.Provider value={value}>
      <div data-theme={theme} data-radius={radius} data-density={density} className={`tw-root${className ? ` ${className}` : ""}`}
        style={{ ...vars, minHeight: fullHeight ? "100vh" : undefined, colorScheme: theme === "sand" ? "light" : "dark", ...style }}>
        <PortalCtx.Provider value={portal}>
          <StringsProvider strings={strings}><ToastProvider><ConfirmProvider>{children}</ConfirmProvider></ToastProvider></StringsProvider>
        </PortalCtx.Provider>
        <div ref={setPortal} className="tw-portal" />
      </div>
    </Ctx.Provider>
  );
}
