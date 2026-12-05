import { useEffect, useMemo, useState } from "react";
import type { ComponentType } from "react";
import { Badge, Button, Icon, PageTitle, SearchInput, useToast } from "../lib";
import metaA from "./meta-a.json";
import metaB from "./meta-b.json";
import metaC from "./meta-c.json";
import metaD from "./meta-d.json";
import propsJson from "./props.json";
import { fullSnippet, libNamesFrom, rowsFor } from "./snippet";
import type { Meta, PropsJson } from "./snippet";

const META = { ...metaA, ...metaB, ...metaC, ...metaD } as Record<string, Meta>;
const PROPS = propsJson as PropsJson;
const LIB_NAMES = libNamesFrom(PROPS);
const GROUP_ORDER = ["Setup", "Actions", "Forms", "Pickers", "Display", "Feedback", "Navigation", "Layout", "Overlays", "Data", "Planning", "Ops", "Dev tools", "Data sets", "Maps", "Charts", "Templates"];

// Example components and their raw source, loaded at build time by Vite.
const MODULES = import.meta.glob<Record<string, ComponentType>>("./examples/*.tsx", { eager: true });
const SOURCES = import.meta.glob<string>("./examples/*.tsx", { eager: true, query: "?raw", import: "default" });
const mod = (file: string) => MODULES[`./examples/${file}.tsx`] ?? {};
const src = (file: string) => SOURCES[`./examples/${file}.tsx`] ?? "";

export const USAGE_NAMES = Object.keys(META);

function readHash() {
  const [, name] = location.hash.slice(1).split("/");
  return name && META[name] ? name : "Button";
}

export function Usage() {
  const [name, setName] = useState(readHash);
  const [q, setQ] = useState("");
  useEffect(() => { history.replaceState(null, "", `#usage/${name}`); }, [name]);
  useEffect(() => {
    const h = () => { if (location.hash.startsWith("#usage/")) setName(readHash()); };
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);

  const groups = useMemo(() => {
    const hits = USAGE_NAMES.filter((n) => n.toLowerCase().includes(q.toLowerCase()) || META[n].summary.toLowerCase().includes(q.toLowerCase()));
    return GROUP_ORDER.map((g) => [g, hits.filter((n) => META[n].group === g)] as const).filter(([, ns]) => ns.length);
  }, [q]);

  return (
    <div className="usage">
      <aside className="usage__nav" aria-label="Components">
        <SearchInput aria-label="Find a component" placeholder="Find a component" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} />
        {groups.map(([g, ns]) => (
          <div key={g} className="tw-navgroup">
            <div className="tw-navgroup__label">{g}</div>
            {ns.map((n) => (
              <a key={n} href={`#usage/${n}`} className={`tw-navitem${n === name ? " is-active" : ""}`} aria-current={n === name ? "page" : undefined}
                onClick={(e) => { e.preventDefault(); setName(n); window.scrollTo(0, 0); }}>
                <span className="tw-navitem__label">{n}</span>
              </a>
            ))}
          </div>
        ))}
        {groups.length === 0 && <p className="tw-sub">No component matches “{q}”.</p>}
      </aside>
      <ComponentPage key={name} name={name} />
    </div>
  );
}

function ComponentPage({ name }: { name: string }) {
  const meta = META[name];
  const Example = mod(meta.file)[`${name}Example`];
  const code = fullSnippet(src(meta.file), name, LIB_NAMES);
  const tables = meta.template ? [] : meta.propsOf ?? [name];
  return (
    <article className={`usage__page${meta.template ? " usage__page--wide" : ""}`}>
      <PageTitle crumbs={["Usage", meta.group]} title={name} subtitle={meta.summary} />

      {(meta.when || meta.instead) && (
        <dl className="usage__when">
          {meta.when && <><dt>Use it for</dt><dd>{meta.when}</dd></>}
          {meta.instead && <><dt>Use something else</dt><dd>{meta.instead}</dd></>}
        </dl>
      )}

      <section>
        <h2 className="usage__h">Example</h2>
        <CodeExample code={code}>{Example ? <Example /> : <p className="tw-sub">No example yet.</p>}</CodeExample>
      </section>

      {tables.map((c) => {
        const rows = rowsFor(c, meta, PROPS, META);
        return (
          <section key={c}>
            <h2 className="usage__h">{tables.length > 1 ? `${c} props` : "Props"}</h2>
            {rows.length === 0 ? <p className="tw-sub">No props of its own. Accepts the native element's attributes.</p> : (
              <div className="tw-table-wrap">
                <table className="tw-table usage__props">
                  <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                  <tbody>
                    {rows.map((p) => (
                      <tr key={p.name}>
                        <td><code className="tw-mono">{p.name}</code>{p.required && <Badge tone="accent">required</Badge>}</td>
                        <td><code className="tw-mono usage__type">{p.type}</code></td>
                        <td>{p.default !== null ? <code className="tw-mono">{p.default}</code> : <span className="tw-sub">–</span>}</td>
                        <td>{p.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      {meta.hooks && (
        <section>
          <h2 className="usage__h">Hook</h2>
          <pre className="usage__code usage__code--inline"><code>{meta.hooks}</code></pre>
        </section>
      )}

      {meta.a11y && (
        <section>
          <h2 className="usage__h">Keyboard and accessibility</h2>
          <ul className="usage__list">{meta.a11y.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      )}
    </article>
  );
}

function CodeExample({ code, children }: { code: string; children: React.ReactNode }) {
  const toast = useToast();
  const [show, setShow] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); toast("Code copied", { tone: "ok" }); }
    catch { toast("Could not copy", { tone: "bad", description: "The browser blocked clipboard access." }); }
  };
  return (
    <div className="usage__example">
      <div className="usage__preview">{children}</div>
      <div className="usage__bar">
        <Button size="sm" variant="ghost" aria-expanded={show} icon={<Icon name={show ? "chevron-up" : "chevron-down"} />} onClick={() => setShow(!show)}>
          {show ? "Hide code" : "Show code"}
        </Button>
        <Button size="sm" variant="ghost" icon={<Icon name="copy" />} onClick={copy}>Copy</Button>
      </div>
      {show && <pre className="usage__code"><code>{code}</code></pre>}
    </div>
  );
}
