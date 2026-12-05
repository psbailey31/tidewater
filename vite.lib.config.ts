import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

// Library build: dist/index.js + dist/style.css, plus one file per map shape in dist/maps/
// (imported as "@psbailey/tidewater/maps/IE", so apps load only the countries they use).
// Types come from tsc (tsconfig.lib.json).
const maps = Object.fromEntries(
  readdirSync(resolve(__dirname, "src/maps")).filter((f) => f.endsWith(".ts")).map((f) => [`maps/${f.slice(0, -3)}`, resolve(__dirname, "src/maps", f)]),
);

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: false,
    cssCodeSplit: false,
    lib: {
      entry: { index: resolve(__dirname, "src/lib/index.ts"), ...maps },
      formats: ["es"],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: { assetFileNames: "style.css" },
    },
  },
});
