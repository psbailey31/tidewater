import { useEffect, useMemo, useRef, useState } from "react";
import {
  Badge, Banner, Breadcrumb, Button, CodeBlock, CommandPalette, Freshness, Icon, Kbd, NavGroup, NavItem, Navbar, Segmented, Table, Tabs, useHotkey, useToast,
} from "../lib";
import type { Column, Command } from "../lib";

/* A developer docs site for a made-up API product, "Fieldnote". */
type Page = { id: string; title: string; group: string };
const PAGES: Page[] = [
  { id: "intro", title: "Introduction", group: "Get started" }, { id: "quickstart", title: "Quick start", group: "Get started" },
  { id: "auth", title: "Authentication", group: "Get started" }, { id: "webhooks", title: "Webhooks", group: "Guides" },
  { id: "pagination", title: "Pagination", group: "Guides" }, { id: "errors", title: "Errors", group: "Guides" },
  { id: "runs", title: "Runs", group: "API reference" }, { id: "workflows", title: "Workflows", group: "API reference" },
];
const SECTIONS = [
  { id: "install", title: "Install the SDK" }, { id: "create", title: "Create your first run" },
  { id: "params", title: "Parameters" }, { id: "response", title: "The response" }, { id: "next", title: "Next steps" },
];
type Param = { name: string; type: string; required: boolean; text: string };
const PARAMS: Param[] = [
  { name: "workflow", type: "string", required: true, text: "The ID of the workflow to start, such as wf_invoice_recon." },
  { name: "input", type: "object", required: false, text: "Values passed to the workflow's first step." },
  { name: "idempotency_key", type: "string", required: false, text: "Send the same key again and you get the first run back instead of a new one." },
  { name: "notify", type: "boolean", required: false, text: "Send an email to the workflow owner when the run finishes. Default false." },
];
const PARAM_COLS: Column<Param>[] = [
  { key: "name", header: "Name", render: (p) => <code className="tw-mono">{p.name}</code> },
  { key: "type", header: "Type", render: (p) => <span className="tw-sub">{p.type}</span> },
  { key: "req", header: "", render: (p) => (p.required ? <Badge tone="accent">required</Badge> : null) },
  { key: "text", header: "Description", render: (p) => p.text },
];
const INSTALL: Record<string, string> = { npm: "npm install @fieldnote/sdk", pnpm: "pnpm add @fieldnote/sdk", yarn: "yarn add @fieldnote/sdk" };
const CREATE = `import { Fieldnote } from "@fieldnote/sdk";

const fieldnote = new Fieldnote({ apiKey: process.env.FIELDNOTE_KEY });

const run = await fieldnote.runs.create({
  workflow: "wf_invoice_recon",
  input: { month: "2026-11" },
  idempotency_key: "recon-2026-11",
});

console.log(run.id, run.status); // run_8841 queued`;
const RESPONSE = { id: "run_8841", object: "run", workflow: "wf_invoice_recon", status: "queued", created: "2026-12-06T09:40:12Z", steps: { total: 6, done: 0 }, links: { self: "/v2/runs/run_8841" } };

