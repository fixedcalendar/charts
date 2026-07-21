import assert from "node:assert/strict";
import test from "node:test";
import { es, type IFCDate } from "@fixedcalendar/core";
import {
  defaultTheme,
  renderIFCHeatmapSVG,
  renderIFCMonthComparisonSVG,
  renderIFCYearCalendarSVG,
  renderIFCYearProgressSVG,
  resolveTheme,
} from "../src/index.ts";

const solOne: IFCDate = { year: 2026, month: 7, day: 1, special: null };

test("renders an accessible thirteen-month year calendar", () => {
  const svg = renderIFCYearCalendarSVG(2026, {
    locale: es,
    highlightedDates: [solOne],
    title: "Calendario <seguro>",
  });
  assert.match(svg, /^<svg /);
  assert.match(svg, /role="img"/);
  assert.match(svg, /Calendario &lt;seguro&gt;/);
  assert.equal((svg.match(/data-ifc-month=/g) ?? []).length, 13);
  assert.match(svg, /data-ifc-intercalary="true"/);
  assert.match(svg, /Fuera de la semana/);
  assert.match(svg, /data-special="year-day"/);
});

test("renders a data-addressable heatmap with escaped labels", () => {
  const svg = renderIFCHeatmapSVG(
    [
      { date: solOne, value: 10, label: "High <value>" },
      { date: { ...solOne, day: 2 }, value: 2 },
    ],
    { year: 2026, min: 0, max: 10 },
  );
  assert.equal((svg.match(/data-date=/g) ?? []).length, 364);
  assert.match(svg, /data-date="IFC:2026-07-01" data-value="10"/);
  assert.match(svg, /High &lt;value&gt;/);
  assert.doesNotMatch(svg, /High <value>/);
  assert.throws(() => renderIFCHeatmapSVG([{ date: solOne, value: Number.NaN }], { year: 2026 }), RangeError);
});

test("renders thirteen comparable bars and emphasizes Sol", () => {
  const svg = renderIFCMonthComparisonSVG(
    Array.from({ length: 13 }, (_, index) => ({ month: index + 1, value: (index + 1) * 10 })),
    { valueFormatter: (value) => `$${value}` },
  );
  assert.equal((svg.match(/data-ifc-month=/g) ?? []).length, 13);
  assert.match(svg, /data-ifc-month="7"/);
  assert.match(svg, /\$130/);
  assert.throws(() => renderIFCMonthComparisonSVG([{ month: 1, value: -1 }]), RangeError);
  assert.throws(() => renderIFCMonthComparisonSVG([{ month: 14, value: 1 }]), RangeError);
});

test("renders year progress for ordinary and intercalary days", () => {
  const start = renderIFCYearProgressSVG({ year: 2026, month: 1, day: 1, special: null });
  const end = renderIFCYearProgressSVG({ year: 2026, month: null, day: null, special: "year-day" }, { locale: es });
  assert.match(start, /data-progress="0\.002739/);
  assert.match(end, /data-progress="1"/);
  assert.match(end, /100%/);
  assert.match(end, /Día del año/);
});

test("supports stable dimensions and custom themes", () => {
  const theme = resolveTheme({ accent: "#000000" });
  assert.equal(theme.accent, "#000000");
  assert.equal(theme.background, defaultTheme.background);
  const svg = renderIFCYearCalendarSVG(2026, { width: 800, theme: { accent: "#000000" } });
  assert.match(svg, /viewBox="0 0 800 584"/);
  assert.match(svg, /fill="#000000"/);
});
