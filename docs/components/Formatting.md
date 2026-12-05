# Formatting

Number, money, percentage, size, duration, date and list formatting that follows the user's language.

**Use it for:** Anywhere you show a number or date. They use the browser's Intl data, so en-IE gets "€7,420.00" and de-DE gets "7.420,00 €" with no extra code.

## Example

```tsx
import { useState } from "react";
import { DescriptionList, Segmented, formatBytes, formatCompact, formatCurrency, formatDate, formatDateRange, formatDelta, formatDuration, formatList, formatNumber, formatPercent, formatRelative } from "@psbailey/tidewater";

export function FormattingExample() {
  const [locale, setLocale] = useState("en-IE");
  const now = Date.now();
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Segmented label="Locale" value={locale} onChange={setLocale} items={[{ id: "en-IE", label: "en-IE" }, { id: "de-DE", label: "de-DE" }, { id: "fr-FR", label: "fr-FR" }, { id: "ja-JP", label: "ja-JP" }]} />
      <DescriptionList columns={2} items={[
        { label: "formatNumber(1234567.891)", value: formatNumber(1234567.891, { locale }) },
        { label: "formatCompact(2_480_000)", value: formatCompact(2_480_000, { locale }) },
        { label: 'formatCurrency(7420, "EUR")', value: formatCurrency(7420, "EUR", { locale }) },
        { label: "formatPercent(0.994)", value: formatPercent(0.994, { locale }) },
        { label: "formatDelta(0.204, percent)", value: formatDelta(0.204, { locale, percent: true }) },
        { label: "formatBytes(48_300_000)", value: formatBytes(48_300_000, { locale }) },
        { label: "formatDuration(8_040_000)", value: formatDuration(8_040_000) },
        { label: "formatDuration(3725000, clock)", value: formatDuration(3_725_000, { style: "clock" }) },
        { label: "formatRelative(-3 h)", value: formatRelative(now - 3 * 3_600_000, { locale, now }) },
        { label: 'formatDate(now, "long")', value: formatDate(now, "long", { locale }) },
        { label: "formatDateRange(3–9 Mar)", value: formatDateRange(new Date(2026, 2, 3), new Date(2026, 2, 9), { locale }) },
        { label: "formatList([...])", value: formatList(["Stripe", "NetSuite", "Slack"], { locale }) },
      ]} />
    </div>
  );
}
```

## Hook

```ts
formatNumber(n, { locale?, decimals? })
formatCompact(n)              2.5M
formatCurrency(n, "EUR", { compact? })
formatPercent(0.994)          99.4%
formatDelta(0.2, { percent })  +20%
formatBytes(n)                1.5 KB
formatDuration(ms, { style: "short" | "clock" })
formatRelative(date)          3 hours ago
formatDate(date, "short" | "long" | "time" | "datetime", { timeZone? })
formatDateRange(a, b)         3–9 Mar 2026
formatList(["a", "b"])        a and b
```
