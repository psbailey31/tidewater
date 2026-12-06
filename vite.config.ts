import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The docs app. DOCS_BASE sets the folder it is served from: "/" for `npm run dev`,
// "/tidewater/" for the GitHub Pages site (set by .github/workflows/pages.yml).
export default defineConfig({
  plugins: [react()],
  base: process.env.DOCS_BASE ?? "/",
});
