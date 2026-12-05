import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

// Library build: dist/index.js + dist/style.css, plus one file per map shape in dist/maps/
// (imported as "@psbailey/tidewater/maps/IE", so apps load only the countries they use).
// Types come from tsc (tsconfig.lib.json).
const entries = (dir: string) => Object.fromEntries(
  readdirSync(resolve(__dirname, "src", dir)).filter((f) => f.endsWith(".ts")).map((f) => [`${dir}/${f.slice(0, -3)}`, resolve(__dirname, "src", dir, f)]),
);
// Countries, the world outline and per-country regions ("maps/regions/IE").
const maps = { ...entries("maps"), ...entries("maps/regions") };

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: false,
    // public/ holds sample media for the docs site only.
    copyPublicDir: false,
    cssCodeSplit: false,
    lib: {
      entry: { index: resolve(__dirname, "src/lib/index.ts"), ...maps },
      formats: ["es"],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      // One output file per source module (dist/lib/core.js, dist/lib/charts.js, …), so an app's bundler
      // keeps only the modules it imports. A single bundled index.js made a Button-only app carry ~60 KB.
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js", assetFileNames: "style.css" },
    },
  },
});
