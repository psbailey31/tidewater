import { useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "./icons";
import type { IconName } from "./icons";
import { Drawer, Menu } from "./overlays";
import type { MenuItem } from "./overlays";
import { Avatar } from "./core";
import type { Presence } from "./core";
import { useStrings } from "./strings";

export type NavbarItem = {
  id: string; label: string; href?: string; onClick?: () => void; icon?: IconName; badge?: ReactNode; active?: boolean;
  /** Sub-links: shown as a dropdown on wide screens and indented in the phone menu. */
  items?: { id: string; label: string; href?: string; onClick?: () => void; description?: string; active?: boolean }[];
};

/**
 * Top navigation: brand, links (with optional dropdowns), a slot for search, actions and a user menu.
 * Below 760px the links move into a slide-in menu opened from a menu button.
 */
export function Navbar({ brand, items, search, actions, user, sticky = true, label }: {
  brand?: ReactNode; items: NavbarItem[];
  search?: ReactNode;
  /** Buttons and NotificationCenter, shown on the right. */
  actions?: ReactNode;
  user?: { name: string; detail?: string; src?: string; status?: Presence; items: MenuItem[] };
  sticky?: boolean;
  label?: string;
}) {
  const str = useStrings();
  const [open, setOpen] = useState(false);
  const go = (fn?: () => void) => (e: React.MouseEvent) => { if (fn) { e.preventDefault(); fn(); } setOpen(false); };
  return (
    <header className={`tw-navbar${sticky ? " is-sticky" : ""}`}>
      <button type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-btn--sm tw-navbar__burger" aria-label={str.openMenu} aria-expanded={open} onClick={() => setOpen(true)}>
        <Icon name="menu" />
      </button>
      {brand && <div className="tw-navbar__brand">{brand}</div>}
      <nav className="tw-navbar__links" aria-label={label ?? str.mainNav}>
        {items.map((it) => it.items?.length ? (
          <Menu key={it.id} trigger={(p) => (
            <button {...p} type="button" className={`tw-navbar__link${it.active || it.items!.some((s) => s.active) ? " is-active" : ""}`}>
              {it.icon && <Icon name={it.icon} size={14} />}{it.label}<Icon name="chevron-down" size={12} />
            </button>
          )} items={it.items.map((s) => ({ label: s.label, onSelect: () => { if (s.onClick) s.onClick(); else if (s.href) window.location.assign(s.href); } }))} />
        ) : (
          <a key={it.id} href={it.href ?? "#"} className={`tw-navbar__link${it.active ? " is-active" : ""}`} aria-current={it.active ? "page" : undefined} onClick={go(it.onClick)}>
            {it.icon && <Icon name={it.icon} size={14} />}{it.label}{it.badge !== undefined && <span className="tw-navbar__badge">{it.badge}</span>}
          </a>
        ))}
      </nav>
      <div className="tw-navbar__end">
        {search && <div className="tw-navbar__search">{search}</div>}
        {actions}
        {user && (
          <Menu align="end" trigger={(p) => (
            <button {...p} type="button" className="tw-navbar__user" aria-label={`${user.name}${user.status ? `, ${user.status}` : ""}: account menu`}><Avatar name={user.name} src={user.src} status={user.status} size="sm" /></button>
          )} items={[{ type: "label", label: user.detail ? `${user.name} · ${user.detail}` : user.name }, ...user.items]} />
        )}
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title={typeof brand === "string" ? brand : "Menu"} side="left" width={300}>
        <nav className="tw-navbar__drawer" aria-label={label ?? str.mainNav}>
          {search && <div className="tw-navbar__drawer-search">{search}</div>}
          {items.map((it) => (
            <div key={it.id} className="tw-navgroup">
              <a href={it.href ?? "#"} className={`tw-navitem${it.active ? " is-active" : ""}`} aria-current={it.active ? "page" : undefined}
                onClick={it.items?.length && !it.href && !it.onClick ? (e) => e.preventDefault() : go(it.onClick)}>
                {it.icon && <span className="tw-navitem__icon"><Icon name={it.icon} /></span>}<span className="tw-navitem__label">{it.label}</span>
                {it.badge !== undefined && <span className="tw-navitem__count">{it.badge}</span>}
              </a>
              {it.items?.map((s) => (
                <a key={s.id} href={s.href ?? "#"} className={`tw-navitem tw-navitem--sub${s.active ? " is-active" : ""}`} onClick={go(s.onClick)}>
                  <span className="tw-navitem__label">{s.label}</span>
                </a>
              ))}
            </div>
          ))}
        </nav>
      </Drawer>
    </header>
  );
}
