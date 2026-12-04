import { createContext, useContext, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ToastProvider } from "./core";

export type ThemeName = "dusk" | "sand";
type ThemeCtx = { theme: ThemeName; setTheme: (t: ThemeName) => void; accent: string; setAccent: (c: string) => void };
const Ctx = createContext<ThemeCtx | null>(null);

/** Hook to read or switch theme and accent from anywhere under <ThemeProvider>. */
export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme must be used inside <ThemeProvider>");
  return c;
}

/**
 * Wrap your app once. Sets the theme, accent colour and base styles, and provides toasts.
 * Pass `fullHeight` to make the wrapper fill the viewport.
 */
export function ThemeProvider({ children, theme: initialTheme = "dusk", accent: initialAccent = "#7fd6c2", fullHeight, className, style }: {
  children: ReactNode; theme?: ThemeName; accent?: string; fullHeight?: boolean; className?: string; style?: CSSProperties;
}) {
  const [theme, setTheme] = useState<ThemeName>(initialTheme);
  const [accent, setAccent] = useState(initialAccent);
  const value = useMemo(() => ({ theme, setTheme, accent, setAccent }), [theme, accent]);
  return (
    <Ctx.Provider value={value}>
      <div data-theme={theme} className={`tw-root${className ? ` ${className}` : ""}`}
        style={{ ["--accent" as string]: accent, minHeight: fullHeight ? "100vh" : undefined, ...style }}>
        <ToastProvider>{children}</ToastProvider>
      </div>
    </Ctx.Provider>
  );
}
