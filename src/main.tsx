import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./lib";
// Import the stylesheets here, from the entry file. package.json marks only CSS as having side effects, so a
// production build skips the CSS imports inside re-export-only modules (src/lib/index.ts, src/showcase/index.ts).
// The dev server doesn't prune, which is why it looked fine there. Apps using the package import style.css themselves.
import "./lib/tokens.css";
import "./lib/base.css";
import "./lib/components.css";
import "./showcase/showcase.css";
import "./app.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider fullHeight>
      <App />
    </ThemeProvider>
  </StrictMode>
);