export function DocsSiteShowcase() {
  const toast = useToast();
  const [page, setPage] = useState("quickstart");
  const [pm, setPm] = useState<"npm" | "pnpm" | "yarn">("npm");
  const [palette, setPalette] = useState(false);
  const [active, setActive] = useState(SECTIONS[0].id);
  const [helpful, setHelpful] = useState<string>("");
  const article = useRef<HTMLElement>(null);
  useHotkey("k", () => setPalette(true), "Search the docs"); // Cmd/Ctrl+K

  // Highlight the section being read in "On this page".
  useEffect(() => {
    const root = article.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => {
      const top = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (top) setActive(top.target.id);
    }, { rootMargin: "-80px 0px -60% 0px" });
    root.querySelectorAll("h2[id]").forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [page]);

  const commands: Command[] = useMemo(() => [
    ...PAGES.map((p) => ({ id: p.id, label: p.title, group: p.group, icon: <Icon name="file" />, run: () => setPage(p.id) })),
    ...SECTIONS.map((s) => ({ id: `s-${s.id}`, label: s.title, group: "On this page", icon: <Icon name="hash" />, run: () => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" }) })),
  ], []);
  const groups = [...new Set(PAGES.map((p) => p.group))];
  const current = PAGES.find((p) => p.id === page) ?? PAGES[1];
  const idx = PAGES.indexOf(current);
  const jump = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <div className="sc-docs">
      <Navbar label="Fieldnote docs"
        brand={<><span className="sc-logo sc-logo--field" />Fieldnote <span className="tw-sub">Docs</span></>}
        items={[
          { id: "docs", label: "Docs", active: true, onClick: () => setPage("intro") },
          { id: "api", label: "API reference", onClick: () => setPage("runs") },
          { id: "changelog", label: "Changelog", badge: "New", onClick: () => toast("Changelog is part of the demo only") },
        ]}
        search={<button type="button" className="sc-docs__search" onClick={() => setPalette(true)}><Icon name="search" size={14} />Search docs<Kbd>⌘K</Kbd></button>}
        actions={<Button size="sm" variant="primary">Get an API key</Button>} />

      <div className="sc-docs__body">
        <nav className="sc-docs__nav" aria-label="Documentation">
          {groups.map((g) => (
            <NavGroup key={g} label={g}>
              {PAGES.filter((p) => p.group === g).map((p) => <NavItem key={p.id} label={p.title} active={p.id === page} onClick={() => setPage(p.id)} />)}
            </NavGroup>
          ))}
        </nav>

        <article className="sc-docs__article" ref={article}>
          <Breadcrumb items={[{ label: "Docs" }, { label: current.group }, { label: current.title }]} />
          <h1 className="sc-h1">{current.title}</h1>
          <p className="sc-lead">Start a workflow run from your own code in about five minutes. You need a Fieldnote account and an API key with the <code className="tw-mono">runs:write</code> permission.</p>
          <Banner tone="neutral" title="Using the old v1 API?" text="v1 stops working on 31 March 2027. The upgrade guide lists every change." action="Read the guide" onAction={() => toast("Upgrade guide is part of the demo only")} />

          <h2 id="install" className="sc-h2">Install the SDK</h2>
          <p>The SDK works in Node 18 or later and in edge runtimes. It has no dependencies.</p>
          <Tabs label="Package manager" value={pm} onChange={setPm} items={[{ id: "npm", label: "npm" }, { id: "pnpm", label: "pnpm" }, { id: "yarn", label: "yarn" }]} />
          <CodeBlock code={INSTALL[pm]} language="bash" />

          <h2 id="create" className="sc-h2">Create your first run</h2>
          <p>Keep your key out of your code: read it from an environment variable. The idempotency key makes retries safe, so a network error never starts the same run twice.</p>
          <CodeBlock code={CREATE} language="ts" title="start-run.ts" lineNumbers />

          <h2 id="params" className="sc-h2">Parameters</h2>
          <Table columns={PARAM_COLS} rows={PARAMS} rowKey={(p) => p.name} />

          <h2 id="response" className="sc-h2">The response</h2>
          <p>The run starts as <code className="tw-mono">queued</code>. Poll it, or better, listen for the <code className="tw-mono">run.finished</code> webhook.</p>
          <CodeBlock json={RESPONSE} title="200 OK" />
          <Banner tone="warn" title="Rate limits" text="Each key can start 60 runs a minute. Past that you get a 429 with a Retry-After header." />

          <h2 id="next" className="sc-h2">Next steps</h2>
          <div className="sc-docs__pager">
            {idx > 0 && <button type="button" className="sc-docs__card" onClick={() => setPage(PAGES[idx - 1].id)}><span className="tw-sub">Previous</span>{PAGES[idx - 1].title}</button>}
            {idx < PAGES.length - 1 && <button type="button" className="sc-docs__card sc-docs__card--next" onClick={() => setPage(PAGES[idx + 1].id)}><span className="tw-sub">Next</span>{PAGES[idx + 1].title}</button>}
          </div>

          <footer className="sc-docs__foot">
            <span className="sc-who">Was this page helpful?
              <Segmented label="Was this page helpful?" size="sm" value={helpful} onChange={(v) => { setHelpful(v); toast("Thanks for the feedback", { tone: "ok" }); }}
                items={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }]} />
            </span>
            <Freshness updatedAt={Date.now() - 3 * 864e5} staleAfter={90 * 864e5} />
          </footer>
        </article>

        <aside className="sc-docs__toc" aria-label="On this page">
          <span className="sc-docs__toc-title">On this page</span>
          {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} onClick={jump(s.id)} className={active === s.id ? "is-active" : undefined}>{s.title}</a>)}
          <a href="#" className="sc-docs__edit" onClick={(e) => { e.preventDefault(); toast("Opens the page on GitHub in a real site"); }}><Icon name="edit" size={13} />Edit this page</a>
        </aside>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} commands={commands} placeholder="Search the docs" />
    </div>
  );
}
