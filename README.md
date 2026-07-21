# @fixedcalendar/charts

Accessible, framework-independent SVG visualizations for the International
Fixed Calendar. Built on [`@fixedcalendar/core`](https://www.npmjs.com/package/@fixedcalendar/core).

## Install

```bash
npm install @fixedcalendar/charts
```

The package returns SVG strings and works in browsers, Node.js, server-side
rendering, static-site generators, and any framework that can render trusted
markup.

## Year calendar

```ts
import { es } from "@fixedcalendar/core";
import { renderIFCYearCalendarSVG } from "@fixedcalendar/charts";

const svg = renderIFCYearCalendarSVG(2026, {
  locale: es,
  highlightedDates: [
    { year: 2026, month: 7, day: 1, special: null },
  ],
});
```

Produces thirteen equal month cards, four complete weeks per month, and a
separate intercalary-day card.

## Heatmap

```ts
import { renderIFCHeatmapSVG } from "@fixedcalendar/charts";

const svg = renderIFCHeatmapSVG(
  activity.map((item) => ({
    date: item.ifcDate,
    value: item.count,
    label: `${item.count} contributions`,
  })),
  { year: 2026, min: 0, max: 20 },
);
```

Every ordinary IFC day receives stable `data-date` and `data-value` attributes
for progressive enhancement and interaction.

## Month comparison

```ts
import { renderIFCMonthComparisonSVG } from "@fixedcalendar/charts";

const svg = renderIFCMonthComparisonSVG(
  monthlyRevenue.map((value, index) => ({ month: index + 1, value })),
  { valueFormatter: (value) => `$${value.toLocaleString()}` },
);
```

All thirteen bars have equal width because every IFC month contains exactly
four weeks.

## Year progress

```ts
import { renderIFCYearProgressSVG } from "@fixedcalendar/charts";

const svg = renderIFCYearProgressSVG({
  year: 2026,
  month: 8,
  day: 6,
  special: null,
});
```

Intercalary days are included in the annual progress calculation.

## Themes

All renderers accept a partial theme:

```ts
renderIFCYearCalendarSVG(2026, {
  theme: {
    background: "#0b1f19",
    surface: "#143f32",
    text: "#fffdf7",
    accent: "#f4a83a",
  },
});
```

Unspecified values inherit from `defaultTheme`.

## Accessibility and safety

- Every output is an SVG with `role="img"`, `<title>`, and `<desc>`.
- User-provided titles, descriptions, labels, classes, and text are XML-escaped.
- The package creates no DOM globals and has no browser-only runtime.
- Chart data remains addressable through `data-*` attributes.

SVG strings must be treated as trusted library output. Applications should not
modify them by concatenating unescaped user input.

## Development

Requires Node.js 22.13 or newer.

```bash
npm install
npm test
npm run build
```

## License

[MIT](LICENSE)
