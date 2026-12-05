import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Icon } from "./icons";
import { searchCities, cityId } from "./cities";
import type { City, CityData } from "./cities";
import { countryName } from "./presets";
import { useDebounced } from "./hooks";

/* ---------- Place search ---------- */
/**
 * A search box for places, filled from the `cities` data set. Picking one calls `onSelect` with the city,
 * which you can turn into a marker or use to centre a map: `onSelect={(c) => setMarkers([{ lat: c.lat, lon: c.lon, label: c.name }])}`.
 */
export function PlaceSearch({ data, onSelect, placeholder = "Search for a place", label = "Search for a place", country, limit = 8, minPopulation = 0, locale, clearOnSelect = false }: {
  /** `import cities from "@psbailey/tidewater/maps/cities"`. */
  data: CityData;
  onSelect: (city: City) => void;
  placeholder?: string;
  /** Accessible name of the box. */
  label?: string;
  /** Only places in this country (ISO code). Typing "Cork, IE" also works. */
  country?: string;
  limit?: number;
  minPopulation?: number;
  locale?: string;
  /** Empty the box after a pick, for "add a place" boxes. */
  clearOnSelect?: boolean;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const dq = useDebounced(q, 120);
  const hits = useMemo(() => (dq.trim() ? searchCities(data, dq, { country, limit, minPopulation }) : []), [data, dq, country, limit, minPopulation]);
  useEffect(() => setActive(0), [dq]);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const off = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, []);
  const pick = (c?: City) => {
    if (!c) return;
    onSelect(c);
    setQ(clearOnSelect ? "" : `${c.name}, ${countryName(c.country, locale)}`);
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, hits.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && open && hits[active]) { e.preventDefault(); pick(hits[active]); }
    else if (e.key === "Escape") setOpen(false);
  };
  const show = open && q.trim().length > 0;
  return (
    <div ref={root} className="tw-places">
      <div className="tw-places__box">
        <Icon name="search" size={14} />
        <input className="tw-places__input" type="search" role="combobox" aria-label={label} aria-expanded={show} aria-controls={`${id}-l`} aria-autocomplete="list"
          aria-activedescendant={show && hits[active] ? `${id}-${active}` : undefined} placeholder={placeholder} value={q} autoComplete="off"
          onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey} />
      </div>
      {show && (
        <ul className="tw-places__list" role="listbox" id={`${id}-l`}>
          {hits.length === 0 && <li className="tw-places__empty" role="presentation">No place called "{dq}"</li>}
          {hits.map((c, i) => (
            <li key={cityId(c)} id={`${id}-${i}`} role="option" aria-selected={i === active} className={i === active ? "is-active" : undefined}
              onMouseDown={(e) => e.preventDefault()} onMouseMove={() => setActive(i)} onClick={() => pick(c)}>
              <span>{c.name}</span>
              <span className="tw-sub">{[c.region, countryName(c.country, locale)].filter(Boolean).join(", ")}</span>
            </li>
          ))}
        </ul>
      )}
      <span className="tw-sr" aria-live="polite">{show ? (hits.length ? `${hits.length} places` : "No places found") : ""}</span>
    </div>
  );
}

/* ---------- Drill-down ---------- */
export type DrillStep = { id: string; label: string };

/**
 * Where a drill-down map is: the world, then a country, then a region. Keep the steps here and show them with MapBreadcrumbs.
 *   const drill = useMapDrill({ id: "world", label: "World" });
 *   onSelect={(code) => drill.push({ id: code, label: countryName(code) })}
 */
export function useMapDrill(root: DrillStep) {
  const [path, setPath] = useState<DrillStep[]>([root]);
  return {
    path,
    /** The step the map should show now. */
    current: path[path.length - 1],
    depth: path.length - 1,
    push: (s: DrillStep) => setPath((p) => (p[p.length - 1].id === s.id ? p : [...p, s])),
    /** Go back to the step at `index` (0 is the root). */
    popTo: (index: number) => setPath((p) => p.slice(0, Math.max(1, index + 1))),
    up: () => setPath((p) => (p.length > 1 ? p.slice(0, -1) : p)),
    reset: () => setPath([root]),
  };
}

/** The trail for a drill-down map. Earlier steps are buttons; the last one is the current page. */
export function MapBreadcrumbs({ path, onNavigate, label = "Map level" }: { path: DrillStep[]; onNavigate: (index: number) => void; label?: string }) {
  return (
    <nav aria-label={label}>
      <ol className="tw-crumbs tw-crumbs--map">
        {path.map((s, i) => (
          <li key={`${s.id}-${i}`}>
            {i < path.length - 1
              ? <button type="button" className="tw-crumbs__btn" onClick={() => onNavigate(i)}>{s.label}</button>
              : <span aria-current="page">{s.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
