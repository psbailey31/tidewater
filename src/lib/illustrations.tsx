import type { ReactElement, SVGProps } from "react";

/* Spot illustrations for empty, error and success states. Drawn for this kit in the icon style:
   1.5px lines in the muted colour with one accent detail, so they follow the theme and accent. */

const ART = {
  empty: <>
    <path d="M14 46l8-22h52l8 22v14a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" />
    <path d="M14 46h20l4 7h20l4-7h20" />
    <path d="M38 18l-4-7M48 16V8M58 18l4-7" className="tw-ill__accent" />
  </>,
  search: <>
    <circle cx="42" cy="34" r="17" /><path d="M54.5 46.5L70 62" strokeWidth="4" />
    <path d="M35 30a8 8 0 0 1 8-5" className="tw-ill__accent" />
  </>,
  error: <>
    <path d="M24 30h20v14a10 10 0 0 1-20 0z" /><path d="M30 30v-9M38 30v-9M34 54v10" />
    <path d="M72 44H58v-6a7 7 0 0 1 14 0zM62 44v6M68 44v6M65 32v-6" />
    <path d="M47 38l5 3-5 3 5 3" className="tw-ill__accent" />
  </>,
  success: <>
    <rect x="22" y="14" width="52" height="48" rx="6" />
    <path d="M32 26h18M32 34h26M32 42h14" />
    <circle cx="66" cy="52" r="12" className="tw-ill__accent-fill" /><path d="M60.5 52.5l4 4 7-8" className="tw-ill__on-accent" />
  </>,
  offline: <>
    <path d="M28 54h40a12 12 0 0 0 1-24 18 18 0 0 0-34-4 14 14 0 0 0-7 28z" />
    <path d="M24 14l48 50" className="tw-ill__accent" />
  </>,
  locked: <>
    <rect x="28" y="32" width="40" height="30" rx="5" /><path d="M36 32v-8a12 12 0 0 1 24 0v8" />
    <circle cx="48" cy="46" r="3.5" className="tw-ill__accent-fill" /><path d="M48 49v5" className="tw-ill__accent" />
  </>,
  upload: <>
    <path d="M20 46v12a4 4 0 0 0 4 4h48a4 4 0 0 0 4-4V46" /><path d="M20 46h56" strokeDasharray="3 4" />
    <path d="M48 52V18M38 28l10-10 10 10" className="tw-ill__accent" />
  </>,
  chart: <>
    <path d="M18 62h60M22 62V14" />
    <path d="M30 52v10M40 44v18M50 48v14M60 34v28M70 40v22" />
    <path d="M28 44l12-10 10 5 10-14 10 6" className="tw-ill__accent" />
  </>,
  done: <>
    <circle cx="48" cy="38" r="24" /><path d="M37 38.5l8 8 15-16" className="tw-ill__accent" strokeWidth="3" />
    <path d="M16 20l4 2M80 20l-4 2M16 56l4-2M80 56l-4-2" />
  </>,
} satisfies Record<string, ReactElement>;

export type IllustrationName = keyof typeof ART;
export const illustrationNames = Object.keys(ART) as IllustrationName[];

/** A spot illustration. Decorative by default; pass `label` if it carries meaning on its own. */
export function Illustration({ name, size = 96, label, className, ...p }: Omit<SVGProps<SVGSVGElement>, "name"> & { name: IllustrationName; size?: number; label?: string }) {
  return (
    <svg width={size} height={(size * 72) / 96} viewBox="0 0 96 72" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={`tw-ill${className ? ` ${className}` : ""}`} {...p}>
      {ART[name]}
    </svg>
  );
}
